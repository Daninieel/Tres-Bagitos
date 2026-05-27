const prisma = require('../config/db');

const list = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const receipts = await prisma.receipt.findMany({
      include: { sale: { include: { items: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });
    const total = await prisma.receipt.count();
    res.json({ success: true, data: receipts, total });
  } catch (e) { next(e); }
};

const getOne = async (req, res, next) => {
  try {
    const receipt = await prisma.receipt.findUnique({
      where: { id: Number(req.params.id) },
      include: { sale: { include: { items: { include: { product: true } } } } },
    });
    if (!receipt) return res.status(404).json({ success: false, message: 'Receipt not found' });
    res.json({ success: true, data: receipt });
  } catch (e) { next(e); }
};

const getByNumber = async (req, res, next) => {
  try {
    const receipt = await prisma.receipt.findFirst({
      where: { receiptNumber: req.params.receiptNumber },
      include: { sale: { include: { items: { include: { product: true } } } } },
    });
    if (!receipt) return res.status(404).json({ success: false, message: 'Receipt not found' });
    res.json({ success: true, data: receipt });
  } catch (e) { next(e); }
};

const markPrinted = async (req, res, next) => {
  try {
    const receipt = await prisma.receipt.update({
      where: { id: Number(req.params.id) },
      data: { printedAt: new Date() },
    });
    res.json({ success: true, data: receipt });
  } catch (e) { next(e); }
};

module.exports = { list, getOne, getByNumber, markPrinted };
