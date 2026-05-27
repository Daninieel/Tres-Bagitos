const ExcelJS = require('exceljs');
const { jsPDF } = require('jspdf');
require('jspdf-autotable');
const dayjs = require('dayjs');

const buildExcel = async (summary, breakdown) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Tres Bagitos Store';

  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 25 },
    { header: 'Value', key: 'value', width: 20 },
  ];
  summarySheet.addRows([
    { metric: 'Period', value: `${dayjs(summary.from).format('MMM D, YYYY')} – ${dayjs(summary.to).format('MMM D, YYYY')}` },
    { metric: 'Total Transactions', value: summary.saleCount },
    { metric: 'Net Sales', value: summary.netSales },
    { metric: 'Cost of Goods Sold', value: summary.cogs },
    { metric: 'Gross Margin', value: summary.grossMargin },
    { metric: 'Expenses', value: summary.expenses },
    { metric: 'Net Profit', value: summary.netProfit },
    { metric: 'Margin %', value: `${summary.marginPct}%` },
  ]);

  const breakdownSheet = workbook.addWorksheet('Sales Breakdown');
  breakdownSheet.columns = [
    { header: 'Product', key: 'productName', width: 30 },
    { header: 'Qty Sold', key: 'totalQty', width: 12 },
    { header: 'Total Sales', key: 'totalSales', width: 15 },
    { header: 'Total Cost', key: 'totalCost', width: 15 },
    { header: 'Gross Margin', key: 'grossMargin', width: 15 },
  ];
  breakdownSheet.addRows(breakdown);

  return workbook;
};

const buildPdf = (summary, breakdown) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Tres Bagitos Store', 14, 20);
  doc.setFontSize(12);
  doc.text(`Sales Report`, 14, 28);
  doc.text(`${dayjs(summary.from).format('MMM D, YYYY')} – ${dayjs(summary.to).format('MMM D, YYYY')}`, 14, 35);

  doc.autoTable({
    startY: 42,
    head: [['Metric', 'Value']],
    body: [
      ['Net Sales', `₱${summary.netSales.toFixed(2)}`],
      ['Cost of Goods Sold', `₱${summary.cogs.toFixed(2)}`],
      ['Gross Margin', `₱${summary.grossMargin.toFixed(2)}`],
      ['Expenses', `₱${summary.expenses.toFixed(2)}`],
      ['Net Profit', `₱${summary.netProfit.toFixed(2)}`],
      ['Margin %', `${summary.marginPct}%`],
      ['Total Transactions', summary.saleCount],
    ],
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
  });

  const finalY = doc.lastAutoTable.finalY + 10;
  doc.text('Sales Breakdown by Product', 14, finalY);

  doc.autoTable({
    startY: finalY + 6,
    head: [['Product', 'Qty Sold', 'Total Sales', 'Total Cost', 'Gross Margin']],
    body: breakdown.map((b) => [
      b.productName,
      b.totalQty,
      `₱${b.totalSales.toFixed(2)}`,
      `₱${b.totalCost.toFixed(2)}`,
      `₱${b.grossMargin.toFixed(2)}`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
  });

  return doc;
};

module.exports = { buildExcel, buildPdf };
