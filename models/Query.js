
import mongoose from "mongoose";

const querySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  question: String,
  response: String
}, { timestamps: true });

export default mongoose.model("Query", querySchema);
