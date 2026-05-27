const prisma = require('../config/db');

const list = async (_req, res, next) => {
  try {
    const stocks = await prisma.stock.findMany({
      include: { product: true },
      orderBy: { product: { name: 'asc' } },
    });
    res.json({ success: true, data: stocks });
  } catch (e) { next(e); }
};

const lowStock = async (_req, res, next) => {
  try {
    const stocks = await prisma.stock.findMany({
      where: { quantity: { lte: prisma.stock.fields.lowStockAlert } },
      include: { product: true },
    });
    const low = await prisma.$queryRaw`
      SELECT s.*, p.name, p.unit FROM stock s
      JOIN products p ON p.id = s."productId"
      WHERE s.quantity <= s."lowStockAlert" AND p."isActive" = true
    `;
    res.json({ success: true, data: low });
  } catch (e) { next(e); }
};

const getOne = async (req, res, next) => {
  try {
    const stock = await prisma.stock.findUnique({
      where: { productId: Number(req.params.productId) },
      include: { product: true },
    });
    if (!stock) return res.status(404).json({ success: false, message: 'Stock not found' });
    res.json({ success: true, data: stock });
  } catch (e) { next(e); }
};

const adjust = async (req, res, next) => {
  try {
    const { type, quantity, reason } = req.body;
    const productId = Number(req.params.productId);

    const stock = await prisma.stock.findUnique({ where: { productId } });
    if (!stock) return res.status(404).json({ success: false, message: 'Stock not found' });

    const delta = type === 'IN' ? parseInt(quantity) : type === 'OUT' ? -parseInt(quantity) : parseInt(quantity);
    const newQty = type === 'CORRECTION' ? parseInt(quantity) : stock.quantity + delta;

    const [updated] = await prisma.$transaction([
      prisma.stock.update({
        where: { productId },
        data: { quantity: newQty },
        include: { product: true },
      }),
      prisma.stockAdjustment.create({
        data: { stockId: stock.id, type, quantity: parseInt(quantity), reason },
      }),
    ]);

    res.json({ success: true, data: updated });
  } catch (e) { next(e); }
};

const history = async (req, res, next) => {
  try {
    const stock = await prisma.stock.findUnique({
      where: { productId: Number(req.params.productId) },
    });
    if (!stock) return res.status(404).json({ success: false, message: 'Stock not found' });

    const adjustments = await prisma.stockAdjustment.findMany({
      where: { stockId: stock.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: adjustments });
  } catch (e) { next(e); }
};

module.exports = { list, lowStock, getOne, adjust, history };
