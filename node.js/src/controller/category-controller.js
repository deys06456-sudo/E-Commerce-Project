
const mongoose = require('mongoose');
const Category = require('../models/category.model');

class CategoryController {

    // CREATE CATEGORY
    async createCategory(req, res, next) {
        try {
            const { name, slug, description } = req.body;

            const category = await Category.create({
                name,
                slug,
                description
            });

            res.status(201).json({
                success: true,
                message: 'Category created successfully',
                data: category
            });

        } catch (error) {
            next(error);
        }
    }

    // GET ALL CATEGORIES
    async getAllCategories(req, res, next) {
        try {
            const categories = await Category.find({
                isActive: true
            }).sort({ createdAt: -1 });

            res.status(200).json({
                success: true,
                message: 'Categories fetched successfully',
                totalCategories: categories.length,
                data: categories
            });

        } catch (error) {
            next(error);
        }
    }

    // GET SINGLE CATEGORY
    async getCategoryById(req, res, next) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                const error = new Error('Invalid category ID');
                error.statusCode = 400;
                throw error;
            }

            const category = await Category.findOne({
                _id: id,
                isActive: true
            });

            if (!category) {
                const error = new Error('Category not found');
                error.statusCode = 404;
                throw error;
            }

            res.status(200).json({
                success: true,
                message: 'Category fetched successfully',
                data: category
            });

        } catch (error) {
            next(error);
        }
    }

    // UPDATE CATEGORY
    async updateCategory(req, res, next) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                const error = new Error('Invalid category ID');
                error.statusCode = 400;
                throw error;
            }

            const allowedFields = ['name', 'slug', 'description'];
            const updateData = {};

            allowedFields.forEach((field) => {
                if (req.body[field] !== undefined) {
                    updateData[field] = req.body[field];
                }
            });

            const category = await Category.findOneAndUpdate(
                { _id: id, isActive: true },
                updateData,
                { new: true, runValidators: true }
            );

            if (!category) {
                const error = new Error('Category not found');
                error.statusCode = 404;
                throw error;
            }

            res.status(200).json({
                success: true,
                message: 'Category updated successfully',
                data: category
            });

        } catch (error) {
            next(error);
        }
    }

    // DELETE CATEGORY (SOFT DELETE)
    async deleteCategory(req, res, next) {
        try {
            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                const error = new Error('Invalid category ID');
                error.statusCode = 400;
                throw error;
            }

            const category = await Category.findOneAndUpdate(
                { _id: id, isActive: true },
                { isActive: false },
                { new: true }
            );

            if (!category) {
                const error = new Error('Category not found');
                error.statusCode = 404;
                throw error;
            }

            res.status(200).json({
                success: true,
                message: 'Category deactivated successfully'
            });

        } catch (error) {
            next(error);
        }
    }
}

module.exports = new CategoryController();
