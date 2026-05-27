const prisma = require('../config/db');
const { generateReceiptNumber } = require('../services/receipt.service');

const list = async (req, res, next) => {
  try {
    const { from, to, page = 1, limit = 20 } = req.query;
    const where = {};
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }
    const sales = await prisma.sale.findMany({
      where,
      include: { items: true, receipt: true },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });
    const total = await prisma.sale.count({ where });
    res.json({ success: true, data: sales, total });
  } catch (e) { next(e); }
};

const getOne = async (req, res, next) => {
  try {
    const sale = await prisma.sale.findUnique({
      where: { id: Number(req.params.id) },
      include: { items: { include: { product: true } }, receipt: true },
    });
    if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
    res.json({ success: true, data: sale });
  } catch (e) { next(e); }
};

const create = async (req, res, next) => {
  try {
    const { items, amountTendered, note } = req.body;

    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: { stock: true },
    });

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw Object.assign(new Error(`Product ${item.productId} not found`), { status: 400 });
      if (!product.stock || product.stock.quantity < item.quantity) {
        throw Object.assign(new Error(`Insufficient stock for ${product.name}`), { status: 400 });
      }
    }

    const receiptNumber = await generateReceiptNumber();

    let totalAmount = 0;
    let totalCost = 0;
    const saleItemsData = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const subtotal = parseFloat(product.sellingPrice) * item.quantity;
      const cost = parseFloat(product.costPrice) * item.quantity;
      totalAmount += subtotal;
      totalCost += cost;
      return {
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: parseFloat(product.sellingPrice),
        unitCost: parseFloat(product.costPrice),
        subtotal,
      };
    });

    const amountPaid = parseFloat(amountTendered);
    const change = amountPaid - totalAmount;

    const sale = await prisma.$transaction(async (tx) => {
      const newSale = await tx.sale.create({
        data: {
          receiptNumber,
          totalAmount,
          totalCost,
          amountTendered: amountPaid,
          change,
          note,
          items: { create: saleItemsData },
        },
        include: { items: true },
      });

      await tx.receipt.create({
        data: { saleId: newSale.id, receiptNumber },
      });

      for (const item of items) {
        const product = products.find((p) => p.id === item.productId);
        await tx.stock.update({
          where: { productId: item.productId },
          data: { quantity: { decrement: item.quantity } },
        });
        await tx.stockAdjustment.create({
          data: {
            stockId: product.stock.id,
            type: 'OUT',
            quantity: item.quantity,
            reason: `Sale ${receiptNumber}`,
          },
        });
      }

      await tx.ledgerEntry.create({
        data: {
          type: 'CASH_IN',
          category: 'Sales',
          description: `Sale ${receiptNumber}`,
          amount: totalAmount,
        },
      });

      return newSale;
    });

    const fullSale = await prisma.sale.findUnique({
      where: { id: sale.id },
      include: { items: { include: { product: true } }, receipt: true },
    });

    res.status(201).json({ success: true, data: fullSale });
  } catch (e) { next(e); }
};

module.exports = { list, getOne, create };
