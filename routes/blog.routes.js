import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blog.controller.js";

const router = express.Router();

// Public routes
router.get("/", getBlogs);
router.get("/:id", getBlog);

// Protected admin routes
router.post("/", protect, createBlog);
router.put("/:id", protect, updateBlog);
router.delete("/:id", protect, deleteBlog);

export default router;
