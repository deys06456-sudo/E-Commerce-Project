
const mongoose = require('mongoose');

const Product = require('../models/product.model');
const Category = require('../models/category.model');

class ProductController {

    // CREATE PRODUCT
    async createProduct(req, res, next) {
        try {

            const { name, sku, category, price, stock } = req.body;

            // CHECK CATEGORY
            const categoryExists = await Category.findOne({
                _id: category,
                isActive: true
            });

            if (!categoryExists) {
                const error = new Error('Invalid or inactive category');
                error.statusCode = 400;
                throw error;
            }

            // CREATE PRODUCT
            const product = await Product.create({
                name,
                sku,
                category,
                price,
                stock
            });

            res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: product
            });

        } catch (error) {
            next(error);
        }
    }


    // GET ALL PRODUCTS
    async getAllProducts(req, res, next) {
        try {

            const {
                search,
                category,
                minPrice,
                maxPrice,
                page = 1,
                limit = 10,
                sortBy = 'createdAt',
                order = 'desc'
            } = req.query;

            // FILTER
            const filter = {
                isActive: true
            };

            // SEARCH BY NAME OR SKU
            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { sku: { $regex: search, $options: 'i' } }
                ];
            }

            // CATEGORY FILTER
            if (category) {
                if (!mongoose.isValidObjectId(category)) {
                    const error = new Error('Invalid category ID');
                    error.statusCode = 400;
                    throw error;
                }

                filter.category = category;
            }

            // PRICE FILTER
            if (minPrice !== undefined || maxPrice !== undefined) {

                filter.price = {};

                if (minPrice !== undefined) {
                    filter.price.$gte = Number(minPrice);
                }

                if (maxPrice !== undefined) {
                    filter.price.$lte = Number(maxPrice);
                }
            }

            // PAGINATION
            const currentPage = Math.max(1, Number(page));
            const pageLimit = Math.min(100, Math.max(1, Number(limit)));
            const skip = (currentPage - 1) * pageLimit;

            // SORTING
            const allowedSortFields = [
                'name',
                'price',
                'stock',
                'createdAt'
            ];

            const sortField = allowedSortFields.includes(sortBy)
                ? sortBy
                : 'createdAt';

            const sortOrder = order === 'asc' ? 1 : -1;

            // FETCH PRODUCTS
            const products = await Product.find(filter)
                .populate('category', 'name slug')
                .sort({ [sortField]: sortOrder })
                .skip(skip)
                .limit(pageLimit);

            // TOTAL PRODUCTS
            const totalProducts = await Product.countDocuments(filter);

            res.status(200).json({
                success: true,
                message: 'Products fetched successfully',
                data: products,
                pagination: {
                    totalProducts,
                    currentPage,
                    totalPages: Math.ceil(totalProducts / pageLimit),
                    limit: pageLimit
                }
            });

        } catch (error) {
            next(error);
        }
    }


    // GET SINGLE PRODUCT
    async getProductById(req, res, next) {
        try {

            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                const error = new Error('Invalid product ID');
                error.statusCode = 400;
                throw error;
            }

            const product = await Product.findOne({
                _id: id,
                isActive: true
            }).populate('category', 'name slug');

            if (!product) {
                const error = new Error('Product not found');
                error.statusCode = 404;
                throw error;
            }

            res.status(200).json({
                success: true,
                message: 'Product fetched successfully',
                data: product
            });

        } catch (error) {
            next(error);
        }
    }


    // UPDATE PRODUCT
    async updateProduct(req, res, next) {
        try {

            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                const error = new Error('Invalid product ID');
                error.statusCode = 400;
                throw error;
            }

            const allowedFields = [
                'name',
                'sku',
                'category',
                'price',
                'stock'
            ];

            const updateData = {};

            allowedFields.forEach((field) => {
                if (req.body[field] !== undefined) {
                    updateData[field] = req.body[field];
                }
            });

            // CHECK CATEGORY
            if (updateData.category) {

                const categoryExists = await Category.findOne({
                    _id: updateData.category,
                    isActive: true
                });

                if (!categoryExists) {
                    const error = new Error('Invalid or inactive category');
                    error.statusCode = 400;
                    throw error;
                }
            }

            const product = await Product.findOneAndUpdate(
                {
                    _id: id,
                    isActive: true
                },
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            ).populate('category', 'name slug');

            if (!product) {
                const error = new Error('Product not found');
                error.statusCode = 404;
                throw error;
            }

            res.status(200).json({
                success: true,
                message: 'Product updated successfully',
                data: product
            });

        } catch (error) {
            next(error);
        }
    }


    // DELETE PRODUCT (SOFT DELETE)
    async deleteProduct(req, res, next) {
        try {

            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                const error = new Error('Invalid product ID');
                error.statusCode = 400;
                throw error;
            }

            const product = await Product.findOneAndUpdate(
                {
                    _id: id,
                    isActive: true
                },
                {
                    isActive: false
                },
                {
                    new: true
                }
            );

            if (!product) {
                const error = new Error('Product not found');
                error.statusCode = 404;
                throw error;
            }

            res.status(200).json({
                success: true,
                message: 'Product deactivated successfully'
            });

        } catch (error) {
            next(error);
        }
    }


    // LOW STOCK PRODUCTS
    async getLowStockProducts(req, res, next) {
        try {

            const threshold = Number(req.query.threshold) || 5;

            const products = await Product.find({
                stock: { $lte: threshold },
                isActive: true
            })
                .populate('category', 'name')
                .sort({ stock: 1 });

            res.status(200).json({
                success: true,
                message: 'Low stock products fetched successfully',
                totalProducts: products.length,
                data: products
            });

        } catch (error) {
            next(error);
        }
    }

}

module.exports = new ProductController();
