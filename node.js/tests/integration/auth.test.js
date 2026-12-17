
const request = require("supertest");
const bcrypt = require("bcryptjs");

// Mock User model before importing app
jest.mock("../../src/models/user.model", () => ({
    findOne: jest.fn(),
    create: jest.fn()
}));

const User = require("../../src/models/user.model");
const app = require("../../src/app");

describe("E-Commerce Authentication API", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // REGISTER SUCCESS
    test("POST /api/auth/register should register a new user", async () => {

        User.findOne.mockResolvedValue(null);

        User.create.mockImplementation(async (userData) => ({
            _id: "test-user-123",
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            role: userData.role
        }));

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "testuser@example.com",
                password: "Test@12345",
                phone: "9876543210"
            });

        expect(response.statusCode).toBe(201);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            "User registered successfully"
        );

        expect(User.create).toHaveBeenCalledTimes(1);

        const savedUser = User.create.mock.calls[0][0];

        expect(savedUser.password).not.toBe("Test@12345");
    });

    // DUPLICATE EMAIL
    test("POST /api/auth/register should reject existing email", async () => {

        User.findOne.mockResolvedValue({
            email: "testuser@example.com"
        });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "testuser@example.com",
                password: "Test@12345",
                phone: "9876543210"
            });

        expect(response.statusCode).toBe(409);

        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            "Email already exists"
        );

        expect(User.create).not.toHaveBeenCalled();
    });

    // LOGIN SUCCESS
    test("POST /api/auth/login should login an existing user", async () => {

        const hashedPassword = await bcrypt.hash("Test@12345", 10);

        const mockUser = {
            _id: "test-user-123",
            name: "Test User",
            email: "testuser@example.com",
            password: hashedPassword,
            phone: "9876543210",
            role: "customer",
            isActive: true
        };

        User.findOne.mockImplementation(() => ({
            select: jest.fn().mockResolvedValue(mockUser)
        }));

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Test@12345"
            });

        expect(response.statusCode).toBe(200);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe("Login successful");

        expect(response.body.token).toBeDefined();

        expect(response.body.data.email).toBe(
            "testuser@example.com"
        );
    });

    // INVALID PASSWORD
    test("POST /api/auth/login should reject invalid password", async () => {

        const hashedPassword = await bcrypt.hash("Correct@123", 10);

        const mockUser = {
            _id: "test-user-123",
            email: "testuser@example.com",
            password: hashedPassword,
            isActive: true
        };

        User.findOne.mockImplementation(() => ({
            select: jest.fn().mockResolvedValue(mockUser)
        }));

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Wrong@123"
            });

        expect(response.statusCode).toBe(401);

        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            "Invalid email or password"
        );
    });

});
