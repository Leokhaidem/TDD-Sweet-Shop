import Sweet from "../models/Sweet.js";

// Create a new sweet
export const createSweet = async (req, res) => {
  try {
    const { name, category, price, quantity } = req.body;

    const sweet = await Sweet.create({
      name,
      category,
      price,
      quantity: quantity || 0
    });

    res.status(201).json(sweet);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get all sweets
export const getAllSweets = async (req, res) => {
  try {
    const sweets = await Sweet.find().sort({ createdAt: -1 });
    res.status(200).json(sweets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Search sweets
export const searchSweets = async (req, res) => {
  try {
    const { name, category, minPrice, maxPrice } = req.query;
    const query = {};

    if (name) {
      query.name = { $regex: name, $options: "i" };
    }

    if (category) {
      query.category = { $regex: category, $options: "i" };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    const sweets = await Sweet.find(query).sort({ createdAt: -1 });
    res.status(200).json(sweets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single sweet by ID
export const getSweetById = async (req, res) => {
  try {
    const sweet = await Sweet.findById(req.params.id);
    
    if (!sweet) {
      return res.status(404).json({ message: "Sweet not found" });
    }

    res.status(200).json(sweet);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update a sweet
export const updateSweet = async (req, res) => {
  try {
    const { name, category, price, quantity } = req.body;

    const sweet = await Sweet.findById(req.params.id);

    if (!sweet) {
      return res.status(404).json({ message: "Sweet not found" });
    }

    if (name) sweet.name = name;
    if (category) sweet.category = category;
    if (price !== undefined) sweet.price = price;
    if (quantity !== undefined) sweet.quantity = quantity;

    await sweet.save();

    res.status(200).json(sweet);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete a sweet (Admin only)
export const deleteSweet = async (req, res) => {
  try {
    const sweet = await Sweet.findById(req.params.id);

    if (!sweet) {
      return res.status(404).json({ message: "Sweet not found" });
    }

    await Sweet.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Sweet deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Purchase a sweet (decrease quantity)
export const purchaseSweet = async (req, res) => {
  try {
    const { quantity: purchaseQuantity } = req.body || {};
    const quantityToPurchase = purchaseQuantity ? Number(purchaseQuantity) : 1;

    if (isNaN(quantityToPurchase) || quantityToPurchase <= 0) {
      return res.status(400).json({ 
        message: "Quantity must be a positive number" 
      });
    }

    const sweet = await Sweet.findById(req.params.id);

    if (!sweet) {
      return res.status(404).json({ message: "Sweet not found" });
    }

    if (sweet.quantity < quantityToPurchase) {
      return res.status(400).json({ 
        message: `Insufficient stock. Available: ${sweet.quantity}, Requested: ${quantityToPurchase}` 
      });
    }

    sweet.quantity -= quantityToPurchase;
    await sweet.save();

    res.status(200).json({
      message: "Purchase successful",
      sweet
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Restock a sweet (increase quantity - Admin only)
export const restockSweet = async (req, res) => {
  try {
    const { quantity: restockQuantity } = req.body;

    if (!restockQuantity || restockQuantity <= 0) {
      return res.status(400).json({ message: "Valid restock quantity is required" });
    }

    const sweet = await Sweet.findById(req.params.id);

    if (!sweet) {
      return res.status(404).json({ message: "Sweet not found" });
    }

    sweet.quantity += restockQuantity;
    await sweet.save();

    res.status(200).json({
      message: "Restock successful",
      sweet
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

