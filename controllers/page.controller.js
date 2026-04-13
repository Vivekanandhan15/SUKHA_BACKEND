import { Page } from "../models/page.model.js";

const serverError = (res, err) =>
  res.status(500).json({ message: err.message || "Internal server error" });

const VALID_SLUGS = ["home", "about", "teachers-faq"];

// ─── GET /api/pages/:slug ──────────────────────────────────────────────────────
// Public — fetch page content by its slug identifier
// Example: GET /api/pages/home  or  GET /api/pages/about
export const getPage = async (req, res) => {
  try {
    const { slug } = req.params;

    // Validate slug against known pages
    if (!VALID_SLUGS.includes(slug)) {
      return res.status(404).json({
        message: `Page not found. Valid slugs: ${VALID_SLUGS.join(", ")}`,
      });
    }

    const page = await Page.findOne({ slug });

    if (!page) {
      return res.status(404).json({
        message: `Page '${slug}' has no content yet. Seed it via PUT /api/pages/${slug}`,
      });
    }

    res.json(page);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── GET /api/pages ────────────────────────────────────────────────────────────
// Protected (admin) — list all seeded pages and their slugs
export const getAllPages = async (req, res) => {
  try {
    const pages = await Page.find({}, "slug updatedAt").sort({ updatedAt: -1 });
    res.json(pages);
  } catch (err) {
    serverError(res, err);
  }
};

// ─── PUT /api/pages/:slug ──────────────────────────────────────────────────────
// Protected (admin only) — upsert (create or update) page content by slug
// Body: { content: { ... } }  — content structure depends on the page type
export const updatePage = async (req, res) => {
  try {
    const { slug } = req.params;
    const { content } = req.body;

    // Validate slug
    if (!VALID_SLUGS.includes(slug)) {
      return res.status(400).json({
        message: `Invalid slug. Must be one of: ${VALID_SLUGS.join(", ")}`,
      });
    }

    // Validate body
    if (!content || typeof content !== "object") {
      return res.status(400).json({
        message: "Request body must include a 'content' object",
      });
    }

    // Upsert — create if not exists, update if exists
    const updated = await Page.findOneAndUpdate(
      { slug },
      { slug, content },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({
      message: `Page '${slug}' updated successfully`,
      page: updated,
    });
  } catch (err) {
    serverError(res, err);
  }
};

// ─── DELETE /api/pages/:slug ───────────────────────────────────────────────────
// Protected (admin only) — removes a page's content document
export const deletePage = async (req, res) => {
  try {
    const { slug } = req.params;

    const deleted = await Page.findOneAndDelete({ slug });

    if (!deleted) {
      return res.status(404).json({ message: `Page '${slug}' not found` });
    }

    res.json({ message: `Page '${slug}' deleted successfully` });
  } catch (err) {
    serverError(res, err);
  }
};
