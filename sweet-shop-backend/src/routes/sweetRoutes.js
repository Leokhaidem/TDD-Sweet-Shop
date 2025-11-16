import express from "express";
import {
  createSweet,
  getAllSweets,
  searchSweets,
  getSweetById,
  updateSweet,
  deleteSweet,
  purchaseSweet,
  restockSweet
} from "../controllers/sweetController.js";
import { protect } from "../middleware/authMiddleware.js";
import { admin } from "../middleware/adminMiddleware.js";

const router = express.Router();

// All sweet routes require authentication
router.use(protect);

// Search endpoint (must be before /:id routes)
router.get("/search", searchSweets);

// CRUD operations
router.post("/", createSweet);
router.get("/", getAllSweets);
router.get("/:id", getSweetById);
router.put("/:id", updateSweet);
router.delete("/:id", admin, deleteSweet);

// Inventory operations
router.post("/:id/purchase", purchaseSweet);
router.post("/:id/restock", admin, restockSweet);

export default router;

