const router = require('express').Router();
const ctrl = require('../controllers/receipts.controller');

router.get('/', ctrl.list);
router.get('/number/:receiptNumber', ctrl.getByNumber);
router.get('/:id', ctrl.getOne);
router.put('/:id/print', ctrl.markPrinted);

module.exports = router;
