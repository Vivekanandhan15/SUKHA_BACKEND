import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["english", "d2d", "book_club", "btc"], // controlled values
    },
    label: {
      type: String,
    },
  },
  { timestamps: true },
);

export const Gallery = mongoose.model("Gallery", gallerySchema);
