
const request = require('supertest');

jest.mock('../../src/models/product.model', () => ({
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    countDocuments: jest.fn()
}));

jest.mock('../../src/models/category.model', () => ({
    findOne: jest.fn()
}));

jest.mock('../../src/middleware/auth.middleware', () =>
    (req, res, next) => {
        req.user = {
            id: 'admin123',
            role: 'admin'
        };
        next();
    }
);

jest.mock('../../src/middleware/role.middleware', () =>
    () => (req, res, next) => next()
);

const app = require('../../src/app');

const Product = require('../../src/models/product.model');
const Category = require('../../src/models/category.model');

const PRODUCT_ID = '507f1f77bcf86cd799439011';
const CATEGORY_ID = '507f1f77bcf86cd799439012';

const mockProduct = {
    _id: PRODUCT_ID,
    name: 'Nike Air Max',
    sku: 'NIKE-001',
    category: CATEGORY_ID,
    price: 7500,
    stock: 10,
    isActive: true
};

const mockQuery = (data) => ({
    populate: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    limit: jest.fn().mockResolvedValue(data)
});

const mockSingleQuery = (data) => ({
    populate: jest.fn().mockResolvedValue(data)
});

describe('Product API Integration Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // CREATE PRODUCT
    describe('POST /api/products', () => {

        test('should create product successfully', async () => {

            Category.findOne.mockResolvedValue({ _id: CATEGORY_ID });
            Product.create.mockResolvedValue(mockProduct);

            const response = await request(app)
                .post('/api/products')
                .send({
                    name: 'Nike Air Max',
                    sku: 'NIKE-001',
                    category: CATEGORY_ID,
                    price: 7500,
                    stock: 10
                });

            expect(response.statusCode).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe('Product created successfully');
            expect(Product.create).toHaveBeenCalled();
        });

        test('should reject invalid category', async () => {

            Category.findOne.mockResolvedValue(null);

            const response = await request(app)
                .post('/api/products')
                .send({
                    name: 'Nike Air Max',
                    sku: 'NIKE-001',
                    category: CATEGORY_ID,
                    price: 7500,
                    stock: 10
                });

            expect(response.statusCode).toBe(400);
            expect(response.body.message).toBe('Invalid or inactive category');
        });

    });

    // GET ALL PRODUCTS
    describe('GET /api/products', () => {

        test('should fetch all products successfully', async () => {

            Product.find.mockReturnValue(mockQuery([mockProduct]));
            Product.countDocuments.mockResolvedValue(1);

            const response = await request(app)
                .get('/api/products');

            expect(response.statusCode).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data).toHaveLength(1);
            expect(response.body.pagination.totalProducts).toBe(1);
        });

        test('should filter products by search', async () => {

            Product.find.mockReturnValue(mockQuery([mockProduct]));
            Product.countDocuments.mockResolvedValue(1);

            const response = await request(app)
                .get('/api/products?search=Nike');

            expect(response.statusCode).toBe(200);

            const filter = Product.find.mock.calls[0][0];

            expect(filter.$or).toBeDefined();
            expect(filter.$or[0].name.$regex).toBe('Nike');
        });

        test('should reject invalid category ID', async () => {

            const response = await request(app)
                .get('/api/products?category=invalid-id');

            expect(response.statusCode).toBe(400);
            expect(response.body.message).toBe('Invalid category ID');
        });

    });

    // GET SINGLE PRODUCT
    describe('GET /api/products/:id', () => {

        test('should fetch single product successfully', async () => {

            Product.findOne.mockReturnValue(mockSingleQuery(mockProduct));

            const response = await request(app)
                .get(`/api/products/${PRODUCT_ID}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.data.name).toBe('Nike Air Max');
        });

        test('should reject invalid product ID', async () => {

            const response = await request(app)
                .get('/api/products/invalid-id');

            expect(response.statusCode).toBe(400);
            expect(response.body.message).toBe('Invalid product ID');
        });

        test('should return 404 when product not found', async () => {

            Product.findOne.mockReturnValue(mockSingleQuery(null));

            const response = await request(app)
                .get(`/api/products/${PRODUCT_ID}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.message).toBe('Product not found');
        });

    });

    // UPDATE PRODUCT
    describe('PUT /api/products/:id', () => {

        test('should update product successfully', async () => {

            Product.findOneAndUpdate.mockReturnValue(
                mockSingleQuery({
                    ...mockProduct,
                    price: 8000
                })
            );

            const response = await request(app)
                .put(`/api/products/${PRODUCT_ID}`)
                .send({
                    price: 8000
                });

            expect(response.statusCode).toBe(200);
            expect(response.body.message).toBe('Product updated successfully');
            expect(response.body.data.price).toBe(8000);
        });

        test('should reject invalid product ID', async () => {

            const response = await request(app)
                .put('/api/products/invalid-id')
                .send({ price: 8000 });

            expect(response.statusCode).toBe(400);
        });

        test('should return 404 when product not found', async () => {

            Product.findOneAndUpdate.mockReturnValue(
                mockSingleQuery(null)
            );

            const response = await request(app)
                .put(`/api/products/${PRODUCT_ID}`)
                .send({ price: 8000 });

            expect(response.statusCode).toBe(404);
        });

    });

    // DELETE PRODUCT
    describe('DELETE /api/products/:id', () => {

        test('should deactivate product successfully', async () => {

            Product.findOneAndUpdate.mockResolvedValue(mockProduct);

            const response = await request(app)
                .delete(`/api/products/${PRODUCT_ID}`);

            expect(response.statusCode).toBe(200);
            expect(response.body.message).toBe('Product deactivated successfully');
        });

        test('should reject invalid product ID', async () => {

            const response = await request(app)
                .delete('/api/products/invalid-id');

            expect(response.statusCode).toBe(400);
        });

        test('should return 404 when product not found', async () => {

            Product.findOneAndUpdate.mockResolvedValue(null);

            const response = await request(app)
                .delete(`/api/products/${PRODUCT_ID}`);

            expect(response.statusCode).toBe(404);
        });

    });

    // LOW STOCK PRODUCTS
    describe('GET /api/products/low-stock', () => {

        test('should fetch low stock products successfully', async () => {

            Product.find.mockReturnValue({
                populate: jest.fn().mockReturnThis(),
                sort: jest.fn().mockResolvedValue([mockProduct])
            });

            const response = await request(app)
                .get('/api/products/low-stock?threshold=5');

            expect(response.statusCode).toBe(200);
            expect(response.body.totalProducts).toBe(1);
        });

    });

});
