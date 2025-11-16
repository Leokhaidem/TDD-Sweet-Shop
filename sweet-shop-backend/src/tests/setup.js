// Test setup file
import dotenv from "dotenv";
dotenv.config();

// Set test environment variables if not set
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-key";
process.env.MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/sweet-shop-test";

