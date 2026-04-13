import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getStories,
  getStory,
  createStory,
  updateStory,
  deleteStory,
} from "../controllers/story.controller.js";

const router = express.Router();

// Public routes
router.get("/", getStories);
router.get("/:id", getStory);

// Protected admin routes
router.post("/", protect, createStory);
router.put("/:id", protect, updateStory);
router.delete("/:id", protect, deleteStory);

export default router;
