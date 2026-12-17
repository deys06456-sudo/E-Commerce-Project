const request = require('supertest');
const app = require('../../src/app');

describe('E-Commerce API Health Check', () => {

    test('GET /health should return 200', async () => {

        const response = await request(app)
            .get('/health');

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe(
            'E-Commerce API is running'
        );
    });

});