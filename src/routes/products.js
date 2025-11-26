const router = require('express').Router();
const controller = require('../controllers/product.controller');
const { verifyToken, isAdmin } = require('../middlewares/auth.middleware');

router.get('/', controller.getAllProducts);
router.get('/:id', controller.getProductById);
// Solo admin puede crear/editar/borrar
router.post('/', verifyToken, isAdmin, controller.createProduct);
router.put('/:id', verifyToken, isAdmin, controller.updateProduct);
router.delete('/:id', verifyToken, isAdmin, controller.deleteProduct);

module.exports = router;