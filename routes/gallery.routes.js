import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getGallery,
  getGalleryItem,
  createGallery,
  updateGallery,
  deleteGallery,
} from "../controllers/gallery.controller.js";

const router = express.Router();

// Public routes
router.get("/", getGallery);
router.get("/:id", getGalleryItem);

// Protected admin routes
router.post("/", protect, createGallery);
router.put("/:id", protect, updateGallery);
router.delete("/:id", protect, deleteGallery);

export default router;
