import jwt from "jsonwebtoken";
import { Admin } from "../models/admin.model.js";

export const protect = async (req, res, next) => {
  try {
    // ── 1. Extract token from Authorization header ────────────────────────────
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Access denied. Token missing." });
    }

    // ── 2. Verify token signature & expiry ────────────────────────────────────
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      if (jwtErr.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Token expired. Please log in again." });
      }
      if (jwtErr.name === "JsonWebTokenError") {
        return res.status(401).json({ message: "Invalid token." });
      }
      return res.status(401).json({ message: "Token verification failed." });
    }

    // ── 3. Confirm admin still exists in DB ───────────────────────────────────
    const admin = await Admin.findById(decoded.id).select("-password");

    if (!admin) {
      return res.status(401).json({
        message: "Admin account no longer exists.",
      });
    }

    // ── 4. Attach admin to request for controllers ────────────────────────────
    req.user = admin;

    next();
  } catch (err) {
    console.error("[Auth Middleware] Unexpected error:", err.message);
    res.status(500).json({ message: "Internal server error during authentication." });
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(); // No token — continue as public
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin   = await Admin.findById(decoded.id).select("-password");

    if (admin) req.user = admin;
  } catch {
    // Invalid token — treat as unauthenticated, continue anyway
  }

  next();
};
