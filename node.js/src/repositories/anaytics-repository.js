const mongoose = require("mongoose");

//const user = require("../models/user.model");
const Order = require("../models/order.model");
const Product = require("../models/product.model");
const Payment = require("../models/payment.model");

class AnalyticsRepository {

    // 1. Customer Order History ($lookup)
    async getCustomerOrders(customerId) {
        return await Order.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(customerId)
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "customer"
                }
            },
            {
                $unwind: "$customer"
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $project: {
                    orderNumber: 1,
                    totalAmount: 1,
                    orderStatus: 1,
                    paymentStatus: 1,
                    createdAt: 1,
                    customerName: "$customer.name",
                    customerEmail: "$customer.email"
                }
            }
        ]);
    }

    // 2. Total Sales By Product ($group)
    async getProductSales(limit = 10) {
        return await Order.aggregate([
            {
                $match: {
                    paymentStatus: "paid"
                }
            },
            {
                $unwind: "$items"
            },
            {
                $group: {
                    _id: "$items.product",
                    totalQuantitySold: {
                        $sum: "$items.quantity"
                    },
                    totalRevenue: {
                        $sum: "$items.subtotal"
                    }
                }
            },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "product"
                }
            },
            {
                $unwind: "$product"
            },
            {
                $project: {
                    _id: 0,
                    productId: "$_id",
                    productName: "$product.name",
                    sku: "$product.sku",
                    totalQuantitySold: 1,
                    totalRevenue: 1
                }
            },
            {
                $sort: { totalRevenue: -1 }
            },
            {
                $limit: limit
            }
        ]);
    }

    // 3. Category Wise Sales Report
    async getCategorySales() {
        return await Order.aggregate([
            {
                $match: {
                    paymentStatus: "paid"
                }
            },
            {
                $unwind: "$items"
            },
            {
                $lookup: {
                    from: "products",
                    localField: "items.product",
                    foreignField: "_id",
                    as: "product"
                }
            },
            {
                $unwind: "$product"
            },
            {
                $lookup: {
                    from: "categories",
                    localField: "product.category",
                    foreignField: "_id",
                    as: "category"
                }
            },
            {
                $unwind: "$category"
            },
            {
                $group: {
                    _id: "$category._id",
                    categoryName: {
                        $first: "$category.name"
                    },
                    totalQuantitySold: {
                        $sum: "$items.quantity"
                    },
                    totalRevenue: {
                        $sum: "$items.subtotal"
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    categoryName: 1,
                    totalQuantitySold: 1,
                    totalRevenue: 1
                }
            },
            {
                $sort: { totalRevenue: -1 }
            }
        ]);
    }

    // 4. Monthly Revenue Report
    async getMonthlyRevenue(year) {
        return await Order.aggregate([
            {
                $match: {
                    paymentStatus: "paid",
                    $expr: {
                        $eq: [
                            { $year: "$createdAt" },
                            year
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: "$createdAt" },
                        year: { $year: "$createdAt" }
                    },
                    totalRevenue: {
                        $sum: "$totalAmount"
                    },
                    totalOrders: {
                        $sum: 1
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    year: "$_id.year",
                    month: "$_id.month",
                    totalRevenue: 1,
                    totalOrders: 1
                }
            },
            {
                $sort: { month: 1 }
            }
        ]);
    }

    // 5. Top 10 Customers By Spending
    async getTopCustomers() {
        return await Order.aggregate([
            {
                $match: {
                    paymentStatus: "paid"
                }
            },
            {
                $group: {
                    _id: "$user",
                    totalSpending: {
                        $sum: "$totalAmount"
                    },
                    totalOrders: {
                        $sum: 1
                    }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "customer"
                }
            },
            {
                $unwind: "$customer"
            },
            {
                $project: {
                    _id: 0,
                    customerId: "$_id",
                    name: "$customer.name",
                    email: "$customer.email",
                    totalSpending: 1,
                    totalOrders: 1
                }
            },
            {
                $sort: { totalSpending: -1 }
            },
            {
                $limit: 10
            }
        ]);
    }

    // 6. Product Rating Analytics
    async getProductRatings() {
        return await Product.aggregate([
            {
                $lookup: {
                    from: "reviews",
                    localField: "_id",
                    foreignField: "product",
                    as: "reviews"
                }
            },
            {
                $addFields: {
                    averageRating: {
                        $ifNull: [
                            { $avg: "$reviews.rating" },
                            0
                        ]
                    },
                    totalReviews: {
                        $size: "$reviews"
                    }
                }
            },
            {
                $match: {
                    averageRating: { $gt: 4 }
                }
            },
            {
                $project: {
                    name: 1,
                    sku: 1,
                    averageRating: 1,
                    totalReviews: 1
                }
            },
            {
                $sort: { averageRating: -1 }
            }
        ]);
    }

    // 7. Payment Method Analytics
    async getPaymentMethods() {
        return await Payment.aggregate([
            {
                $match: {
                    status: "success"
                }
            },
            {
                $group: {
                    _id: "$paymentMethod",
                    totalTransactions: {
                        $sum: 1
                    },
                    totalAmountCollected: {
                        $sum: "$amount"
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    paymentMethod: "$_id",
                    totalTransactions: 1,
                    totalAmountCollected: 1
                }
            },
            {
                $sort: {
                    totalAmountCollected: -1
                }
            }
        ]);
    }

    // 8. Customer Purchase Analytics ($facet)
    async getCustomerAnalytics() {
        return await Order.aggregate([
            {
                $facet: {

                    // Total customers
                    totalCustomers: [
                        {
                            $lookup: {
                                from: "users",
                                pipeline: [
                                    {
                                        $match: {
                                            role: "customer"
                                        }
                                    },
                                    {
                                        $count: "total"
                                    }
                                ],
                                as: "result"
                            }
                        },
                        {
                            $project: {
                                total: {
                                    $ifNull: [
                                        { $arrayElemAt: ["$result.total", 0] },
                                        0
                                    ]
                                }
                            }
                        },
                        { $limit: 1 }
                    ],

                    // Total orders and revenue
                    orderSummary: [
                        {
                            $group: {
                                _id: null,
                                totalOrders: { $sum: 1 },
                                totalRevenue: {
                                    $sum: {
                                        $cond: [
                                            { $eq: ["$paymentStatus", "paid"] },
                                            "$totalAmount",
                                            0
                                        ]
                                    }
                                }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                totalOrders: 1,
                                totalRevenue: 1
                            }
                        }
                    ],

                    // Top 5 customers
                    topCustomers: [
                        {
                            $match: {
                                paymentStatus: "paid"
                            }
                        },
                        {
                            $group: {
                                _id: "$user",
                                totalSpending: {
                                    $sum: "$totalAmount"
                                },
                                totalOrders: { $sum: 1 }
                            }
                        },
                        {
                            $sort: { totalSpending: -1 }
                        },
                        { $limit: 5 },
                        {
                            $lookup: {
                                from: "users",
                                localField: "_id",
                                foreignField: "_id",
                                as: "customer"
                            }
                        },
                        { $unwind: "$customer" },
                        {
                            $project: {
                                name: "$customer.name",
                                email: "$customer.email",
                                totalSpending: 1,
                                totalOrders: 1
                            }
                        }
                    ],

                    // Recent orders
                    recentOrders: [
                        { $sort: { createdAt: -1 } },
                        { $limit: 5 },
                        {
                            $lookup: {
                                from: "users",
                                localField: "user",
                                foreignField: "_id",
                                as: "customer"
                            }
                        },
                        { $unwind: "$customer" },
                        {
                            $project: {
                                orderNumber: 1,
                                totalAmount: 1,
                                orderStatus: 1,
                                customerName: "$customer.name",
                                createdAt: 1
                            }
                        }
                    ],

                    // Order status summary
                    orderStatusSummary: [
                        {
                            $group: {
                                _id: "$orderStatus",
                                totalOrders: { $sum: 1 }
                            }
                        },
                        {
                            $sort: { totalOrders: -1 }
                        }
                    ]
                }
            }
        ]);
    }
}

module.exports = new AnalyticsRepository();