const prisma = require('../config/db');

const list = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const where = {};
    if (from || to) {
      where.expenseDate = {};
      if (from) where.expenseDate.gte = new Date(from);
      if (to) where.expenseDate.lte = new Date(to);
    }
    const expenses = await prisma.expense.findMany({
      where,
      orderBy: { expenseDate: 'desc' },
    });
    res.json({ success: true, data: expenses });
  } catch (e) { next(e); }
};

const create = async (req, res, next) => {
  try {
    const { category, description, amount, expenseDate } = req.body;
    const expense = await prisma.expense.create({
      data: { category, description, amount: parseFloat(amount), expenseDate: expenseDate ? new Date(expenseDate) : undefined },
    });
    res.status(201).json({ success: true, data: expense });
  } catch (e) { next(e); }
};

const update = async (req, res, next) => {
  try {
    const { category, description, amount, expenseDate } = req.body;
    const expense = await prisma.expense.update({
      where: { id: Number(req.params.id) },
      data: { category, description, amount: parseFloat(amount), expenseDate: expenseDate ? new Date(expenseDate) : undefined },
    });
    res.json({ success: true, data: expense });
  } catch (e) { next(e); }
};

const remove = async (req, res, next) => {
  try {
    await prisma.expense.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (e) { next(e); }
};

module.exports = { list, create, update, remove };
