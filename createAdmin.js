// createAdmin.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Admin } from "./models/admin.model.js";

await mongoose.connect("mongodb://127.0.0.1:27017/SUKHAEDUCATION");

const hashedPassword = await bcrypt.hash("password123", 10);

await Admin.create({
  email: "admin@sukha.edu.com",
  password: hashedPassword,
});

console.log("Admin created");
process.exit();
