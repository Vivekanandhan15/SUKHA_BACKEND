import { Gallery } from "../models/gallery.model.js";

// ─── Allowed Categories (mirrors the Mongoose enum) ───────────────────────────
const VALID_CATEGORIES = ["english", "d2d", "book_club", "btc"];

// ─── Helper: Standard Error Response ──────────────────────────────────────────
const serverError = (res, err) =>
  res.status(500).json({ message: err.message || "Internal server error" });

// ─── GET ALL / FILTERED GALLERY ITEMS ─────────────────────────────────────────
// Public — returns all items; supports ?category= filter query
// Example: GET /api/gallery?category=english
export const getGallery = async (req, res) => {
  try {
    const { category, limit } = req.query;

    let query = {};

    // Apply category filter if provided and not "All"
    if (category && category !== "All") {
      if (!VALID_CATEGORIES.includes(category)) {
        return res.status(400).json({
          message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`,
        });
      }
      query.category = category;
    }

    const items = await Gallery.find(query)
      .sort({ createdAt: -1 })
      .limit(limit ? parseInt(limit) : 0);

    res.json(items);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── GET SINGLE GALLERY ITEM ───────────────────────────────────────────────────
// Public — fetch one gallery item by MongoDB _id
export const getGalleryItem = async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Gallery item not found" });
    }

    res.json(item);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── CREATE GALLERY ITEM ───────────────────────────────────────────────────────
// Protected (admin only) — adds a new image to the gallery
export const createGallery = async (req, res) => {
  try {
    const { imageUrl, category, label } = req.body;

    // Validate required fields
    if (!imageUrl || !category) {
      return res.status(400).json({
        message: "imageUrl and category are required",
      });
    }

    // Validate category value
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`,
      });
    }

    const item = await Gallery.create({ imageUrl, category, label });

    res.status(201).json(item);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    serverError(res, err);
  }
};

// ─── UPDATE GALLERY ITEM ───────────────────────────────────────────────────────
// Protected (admin only) — update label or category for an image
export const updateGallery = async (req, res) => {
  try {
    const { imageUrl, category, label } = req.body;

    if (category && !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`,
      });
    }

    const updated = await Gallery.findByIdAndUpdate(
      req.params.id,
      { imageUrl, category, label },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Gallery item not found" });
    }

    res.json(updated);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── DELETE GALLERY ITEM ───────────────────────────────────────────────────────
// Protected (admin only) — removes an image by _id
export const deleteGallery = async (req, res) => {
  try {
    const deleted = await Gallery.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Gallery item not found" });
    }

    res.json({ message: "Gallery item deleted successfully", id: req.params.id });
  } catch (err) {
    serverError(res, err);
  }
};
