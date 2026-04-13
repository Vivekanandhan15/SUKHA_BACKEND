// middleware/upload.middleware.js — Multer configuration for memory storage
import multer from "multer";

// We use memory storage because Cloudinary will handle the actual file upload directly from memory
const storage = multer.memoryStorage();

// File type validation (allow only images)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("File type not supported. Please upload an image."), false);
  }
};

// Configured multer instance
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
});
