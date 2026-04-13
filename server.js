// server.js — Sukha Education API Entry Point
import express    from "express";
import mongoose   from "mongoose";
import dotenv     from "dotenv";
import cors       from "cors";

import blogRoutes    from "./routes/blog.routes.js";
import courseRoutes  from "./routes/course.routes.js";
import galleryRoutes from "./routes/gallery.routes.js";
import pageRoutes    from "./routes/page.routes.js";
import storyRoutes   from "./routes/story.routes.js";
import authRoutes    from "./routes/auth.routes.js";
import uploadRoutes  from "./routes/upload.routes.js";

dotenv.config();

const PORT      = process.env.PORT      || 4000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌  MONGO_URI is not defined in .env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("❌  JWT_SECRET is not defined in .env");
  process.exit(1);
}

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      const isLocal = !origin || origin.includes("localhost");
      const isDeployed = origin && (origin.endsWith('.vercel.app') || origin === process.env.FRONTEND_URL);
      if (isLocal || isDeployed) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

app.use("/api/blogs",    blogRoutes);
app.use("/api/courses",  courseRoutes);
app.use("/api/gallery",  galleryRoutes);
app.use("/api/pages",    pageRoutes);
app.use("/api/stories",  storyRoutes);
app.use("/api/auth",     authRoutes);
app.use("/api/upload",   uploadRoutes);

app.get("/", (_req, res) => {
  res.json({
    status:    "ok",
    message:   "Sukha Education API is running",
    version:   "1.0.0",
    timestamp: new Date().toISOString(),
    routes: [
      "GET  /api/blogs",
      "GET  /api/courses",
      "GET  /api/gallery",
      "GET  /api/stories",
      "GET  /api/pages/:slug",
      "POST /api/auth/login",
      "POST /api/upload",
    ],
  });
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({ message: "Internal server error" });
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    // Ensure Express listen is only called on local setups, not in Vercel Serverless
    if (process.env.NODE_ENV !== "production") {
      app.listen(PORT, () => {
        console.log(`Server running → http://localhost:${PORT}`);
      });
    }
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });

process.on("SIGINT", async () => {
  await mongoose.disconnect();
  console.log("MongoDB disconnected. Server closed.");
  process.exit(0);
});

export default app;
