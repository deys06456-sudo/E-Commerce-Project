const express = require('express');
const router = express.Router();

const productController = require('../controller/product-controller');

// AUTH MIDDLEWARE
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// PRODUCT ROUTES
router.get(
    '/', 
    productController.getAllProducts
);

router.get(
    '/low-stock/threshold=5',
    authMiddleware,
    roleMiddleware('admin'),
    productController.getLowStockProducts
);

router.get(
    '/:id', 
    productController.getProductById
);

router.post(
    '/',
    authMiddleware,
    roleMiddleware('admin'),
    productController.createProduct
);

router.put(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    productController.updateProduct
);

router.delete(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    productController.deleteProduct
);

module.exports = router;