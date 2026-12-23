
import authRoutes from "./routes/auth.js";
import itemRoutes from "./routes/items.js";
import shoplyRoutes from "./routes/shoply.js";
import insightRoutes from "./routes/insights.js";
import supportRoutes from "./routes/support.js";

import express from "express";
import cors from "cors";
import pool from "./db.js";

const app = express();

const origins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",")
  : true;

app.use(cors({ origin: origins }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/shoply", shoplyRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/support", supportRoutes);

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS time");

    res.json({
      status: "ok",
      dbTime: result.rows[0].time,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      status: "error",
      message: err.message,
    });
  }
});

export default app;
