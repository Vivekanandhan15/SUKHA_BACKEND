import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  loginAdmin,
  getMe,
  changePassword,
} from "../controllers/auth.controller.js";

const router = express.Router();

// ─── Public ───────────────────────────────────────────────────────────────────
router.post("/login", loginAdmin); // POST /api/auth/login

// ─── Protected ────────────────────────────────────────────────────────────────
router.get("/me", protect, getMe); // GET  /api/auth/me
router.put("/change-password", protect, changePassword); // PUT  /api/auth/change-password

export default router;
