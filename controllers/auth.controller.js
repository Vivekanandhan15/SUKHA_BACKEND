import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Admin } from "../models/admin.model.js";

const serverError = (res, err) =>
  res.status(500).json({ message: err.message || "Internal server error" });

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
// Public — validates email + password, returns signed JWT on success
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Validate email format (basic)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Find admin by email
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

    if (!admin) {
      // Use generic message to avoid user enumeration
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Compare password with hashed password in DB
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate token
    const token = generateToken(admin._id);

    // Return token and basic admin info (never return password)
    res.json({
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        name: admin.name || "Admin",
      },
      message: "Login successful",
    });
  } catch (err) {
    serverError(res, err);
  }
};

// ─── GET /api/auth/me ──────────────────────────────────────────────────────────
// Protected — returns the currently authenticated admin's profile
export const getMe = async (req, res) => {
  try {
    // req.user is set by the protect middleware
    const admin = await Admin.findById(req.user.id).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json({
      id: admin._id,
      email: admin.email,
      name: admin.name || "Admin",
    });
  } catch (err) {
    serverError(res, err);
  }
};

// ─── PUT /api/auth/change-password ────────────────────────────────────────────
// Protected — allows admin to update their own password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "currentPassword and newPassword are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters",
      });
    }

    const admin = await Admin.findById(req.user.id);

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
    await admin.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    serverError(res, err);
  }
};
