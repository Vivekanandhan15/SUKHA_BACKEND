import mongoose from "mongoose";

const storySchema = new mongoose.Schema(
  {
    title: {
      type: String,
    },

    quote: {
      type: String,
      required: true,
    },

    mediaUrl: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["image", "video"],
      default: "image",
    },

    date: {
      type: String, // keep simple (or Date later)
    },

    location: {
      type: String,
      enum: ["rural", "urban"],
    },

    buttonText: {
      type: String, // "Watch Story" / "Read Article"
    },

    link: {
      type: String,
    },
  },
  { timestamps: true },
);

export const Story = mongoose.model("Story", storySchema);
