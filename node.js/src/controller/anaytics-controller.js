const analyticsService = require("../services/anaytics-service");

class AnalyticsController {

    // Customer Order History
    async getCustomerOrders(req, res, next) {
        try {
            const { id } = req.params;

            const mongoose = require("mongoose");

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid customer ID"
                });
            }

            const data = await analyticsService.getCustomerOrders(id);

            return res.status(200).json({
                success: true,
                message: "Customer orders fetched successfully",
                data
            });

        } catch (error) {
            next(error);
        }
    }

    // Product Sales
    async getProductSales(req, res, next) {
        try {
            const limit = Math.min(
                100,
                Math.max(1, Number(req.query.limit) || 10)
            );

            const data = await analyticsService.getProductSales(limit);

            return res.status(200).json({
                success: true,
                message: "Product sales report fetched successfully",
                data
            });

        } catch (error) {
            next(error);
        }
    }

    // Category Sales
    async getCategorySales(req, res, next) {
        try {
            const data = await analyticsService.getCategorySales();

            return res.status(200).json({
                success: true,
                message: "Category sales report fetched successfully",
                data
            });

        } catch (error) {
            next(error);
        }
    }

    // Monthly Revenue
    async getMonthlyRevenue(req, res, next) {
        try {
            const year = Number(req.query.year);

            if (
                !Number.isInteger(year) ||
                year < 2000 ||
                year > 2100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid year"
                });
            }

            const data = await analyticsService.getMonthlyRevenue(year);

            return res.status(200).json({
                success: true,
                message: "Monthly revenue fetched successfully",
                data
            });

        } catch (error) {
            next(error);
        }
    }

    // Top Customers
    async getTopCustomers(req, res, next) {
        try {
            const data = await analyticsService.getTopCustomers();

            return res.status(200).json({
                success: true,
                message: "Top customers fetched successfully",
                data
            });

        } catch (error) {
            next(error);
        }
    }

    // Product Ratings
    async getProductRatings(req, res, next) {
        try {
            const data = await analyticsService.getProductRatings();

            return res.status(200).json({
                success: true,
                message: "Product ratings fetched successfully",
                data
            });

        } catch (error) {
            next(error);
        }
    }

    // Payment Methods
    async getPaymentMethods(req, res, next) {
        try {
            const data = await analyticsService.getPaymentMethods();

            return res.status(200).json({
                success: true,
                message: "Payment analytics fetched successfully",
                data
            });

        } catch (error) {
            next(error);
        }
    }

    // Customer Analytics
    async getCustomerAnalytics(req, res, next) {
        try {
            const data = await analyticsService.getCustomerAnalytics();

            return res.status(200).json({
                success: true,
                message: "Customer analytics fetched successfully",
                data: data[0] || {}
            });

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AnalyticsController();