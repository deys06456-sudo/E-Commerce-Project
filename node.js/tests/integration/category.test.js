
const request = require("supertest");

// Mock Category model before importing app
jest.mock("../../src/models/category.model", () => ({
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn()
}));

// Mock authentication middleware
jest.mock("../../src/middleware/auth.middleware", () =>
    jest.fn((req, res, next) => {
        req.user = {
            userId: "admin-123",
            role: "admin"
        };
        next();
    })
);

// Mock role middleware
jest.mock("../../src/middleware/role.middleware", () =>
    jest.fn(() => (req, res, next) => next())
);

const Category = require("../../src/models/category.model");
const app = require("../../src/app");

describe("E-Commerce Category API", () => {

    const categoryId = "507f1f77bcf86cd799439011";

    const mockCategory = {
        _id: categoryId,
        name: "Electronics",
        slug: "electronics",
        description: "Electronic products",
        isActive: true
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // CREATE CATEGORY
    test("POST /api/categories should create category", async () => {

        Category.create.mockResolvedValue(mockCategory);

        const response = await request(app)
            .post("/api/categories")
            .send({
                name: "Electronics",
                slug: "electronics",
                description: "Electronic products"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(
            "Category created successfully"
        );

        expect(Category.create).toHaveBeenCalledTimes(1);
    });

    // GET ALL CATEGORIES
    test("GET /api/categories should fetch all categories", async () => {

        Category.find.mockReturnValue({
            sort: jest.fn().mockResolvedValue([mockCategory])
        });

        const response = await request(app)
            .get("/api/categories");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.totalCategories).toBe(1);
        expect(response.body.data).toHaveLength(1);
    });

    // GET SINGLE CATEGORY
    test("GET /api/categories/:id should fetch category", async () => {

        Category.findOne.mockResolvedValue(mockCategory);

        const response = await request(app)
            .get(`/api/categories/${categoryId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe("Electronics");
    });

    // INVALID CATEGORY ID
    test("GET /api/categories/:id should reject invalid ID", async () => {

        const response = await request(app)
            .get("/api/categories/invalid-id");

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Invalid category ID");
    });

    // CATEGORY NOT FOUND
    test("GET /api/categories/:id should return 404", async () => {

        Category.findOne.mockResolvedValue(null);

        const response = await request(app)
            .get(`/api/categories/${categoryId}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Category not found");
    });

    // UPDATE CATEGORY
    test("PUT /api/categories/:id should update category", async () => {

        Category.findOneAndUpdate.mockResolvedValue({
            ...mockCategory,
            name: "Updated Electronics"
        });

        const response = await request(app)
            .put(`/api/categories/${categoryId}`)
            .send({
                name: "Updated Electronics"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe(
            "Updated Electronics"
        );
    });

    // UPDATE CATEGORY NOT FOUND
    test("PUT /api/categories/:id should return 404", async () => {

        Category.findOneAndUpdate.mockResolvedValue(null);

        const response = await request(app)
            .put(`/api/categories/${categoryId}`)
            .send({
                name: "Updated Electronics"
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
    });

    // DELETE CATEGORY
    test("DELETE /api/categories/:id should deactivate category", async () => {

        Category.findOneAndUpdate.mockResolvedValue({
            ...mockCategory,
            isActive: false
        });

        const response = await request(app)
            .delete(`/api/categories/${categoryId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(
            "Category deactivated successfully"
        );
    });

    // DELETE CATEGORY NOT FOUND
    test("DELETE /api/categories/:id should return 404", async () => {

        Category.findOneAndUpdate.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/api/categories/${categoryId}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
    });

});

