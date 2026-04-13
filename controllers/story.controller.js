import { Story } from "../models/story.model.js";

const serverError = (res, err) =>
  res.status(500).json({ message: err.message || "Internal server error" });

// ─── GET ALL STORIES ───────────────────────────────────────────────────────────
// Public — returns all teacher stories; supports optional filters
// Query params: ?location=rural|urban  ?type=image|video  ?limit=N
export const getStories = async (req, res) => {
  try {
    const { location, type, limit } = req.query;

    let query = {};

    // Filter by location if given
    if (location && ["rural", "urban"].includes(location)) {
      query.location = location;
    }

    // Filter by media type if given
    if (type && ["image", "video"].includes(type)) {
      query.type = type;
    }

    const stories = await Story.find(query)
      .sort({ createdAt: -1 })
      .limit(limit ? parseInt(limit) : 0);

    res.json(stories);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── GET SINGLE STORY ──────────────────────────────────────────────────────────
// Public — fetch one story by its MongoDB _id
export const getStory = async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    res.json(story);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── CREATE STORY ──────────────────────────────────────────────────────────────
// Protected (admin only) — creates a new teacher story entry
export const createStory = async (req, res) => {
  try {
    const { title, quote, mediaUrl, type, date, location, buttonText, link } =
      req.body;

    // Validate required fields
    if (!quote || !mediaUrl) {
      return res.status(400).json({
        message: "quote and mediaUrl are required",
      });
    }

    // Validate enum fields if provided
    if (type && !["image", "video"].includes(type)) {
      return res.status(400).json({ message: "type must be image or video" });
    }

    if (location && !["rural", "urban"].includes(location)) {
      return res.status(400).json({ message: "location must be rural or urban" });
    }

    const story = await Story.create({
      title, quote, mediaUrl, type, date, location, buttonText, link,
    });

    res.status(201).json(story);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    serverError(res, err);
  }
};

// ─── UPDATE STORY ──────────────────────────────────────────────────────────────
// Protected (admin only) — updates an existing story by _id
export const updateStory = async (req, res) => {
  try {
    const { title, quote, mediaUrl, type, date, location, buttonText, link } =
      req.body;

    const updated = await Story.findByIdAndUpdate(
      req.params.id,
      { title, quote, mediaUrl, type, date, location, buttonText, link },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Story not found" });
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

// ─── DELETE STORY ──────────────────────────────────────────────────────────────
// Protected (admin only) — removes a story document by _id
export const deleteStory = async (req, res) => {
  try {
    const deleted = await Story.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Story not found" });
    }

    res.json({ message: "Story deleted successfully", id: req.params.id });
  } catch (err) {
    serverError(res, err);
  }
};
