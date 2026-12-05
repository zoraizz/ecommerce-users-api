/**
 * Integration test for POST /users
 * - Uses a real PostgreSQL database (no mocking)
 * - Verifies the user is created AND stored in the database
 * - Cleans up test data after execution
 */
const request = require('supertest');
const app = require('../src/app');
const { pool, initDb } = require('../src/db');

const testEmail = `test_${Date.now()}@example.com`;

beforeAll(async () => {
  await initDb();
});

afterEach(async () => {
  // Clean up the test data created by each test
  await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
});

afterAll(async () => {
  await pool.end();
});

describe('POST /users (integration)', () => {
  it('creates a new user and stores it in PostgreSQL', async () => {
    const newUser = { name: 'Test User', email: testEmail, password: 'secret123' };

    const res = await request(app).post('/users').send(newUser);

    // API response
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Test User', email: testEmail });
    expect(res.body.id).toBeDefined();
    expect(res.body.password_hash).toBeUndefined();

    // Verify directly in the database
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [testEmail]);
    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe(res.body.id);
    expect(rows[0].name).toBe('Test User');
    expect(rows[0].password_hash).not.toBe('secret123');
  });

  it('returns 409 when the email is already registered', async () => {
    const user = { name: 'Dup User', email: testEmail, password: 'secret123' };
    await request(app).post('/users').send(user).expect(201);

    const res = await request(app).post('/users').send(user);
    expect(res.status).toBe(409);

    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM users WHERE email = $1', [testEmail]);
    expect(rows[0].count).toBe(1);
  });

  it('returns 400 and stores nothing when fields are missing', async () => {
    const res = await request(app).post('/users').send({ email: testEmail });
    expect(res.status).toBe(400);

    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [testEmail]);
    expect(rows).toHaveLength(0);
  });
});
