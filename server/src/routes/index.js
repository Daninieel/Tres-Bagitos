const router = require('express').Router();

router.use('/products', require('./products.routes'));
router.use('/stock', require('./stock.routes'));
router.use('/sales', require('./sales.routes'));
router.use('/receipts', require('./receipts.routes'));
router.use('/ledger', require('./ledger.routes'));
router.use('/reports', require('./reports.routes'));
router.use('/expenses', require('./expenses.routes'));

module.exports = router;
