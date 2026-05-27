const prisma = require('../config/db');

const list = async (req, res, next) => {
  try {
    const { from, to, type, page = 1, limit = 50 } = req.query;
    const where = {};
    if (type) where.type = type;
    if (from || to) {
      where.entryDate = {};
      if (from) where.entryDate.gte = new Date(from);
      if (to) where.entryDate.lte = new Date(to);
    }
    const entries = await prisma.ledgerEntry.findMany({
      where,
      orderBy: { entryDate: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });
    const total = await prisma.ledgerEntry.count({ where });
    res.json({ success: true, data: entries, total });
  } catch (e) { next(e); }
};

const balance = async (_req, res, next) => {
  try {
    const result = await prisma.$queryRaw`
      SELECT
        COALESCE(SUM(CASE WHEN type = 'CASH_IN' THEN amount ELSE 0 END), 0) AS cash_in,
        COALESCE(SUM(CASE WHEN type = 'CASH_OUT' THEN amount ELSE 0 END), 0) AS cash_out,
        COALESCE(SUM(CASE WHEN type = 'CASH_IN' THEN amount ELSE -amount END), 0) AS balance
      FROM ledger_entries
    `;
    res.json({ success: true, data: result[0] });
  } catch (e) { next(e); }
};

const create = async (req, res, next) => {
  try {
    const { type, category, description, amount, entryDate } = req.body;
    const entry = await prisma.ledgerEntry.create({
      data: { type, category, description, amount: parseFloat(amount), entryDate: entryDate ? new Date(entryDate) : undefined },
    });
    res.status(201).json({ success: true, data: entry });
  } catch (e) { next(e); }
};

const update = async (req, res, next) => {
  try {
    const { type, category, description, amount, entryDate } = req.body;
    const entry = await prisma.ledgerEntry.update({
      where: { id: Number(req.params.id) },
      data: { type, category, description, amount: parseFloat(amount), entryDate: entryDate ? new Date(entryDate) : undefined },
    });
    res.json({ success: true, data: entry });
  } catch (e) { next(e); }
};

const remove = async (req, res, next) => {
  try {
    await prisma.ledgerEntry.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true, message: 'Entry deleted' });
  } catch (e) { next(e); }
};

module.exports = { list, balance, create, update, remove };
