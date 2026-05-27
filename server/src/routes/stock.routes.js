const router = require('express').Router();
const ctrl = require('../controllers/stock.controller');

router.get('/', ctrl.list);
router.get('/low', ctrl.lowStock);
router.get('/:productId', ctrl.getOne);
router.post('/:productId/adjust', ctrl.adjust);
router.get('/:productId/history', ctrl.history);

module.exports = router;
