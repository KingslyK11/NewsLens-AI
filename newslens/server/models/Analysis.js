import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  url: String,
  title: String,
  key_points: [String],
  bias_analysis: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Analysis = mongoose.model("Analysis", analysisSchema);
