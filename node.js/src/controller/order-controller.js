const Order = require('../models/order.model');
const Product = require('../models/product.model');
const orderService = require('../services/order-service');
class OrderController {

    // Create Order
    async createOrder(req, res) {
        try {
            const { items } = req.body;
            const userId = req.user._id;

            const order = await orderService.createOrder(
                userId,
                items
            );

            return res.status(201).json({
                success: true,
                message: "Order placed successfully",
                data: order
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }


    // Get My Orders
    async getMyOrders(req, res) {
        try {
            const orders = await Order.find({
                user: req.user._id
            })
                .populate("items.product")
                .sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                message: "My orders fetched successfully",
                data: orders
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // Get All Orders (Admin)
    async getAllOrders(req, res) {
        try {
            const orders = await Order.find()
                .populate("user", "name email")
                .populate("items.product")
                .sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                message: "All orders fetched successfully",
                data: orders
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // Get Single Order
    async getSingleOrder(req, res) {
        try {
            const order = await Order.findById(req.params.id)
                .populate("user", "name email")
                .populate("items.product");

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }

            if (
                req.user.role === "customer" &&
                order.user._id.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Order fetched successfully",
                data: order
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // Update Order Status
    async updateOrderStatus(req, res) {
        try {
            const { orderStatus } = req.body;

            const order = await Order.findByIdAndUpdate(
                req.params.id,
                { orderStatus: orderStatus },
                { new: true }
            );

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Order status updated successfully",
                data: order
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // Cancel Order
    async cancelOrder(req, res) {
        try {
            const order = await Order.findById(req.params.id);

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }

            if (order.user.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied"
                });
            }

            if (order.orderStatus === "delivered" ||
                order.orderStatus === "cancelled") {
                return res.status(400).json({
                    success: false,
                    message: "Order cannot be cancelled"
                });
            }

            if (order.paymentStatus === "paid") {
                return res.status(400).json({
                    success: false,
                    message: "Please refund payment first"
                });
            }

            // Restore stock
            for (const item of order.items) {
                await Product.findByIdAndUpdate(
                    item.product,
                    { $inc: { stock: item.quantity } }
                );
            }

            order.orderStatus = "cancelled";
            await order.save();

            return res.status(200).json({
                success: true,
                message: "Order cancelled successfully",
                data: order
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}
module.exports = new OrderController();