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

router.post("/analyze", verifyToken, async (req, res) => {

  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ message: "URL is required" });
  }

  const rootPath = path.resolve(__dirname, "../../../");
  const scriptPath = path.join(rootPath, "newslens", "ai", "analyze.py");
  const pythonPath = path.join(rootPath, "venv", "Scripts", "python.exe");

  console.log("Python Path:", pythonPath);
  console.log("Script Path:", scriptPath);

  exec(`"${pythonPath}" "${scriptPath}" "${url}"`, async (error, stdout, stderr) => {

    console.log("Python STDOUT:", stdout);
    console.log("Python STDERR:", stderr);

    if (error) {
      console.error("Execution error:", error);
      return res.status(500).json({ message: "AI execution failed" });
    }

    try {
      const result = JSON.parse(stdout);

      // ✅ SAVE TO DATABASE
      await Analysis.create({
        userId: req.userId,   // from verifyToken
        url,
        title: result.title,
        key_points: result.key_points,
        bias_analysis: result.bias_analysis,
      });

      // ✅ THEN SEND RESPONSE
      res.json(result);

    } catch (err) {
      console.error("JSON Parse error:", err);
      res.status(500).json({ message: "Invalid AI response", raw: stdout });
    }

  });

});


// ================= HISTORY ROUTE =================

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
