const express = require('express');
const router = express.Router();

const orderController = require('../controller/order-controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// Customer Routes
router.post(
    '/', 
    authMiddleware,
    orderController.createOrder
);

router.get(
    '/my-order',
    authMiddleware,
    orderController.getMyOrders
);

// Get Single Order
router.get(
    '/:id',
    authMiddleware,
    orderController.getSingleOrder
);

// Get Cancel Order
router.put(
    '/:id/cancel',
    authMiddleware,
    orderController.cancelOrder
);

// Admin Routes
router.get(
    '/',
    authMiddleware,
    roleMiddleware('admin'),
    orderController.getAllOrders
);

router.put(
    "/:id/status",
    authMiddleware,
    roleMiddleware("admin"),
    orderController.updateOrderStatus
);

module.exports = router;