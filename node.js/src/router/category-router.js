
const express = require('express');
const router = express.Router();

const categoryController = require('../controller/category-controller');

const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

// GET ALL CATEGORIES
router.get('/', categoryController.getAllCategories);

// GET SINGLE CATEGORY
router.get('/:id', categoryController.getCategoryById);

// CREATE CATEGORY
router.post(
    '/',
    authMiddleware,
    roleMiddleware('admin'),
    categoryController.createCategory
);

// UPDATE CATEGORY
router.put(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    categoryController.updateCategory
);

// DELETE CATEGORY
router.delete(
    '/:id',
    authMiddleware,
    roleMiddleware('admin'),
    categoryController.deleteCategory
);

module.exports = router;
