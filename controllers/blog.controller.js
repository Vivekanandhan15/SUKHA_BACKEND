import { Blog } from "../models/blog.model.js";

// ─── Helper: Standard Error Response ──────────────────────────────────────────
const serverError = (res, err) =>
  res.status(500).json({ message: err.message || "Internal server error" });

// ─── GET ALL BLOGS ─────────────────────────────────────────────────────────────
// Public — returns all blogs sorted by newest first
export const getBlogs = async (req, res) => {
  try {
    const { limit, search } = req.query;

    let query = {};

    // Optional: search by title or summary
    if (search) {
      query.$or = [
        { title:   { $regex: search, $options: "i" } },
        { summary: { $regex: search, $options: "i" } },
      ];
    }

    const blogs = await Blog.find(query)
      .sort({ createdAt: -1 })                        // Newest first
      .limit(limit ? parseInt(limit) : 0);            // Optional limit

    res.json(blogs);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── GET SINGLE BLOG ───────────────────────────────────────────────────────────
// Public — fetch one blog by its MongoDB _id
export const getBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.json(blog);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── CREATE BLOG ───────────────────────────────────────────────────────────────
// Protected (admin only) — creates a new blog post
export const createBlog = async (req, res) => {
  try {
    const { title, summary, content, imageUrl } = req.body;

    // Validate required fields
    if (!title || !summary || !content) {
      return res.status(400).json({
        message: "title, summary, and content are required",
      });
    }

    const blog = await Blog.create({ title, summary, content, imageUrl });

    res.status(201).json(blog);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── UPDATE BLOG ───────────────────────────────────────────────────────────────
// Protected (admin only) — updates an existing blog by _id
export const updateBlog = async (req, res) => {
  try {
    const { title, summary, content, imageUrl } = req.body;

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      { title, summary, content, imageUrl },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.json(updated);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── DELETE BLOG ───────────────────────────────────────────────────────────────
// Protected (admin only) — deletes a blog by _id
export const deleteBlog = async (req, res) => {
  try {
    const deleted = await Blog.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.json({ message: "Blog deleted successfully", id: req.params.id });
  } catch (err) {
    serverError(res, err);
  }
};
