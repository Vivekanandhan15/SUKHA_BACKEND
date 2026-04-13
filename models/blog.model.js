import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: String,
    summary: String,
    content: String,
    imageUrl: String,
  },
  { timestamps: true },
);

export const Blog = mongoose.model("Blog", blogSchema);
