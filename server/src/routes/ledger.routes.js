const router = require('express').Router();
const ctrl = require('../controllers/ledger.controller');

router.get('/', ctrl.list);
router.get('/balance', ctrl.balance);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
