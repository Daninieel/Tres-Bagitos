const router = require('express').Router();
const upload = require('../config/multer');
const ctrl = require('../controllers/products.controller');

router.get('/', ctrl.list);
router.get('/search', ctrl.search);
router.get('/:id', ctrl.getOne);
router.post('/', upload.single('image'), ctrl.create);
router.put('/:id', upload.single('image'), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
