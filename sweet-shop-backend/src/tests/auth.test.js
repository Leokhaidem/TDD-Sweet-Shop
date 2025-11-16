import request from "supertest";
import app from "../app.js";
import User from "../models/User.js";
import mongoose from "mongoose";

describe("Auth API", () => {
  beforeAll(async () => {
    // Connect to test database if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/sweet-shop-test");
    }
  });

  afterAll(async () => {
    // Clean up test data
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clean users before each test to avoid conflicts
    await User.deleteMany({});
  });

  test("User Registration: should create a new user and set cookie", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "password123"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("message");
    expect(res.body).toHaveProperty("user");
    expect(res.body.user).toHaveProperty("name", "Test User");
    expect(res.body.user).toHaveProperty("email", "test@example.com");
    // Check that cookie is set
    expect(res.headers["set-cookie"]).toBeDefined();
    expect(res.headers["set-cookie"][0]).toContain("token=");
  });

  test("User Registration: should reject duplicate email", async () => {
    // Create first user
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "duplicate@example.com",
        password: "password123"
      });

    // Try to create duplicate
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User 2",
        email: "duplicate@example.com",
        password: "password123"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("User exists");
  });

  test("User Login: should log in an existing user and set cookie", async () => {
    // First register
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "password123"
      });

    // Then login
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "password123"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message", "Login successful");
    expect(res.body).toHaveProperty("user");
    expect(res.body.user).toHaveProperty("email", "test@example.com");
    // Check that cookie is set
    expect(res.headers["set-cookie"]).toBeDefined();
    expect(res.headers["set-cookie"][0]).toContain("token=");
  });

  test("User Login: should reject invalid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "nonexistent@example.com",
        password: "wrongpassword"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Invalid credentials");
  });

  test("User Login: should reject wrong password", async () => {
    // Register user
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "password123"
      });

    // Try login with wrong password
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "wrongpassword"
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Invalid credentials");
  });

  test("User Logout: should clear the token cookie", async () => {
    // First register and login to get a cookie
    const registerRes = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "logout@example.com",
        password: "password123"
      });

    expect(registerRes.statusCode).toBe(201);
    const cookies = registerRes.headers["set-cookie"];

    // Now logout
    const res = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", cookies);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Logged out successfully");
    // Check that cookie is cleared (expires immediately)
    expect(res.headers["set-cookie"]).toBeDefined();
    expect(res.headers["set-cookie"][0]).toContain("token=;");
  });

  test("User Login: should authenticate with cookie", async () => {
    // Register and login
    const registerRes = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Cookie Test User",
        email: "cookietest@example.com",
        password: "password123"
      });

    expect(registerRes.statusCode).toBe(201);
    const cookies = registerRes.headers["set-cookie"];

    // Use the cookie to access protected route
    const res = await request(app)
      .get("/api/sweets")
      .set("Cookie", cookies);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
