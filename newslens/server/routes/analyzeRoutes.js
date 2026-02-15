import express from "express";
import { exec } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { Analysis } from "../models/Analysis.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import jwt from "jsonwebtoken";

router.post("/analyze", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ message: "URL is required" });
  }

  let userId = null;

  // ✅ Check token manually (optional auth)
  const authHeader = req.headers.authorization;

  if (authHeader) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    } catch (err) {
      console.log("Invalid token, continuing as free user");
    }
  }

  const rootPath = path.resolve(__dirname, "../../../");
  const scriptPath = path.join(rootPath, "newslens", "ai", "analyze.py");
  const pythonPath = path.join(rootPath, "venv", "Scripts", "python.exe");

  exec(`"${pythonPath}" "${scriptPath}" "${url}"`, async (error, stdout, stderr) => {

    if (error) {
      return res.status(500).json({ message: "AI execution failed" });
    }

    try {
      const result = JSON.parse(stdout);

      // ✅ Save only if logged in
      if (userId) {
        await Analysis.create({
          userId,
          title: result.title,
          key_points: result.key_points,
          bias_analysis: result.bias_analysis,
          createdAt: new Date()
        });
      }

      res.json(result);

    } catch (err) {
      res.status(500).json({ message: "Invalid AI response" });
    }
  });
});


router.get("/history", verifyToken, async (req, res) => {

  try {

    const history = await Analysis.find({ userId: req.userId })
      .sort({ createdAt: -1 });

    res.json(history);

  } catch (error) {
    res.status(500).json({ message: "Failed to fetch history" });
  }

});

router.delete("/history/:id", verifyToken, async (req, res) => {
  try {
    const analysis = await Analysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!analysis) {
      return res.status(404).json({ message: "Analysis not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
});



export default router;
