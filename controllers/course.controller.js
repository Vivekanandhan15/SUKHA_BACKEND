import { Course } from "../models/course.model.js";

const serverError = (res, err) =>
  res.status(500).json({ message: err.message || "Internal server error" });

// ─── GET ALL COURSES ───────────────────────────────────────────────────────────
// Public — returns all courses sorted by newest first
// Supports optional ?search= query parameter
export const getCourses = async (req, res) => {
  try {
    const { search, limit } = req.query;

    let query = {};

    // Optional full-text search across title and summary
    if (search) {
      query.$or = [
        { title:   { $regex: search, $options: "i" } },
        { summary: { $regex: search, $options: "i" } },
      ];
    }

    const courses = await Course.find(query)
      .sort({ createdAt: -1 })
      .limit(limit ? parseInt(limit) : 0);

    res.json(courses);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── GET SINGLE COURSE ─────────────────────────────────────────────────────────
// Public — fetch one course by its MongoDB _id
export const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(course);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── CREATE COURSE ─────────────────────────────────────────────────────────────
// Protected (admin only) — validates required fields then creates
export const createCourse = async (req, res) => {
  try {
    const { title, summary, details, imageUrl } = req.body;

    // Model-level required fields
    if (!title || !summary || !details) {
      return res.status(400).json({
        message: "title, summary, and details are required",
      });
    }

    const course = await Course.create({ title, summary, details, imageUrl });

    res.status(201).json(course);
  } catch (err) {
    // Handle Mongoose validation errors cleanly
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    serverError(res, err);
  }
};

// ─── UPDATE COURSE ─────────────────────────────────────────────────────────────
// Protected (admin only) — partially or fully updates a course
export const updateCourse = async (req, res) => {
  try {
    const { title, summary, details, imageUrl } = req.body;

    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { title, summary, details, imageUrl },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(updated);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    serverError(res, err);
  }
};

// ─── DELETE COURSE ─────────────────────────────────────────────────────────────
// Protected (admin only) — removes a course document by _id
export const deleteCourse = async (req, res) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({ message: "Course deleted successfully", id: req.params.id });
  } catch (err) {
    serverError(res, err);
  }
};
