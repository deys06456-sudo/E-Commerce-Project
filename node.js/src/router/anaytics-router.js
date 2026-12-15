const express = require("express");
const router = express.Router();

const analyticsController = require("../controller/anaytics-controller");

const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");

// Authentication + Admin authorization
router.use(authMiddleware);
router.use(roleMiddleware("admin"));

// Analytics APIs
router.get(
    "/customers/:id/orders",
    analyticsController.getCustomerOrders
);

router.get(
    "/reports/product-sales",
    analyticsController.getProductSales
);

router.get(
    "/reports/category-sales",
    analyticsController.getCategorySales
);

router.get(
    "/reports/monthly-revenue",
    analyticsController.getMonthlyRevenue
);

router.get(
    "/reports/top-customers",
    analyticsController.getTopCustomers
);

router.get(
    "/reports/product-ratings",
    analyticsController.getProductRatings
);

router.get(
    "/reports/payment-methods",
    analyticsController.getPaymentMethods
);

router.get(
    "/reports/customer-analytics",
    analyticsController.getCustomerAnalytics
);

module.exports = router;