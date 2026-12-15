const mongoose = require("mongoose");

const Order = require("../models/order.model");
const Product = require("../models/product.model");

class OrderService {

    // Create Order
    async createOrder(userId, items) {

        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("Order items are required");
        }

        const session = await mongoose.startSession();

        try {
            let createdOrder;

            await session.withTransaction(async () => {

                const quantities = new Map();

                for (const item of items) {

                    if (
                        !mongoose.isValidObjectId(item.product) ||
                        !Number.isInteger(Number(item.quantity)) ||
                        Number(item.quantity) < 1
                    ) {
                        throw new Error("Invalid product or quantity");
                    }

                    const id = item.product.toString();

                    quantities.set(
                        id,
                        (quantities.get(id) || 0) + Number(item.quantity)
                    );
                }

                const orderItems = [];
                let totalAmount = 0;

                for (const [productId, quantity] of quantities) {

                    const product = await Product.findOne({
                        _id: productId,
                        isActive: true
                    }).session(session);

                    if (!product) {
                        throw new Error("Product not found");
                    }

                    const updated = await Product.updateOne(
                        {
                            _id: productId,
                            stock: { $gte: quantity }
                        },
                        {
                            $inc: { stock: -quantity }
                        },
                        { session }
                    );

                    if (updated.modifiedCount !== 1) {
                        throw new Error("Insufficient product stock");
                    }

                    const subtotal = product.price * quantity;

                    totalAmount += subtotal;

                    orderItems.push({
                        product: product._id,
                        quantity,
                        price: product.price,
                        subtotal
                    });
                }

                const orderNumber =
                    `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

                const order = await Order.create(
                    [{
                        user: userId,
                        orderNumber,
                        items: orderItems,
                        totalAmount,
                        paymentStatus: "pending",
                        orderStatus: "pending"
                    }],
                    { session }
                );

                createdOrder = order[0];
            });

            return createdOrder;

        } finally {
            await session.endSession();
        }
    }

    // Cancel Order
    async cancelOrder(orderId, userId) {

        const session = await mongoose.startSession();

        try {
            let cancelledOrder;

            await session.withTransaction(async () => {

                const order = await Order.findOne({
                    _id: orderId,
                    user: userId
                }).session(session);

                if (!order) {
                    throw new Error("Order not found");
                }

                if (!["pending", "confirmed"].includes(order.orderStatus)) {
                    throw new Error("Order cannot be cancelled");
                }

                if (order.paymentStatus === "paid") {
                    throw new Error(
                        "Paid order requires refund before cancellation"
                    );
                }

                for (const item of order.items) {

                    const result = await Product.updateOne(
                        { _id: item.product },
                        {
                            $inc: { stock: item.quantity }
                        },
                        { session }
                    );

                    if (result.matchedCount !== 1) {
                        throw new Error("Product not found during stock restoration");
                    }
                }

                order.orderStatus = "cancelled";

                await order.save({ session });

                cancelledOrder = order;
            });

            return cancelledOrder;

        } finally {
            await session.endSession();
        }
    }
}

module.exports = new OrderService();