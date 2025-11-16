import request from "supertest";
import app from "../app.js";
import Sweet from "../models/Sweet.js";
import User from "../models/User.js";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

describe("Sweet API", () => {
  let userCookies;
  let adminCookies;
  let userId;
  let adminId;
  let testSweetId;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/sweet-shop-test");
    }

    // Create regular user and login to get cookie
    const hashedPassword = await bcrypt.hash("password123", 10);
    const user = await User.create({
      name: "Test User",
      email: "testuser@example.com",
      password: hashedPassword,
      role: "user"
    });
    userId = user._id;

    // Login to get cookie
    const userLoginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "testuser@example.com",
        password: "password123"
      });
    // Extract cookie string from array
    userCookies = userLoginRes.headers["set-cookie"] 
      ? userLoginRes.headers["set-cookie"].map(cookie => cookie.split(";")[0]).join("; ")
      : null;

    // Create admin user and login to get cookie
    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: "admin"
    });
    adminId = admin._id;

    // Login to get cookie
    const adminLoginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@example.com",
        password: "password123"
      });
    // Extract cookie string from array
    adminCookies = adminLoginRes.headers["set-cookie"]
      ? adminLoginRes.headers["set-cookie"].map(cookie => cookie.split(";")[0]).join("; ")
      : null;
  });

  afterAll(async () => {
    // Clean up test data
    await Sweet.deleteMany({});
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clean sweets before each test
    await Sweet.deleteMany({});
  });

  describe("POST /api/sweets - Create Sweet", () => {
    test("should create a new sweet with valid data", async () => {
      const res = await request(app)
        .post("/api/sweets")
        .set("Cookie", userCookies)
        .send({
          name: "Chocolate Bar",
          category: "Chocolate",
          price: 5.99,
          quantity: 50
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty("_id");
      expect(res.body.name).toBe("Chocolate Bar");
      expect(res.body.category).toBe("Chocolate");
      expect(res.body.price).toBe(5.99);
      expect(res.body.quantity).toBe(50);
      testSweetId = res.body._id;
    });

    test("should require authentication", async () => {
      const res = await request(app)
        .post("/api/sweets")
        .send({
          name: "Chocolate Bar",
          category: "Chocolate",
          price: 5.99,
          quantity: 50
        });

      expect(res.statusCode).toBe(401);
    });

    test("should validate required fields", async () => {
      const res = await request(app)
        .post("/api/sweets")
        .set("Cookie", userCookies)
        .send({
          name: "Chocolate Bar"
          // Missing category, price, quantity
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("GET /api/sweets - Get All Sweets", () => {
    test("should get all sweets", async () => {
      // Create test sweets
      await Sweet.create([
        { name: "Sweet 1", category: "Candy", price: 2.99, quantity: 10 },
        { name: "Sweet 2", category: "Chocolate", price: 4.99, quantity: 20 }
      ]);

      const res = await request(app)
        .get("/api/sweets")
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);
    });

    test("should require authentication", async () => {
      const res = await request(app)
        .get("/api/sweets");

      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/sweets/search - Search Sweets", () => {
    beforeEach(async () => {
      await Sweet.create([
        { name: "Chocolate Bar", category: "Chocolate", price: 5.00, quantity: 50 },
        { name: "Gummy Bears", category: "Candy", price: 3.99, quantity: 30 },
        { name: "Dark Chocolate", category: "Chocolate", price: 7.99, quantity: 25 },
        { name: "Lollipop", category: "Candy", price: 1.99, quantity: 100 }
      ]);
    });

    test("should search sweets by name", async () => {
      const res = await request(app)
        .get("/api/sweets/search?name=Chocolate")
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.every(sweet => sweet.name.includes("Chocolate"))).toBe(true);
    });

    test("should search sweets by category", async () => {
      const res = await request(app)
        .get("/api/sweets/search?category=Candy")
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.every(sweet => sweet.category === "Candy")).toBe(true);
    });

    test("should search sweets by price range", async () => {
      const res = await request(app)
        .get("/api/sweets/search?minPrice=2&maxPrice=5")
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.every(sweet => sweet.price >= 2 && sweet.price <= 5)).toBe(true);
    });

    test("should combine multiple search criteria", async () => {
      const res = await request(app)
        .get("/api/sweets/search?category=Chocolate&minPrice=5")
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.every(sweet => 
        sweet.category === "Chocolate" && sweet.price >= 5
      )).toBe(true);
    });

    test("should require authentication", async () => {
      const res = await request(app)
        .get("/api/sweets/search?name=Chocolate");

      expect(res.statusCode).toBe(401);
    });
  });

  describe("GET /api/sweets/:id - Get Sweet by ID", () => {
    test("should get a sweet by ID", async () => {
      const sweet = await Sweet.create({
        name: "Test Sweet",
        category: "Test",
        price: 10.99,
        quantity: 15
      });

      const res = await request(app)
        .get(`/api/sweets/${sweet._id}`)
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(200);
      expect(res.body._id.toString()).toBe(sweet._id.toString());
      expect(res.body.name).toBe("Test Sweet");
    });

    test("should return 404 for non-existent sweet", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/sweets/${fakeId}`)
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(404);
      expect(res.body.message).toBe("Sweet not found");
    });

    test("should require authentication", async () => {
      const sweet = await Sweet.create({
        name: "Test Sweet",
        category: "Test",
        price: 10.99,
        quantity: 15
      });

      const res = await request(app)
        .get(`/api/sweets/${sweet._id}`);

      expect(res.statusCode).toBe(401);
    });
  });

  describe("PUT /api/sweets/:id - Update Sweet", () => {
    test("should update a sweet", async () => {
      const sweet = await Sweet.create({
        name: "Original Name",
        category: "Original Category",
        price: 5.99,
        quantity: 10
      });

      const res = await request(app)
        .put(`/api/sweets/${sweet._id}`)
        .set("Cookie", userCookies)
        .send({
          name: "Updated Name",
          price: 7.99
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe("Updated Name");
      expect(res.body.price).toBe(7.99);
      expect(res.body.category).toBe("Original Category"); // Should remain unchanged
    });

    test("should return 404 for non-existent sweet", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/sweets/${fakeId}`)
        .set("Cookie", userCookies)
        .send({ name: "Updated" });

      expect(res.statusCode).toBe(404);
    });

    test("should require authentication", async () => {
      const sweet = await Sweet.create({
        name: "Test Sweet",
        category: "Test",
        price: 10.99,
        quantity: 15
      });

      const res = await request(app)
        .put(`/api/sweets/${sweet._id}`)
        .send({ name: "Updated" });

      expect(res.statusCode).toBe(401);
    });
  });

  describe("DELETE /api/sweets/:id - Delete Sweet", () => {
    test("should delete a sweet (Admin only)", async () => {
      const sweet = await Sweet.create({
        name: "To Delete",
        category: "Test",
        price: 5.99,
        quantity: 10
      });

      const res = await request(app)
        .delete(`/api/sweets/${sweet._id}`)
        .set("Cookie", adminCookies);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Sweet deleted successfully");

      // Verify it's deleted
      const deleted = await Sweet.findById(sweet._id);
      expect(deleted).toBeNull();
    });

    test("should reject deletion by non-admin user", async () => {
      const sweet = await Sweet.create({
        name: "To Delete",
        category: "Test",
        price: 5.99,
        quantity: 10
      });

      const res = await request(app)
        .delete(`/api/sweets/${sweet._id}`)
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toBe("Access denied. Admin only.");
    });

    test("should return 404 for non-existent sweet", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/sweets/${fakeId}`)
        .set("Cookie", adminCookies);

      expect(res.statusCode).toBe(404);
    });
  });

  describe("POST /api/sweets/:id/purchase - Purchase Sweet", () => {
    test("should purchase a sweet and decrease quantity", async () => {
      const sweet = await Sweet.create({
        name: "Purchase Test",
        category: "Test",
        price: 5.99,
        quantity: 50
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/purchase`)
        .set("Cookie", userCookies)
        .send({ quantity: 5 });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Purchase successful");
      expect(res.body.sweet.quantity).toBe(45);

      // Verify in database
      const updated = await Sweet.findById(sweet._id);
      expect(updated.quantity).toBe(45);
    });

    test("should purchase 1 sweet by default if quantity not specified", async () => {
      const sweet = await Sweet.create({
        name: "Purchase Test",
        category: "Test",
        price: 5.99,
        quantity: 50
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/purchase`)
        .set("Cookie", userCookies);

      expect(res.statusCode).toBe(200);
      expect(res.body.sweet.quantity).toBe(49);
    });

    test("should reject purchase if insufficient stock", async () => {
      const sweet = await Sweet.create({
        name: "Low Stock",
        category: "Test",
        price: 5.99,
        quantity: 5
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/purchase`)
        .set("Cookie", userCookies)
        .send({ quantity: 10 });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("Insufficient stock");
    });

    test("should return 404 for non-existent sweet", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/sweets/${fakeId}/purchase`)
        .set("Cookie", userCookies)
        .send({ quantity: 1 });

      expect(res.statusCode).toBe(404);
    });

    test("should require authentication", async () => {
      const sweet = await Sweet.create({
        name: "Test Sweet",
        category: "Test",
        price: 5.99,
        quantity: 50
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/purchase`)
        .send({ quantity: 1 });

      expect(res.statusCode).toBe(401);
    });
  });

  describe("POST /api/sweets/:id/restock - Restock Sweet", () => {
    test("should restock a sweet (Admin only)", async () => {
      const sweet = await Sweet.create({
        name: "Restock Test",
        category: "Test",
        price: 5.99,
        quantity: 10
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/restock`)
        .set("Cookie", adminCookies)
        .send({ quantity: 20 });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Restock successful");
      expect(res.body.sweet.quantity).toBe(30);

      // Verify in database
      const updated = await Sweet.findById(sweet._id);
      expect(updated.quantity).toBe(30);
    });

    test("should reject restock by non-admin user", async () => {
      const sweet = await Sweet.create({
        name: "Restock Test",
        category: "Test",
        price: 5.99,
        quantity: 10
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/restock`)
        .set("Cookie", userCookies)
        .send({ quantity: 20 });

      expect(res.statusCode).toBe(403);
      expect(res.body.message).toBe("Access denied. Admin only.");
    });

    test("should require valid restock quantity", async () => {
      const sweet = await Sweet.create({
        name: "Restock Test",
        category: "Test",
        price: 5.99,
        quantity: 10
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/restock`)
        .set("Cookie", adminCookies)
        .send({ quantity: -5 });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain("Valid restock quantity is required");
    });

    test("should return 404 for non-existent sweet", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/sweets/${fakeId}/restock`)
        .set("Cookie", adminCookies)
        .send({ quantity: 10 });

      expect(res.statusCode).toBe(404);
    });

    test("should require authentication", async () => {
      const sweet = await Sweet.create({
        name: "Test Sweet",
        category: "Test",
        price: 5.99,
        quantity: 10
      });

      const res = await request(app)
        .post(`/api/sweets/${sweet._id}/restock`)
        .send({ quantity: 10 });

      expect(res.statusCode).toBe(401);
    });
  });
});

