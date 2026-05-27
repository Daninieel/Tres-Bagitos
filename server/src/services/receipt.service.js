const prisma = require('../config/db');
const dayjs = require('dayjs');

const generateReceiptNumber = async () => {
  const today = dayjs().format('YYYYMMDD');
  const prefix = `TB-${today}-`;

  const last = await prisma.receipt.findFirst({
    where: { receiptNumber: { startsWith: prefix } },
    orderBy: { receiptNumber: 'desc' },
  });

  let seq = 1;
  if (last) {
    const parts = last.receiptNumber.split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }

  return `${prefix}${String(seq).padStart(4, '0')}`;
};

module.exports = { generateReceiptNumber };
