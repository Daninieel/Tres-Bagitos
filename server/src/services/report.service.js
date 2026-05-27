const prisma = require('../config/db');
const dayjs = require('dayjs');
const weekOfYear = require('dayjs/plugin/weekOfYear');
dayjs.extend(weekOfYear);

const getDateRange = (period, date) => {
  const anchor = date ? dayjs(date) : dayjs();
  switch (period) {
    case 'day':
      return { from: anchor.startOf('day').toDate(), to: anchor.endOf('day').toDate() };
    case 'week':
      return { from: anchor.startOf('week').toDate(), to: anchor.endOf('week').toDate() };
    case 'month':
      return { from: anchor.startOf('month').toDate(), to: anchor.endOf('month').toDate() };
    case 'year':
      return { from: anchor.startOf('year').toDate(), to: anchor.endOf('year').toDate() };
    default:
      return { from: anchor.startOf('day').toDate(), to: anchor.endOf('day').toDate() };
  }
};

const getSummary = async (period, date) => {
  const { from, to } = getDateRange(period, date);

  const salesAgg = await prisma.saleItem.aggregate({
    where: { sale: { createdAt: { gte: from, lte: to } } },
    _sum: { subtotal: true, unitCost: true, quantity: true },
  });

  const expenseAgg = await prisma.expense.aggregate({
    where: { expenseDate: { gte: from, lte: to } },
    _sum: { amount: true },
  });

  const saleCount = await prisma.sale.count({
    where: { createdAt: { gte: from, lte: to } },
  });

  const netSales = parseFloat(salesAgg._sum.subtotal || 0);
  const cogs = parseFloat(salesAgg._sum.unitCost || 0) * 1;
  const cogsTotal = await prisma.$queryRaw`
    SELECT COALESCE(SUM(si."unitCost" * si.quantity), 0) AS total
    FROM sale_items si
    JOIN sales s ON s.id = si."saleId"
    WHERE s."createdAt" >= ${from} AND s."createdAt" <= ${to}
  `;
  const totalCogs = parseFloat(cogsTotal[0]?.total || 0);
  const grossMargin = netSales - totalCogs;
  const expenses = parseFloat(expenseAgg._sum.amount || 0);
  const netProfit = grossMargin - expenses;
  const marginPct = netSales > 0 ? (grossMargin / netSales) * 100 : 0;

  return {
    period,
    from,
    to,
    saleCount,
    netSales,
    cogs: totalCogs,
    grossMargin,
    expenses,
    netProfit,
    marginPct: parseFloat(marginPct.toFixed(2)),
  };
};

const getSalesBreakdown = async (from, to) => {
  const items = await prisma.saleItem.findMany({
    where: { sale: { createdAt: { gte: new Date(from), lte: new Date(to) } } },
    include: { product: true },
  });

  const grouped = {};
  for (const item of items) {
    const key = item.productId;
    if (!grouped[key]) {
      grouped[key] = {
        productId: item.productId,
        productName: item.productName,
        totalQty: 0,
        totalSales: 0,
        totalCost: 0,
        grossMargin: 0,
      };
    }
    grouped[key].totalQty += item.quantity;
    grouped[key].totalSales += parseFloat(item.subtotal);
    grouped[key].totalCost += parseFloat(item.unitCost) * item.quantity;
  }

  return Object.values(grouped).map((g) => ({
    ...g,
    grossMargin: g.totalSales - g.totalCost,
  }));
};

module.exports = { getSummary, getSalesBreakdown, getDateRange };
