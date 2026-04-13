import cloudinary from "../config/cloudinary.js";

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const result = await cloudinary.uploader.upload_stream(
      { folder: "sukha" },
      (error, result) => {
        if (error) {
          return res.status(500).json({ message: error.message });
        }

        res.json({ imageUrl: result.secure_url });
      },
    );

    result.end(req.file.buffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
