const { getSummary, getSalesBreakdown, getDateRange } = require('../services/report.service');
const { buildExcel, buildPdf } = require('../services/export.service');

const summary = async (req, res, next) => {
  try {
    const { period = 'day', date } = req.query;
    const data = await getSummary(period, date);
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

const salesBreakdown = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) return res.status(400).json({ success: false, message: 'from and to are required' });
    const data = await getSalesBreakdown(from, to);
    res.json({ success: true, data });
  } catch (e) { next(e); }
};

const exportExcel = async (req, res, next) => {
  try {
    const { period = 'day', date, from, to } = req.query;
    const range = from && to ? { from, to } : (() => { const r = require('../services/report.service').getDateRange(period, date); return { from: r.from, to: r.to }; })();
    const [sum, breakdown] = await Promise.all([
      getSummary(period, date),
      getSalesBreakdown(range.from, range.to),
    ]);
    const workbook = await buildExcel(sum, breakdown);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=tres-bagitos-report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (e) { next(e); }
};

const exportPdf = async (req, res, next) => {
  try {
    const { period = 'day', date, from, to } = req.query;
    const range = from && to ? { from, to } : (() => { const r = require('../services/report.service').getDateRange(period, date); return { from: r.from, to: r.to }; })();
    const [sum, breakdown] = await Promise.all([
      getSummary(period, date),
      getSalesBreakdown(range.from, range.to),
    ]);
    const doc = buildPdf(sum, breakdown);
    const buffer = Buffer.from(doc.output('arraybuffer'));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=tres-bagitos-report.pdf');
    res.send(buffer);
  } catch (e) { next(e); }
};

module.exports = { summary, salesBreakdown, exportExcel, exportPdf };
