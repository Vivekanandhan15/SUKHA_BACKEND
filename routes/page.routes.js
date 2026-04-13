import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getPage,
  getAllPages,
  updatePage,
  deletePage,
} from "../controllers/page.controller.js";

const router = express.Router();

// Public routes
router.get("/:slug", getPage);

// Protected admin routes
router.get("/", protect, getAllPages);
router.put("/:slug", protect, updatePage);
router.delete("/:slug", protect, deletePage);

export default router;
