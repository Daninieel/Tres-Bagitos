const router = require('express').Router();
const ctrl = require('../controllers/reports.controller');

router.get('/summary', ctrl.summary);
router.get('/sales-breakdown', ctrl.salesBreakdown);
router.get('/export/excel', ctrl.exportExcel);
router.get('/export/pdf', ctrl.exportPdf);

module.exports = router;
