const analyticsRepository = require("../repositories/anaytics-repository");

class AnalyticsService {

    // Customer Order History
    async getCustomerOrders(customerId) {
        return await analyticsRepository.getCustomerOrders(customerId);
    }

    // Product Sales
    async getProductSales(limit) {
        return await analyticsRepository.getProductSales(limit);
    }

    // Category Sales
    async getCategorySales() {
        return await analyticsRepository.getCategorySales();
    }

    // Monthly Revenue
    async getMonthlyRevenue(year) {
        return await analyticsRepository.getMonthlyRevenue(year);
    }

    // Top Customers
    async getTopCustomers() {
        return await analyticsRepository.getTopCustomers();
    }

    // Product Ratings
    async getProductRatings() {
        return await analyticsRepository.getProductRatings();
    }

    // Payment Methods
    async getPaymentMethods() {
        return await analyticsRepository.getPaymentMethods();
    }

    // Customer Analytics
    async getCustomerAnalytics() {
        return await analyticsRepository.getCustomerAnalytics();
    }
}

module.exports = new AnalyticsService();