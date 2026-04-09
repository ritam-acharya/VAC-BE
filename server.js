
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);

app.get("/health", (req, res) => res.json({ message: "Server is Running" }));

const port  = process.env.PORT || 8000;
app.listen(port || 5000, async () => {
  await connectDB();
  console.log("Server is running on port : ", port);
});
