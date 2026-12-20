const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const transactionRoutes = require("./routes/transactionRoutes");

const app = express();
const allowedOrigins = ["http://127.0.0.1:5500", "http://localhost:5500"];

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);

app.get("/api/status", async (req, res) => {
  try {
    const db = require("./config/database");
    const result = await db.query("SELECT NOW()");
    res.json({ status: "online", database: "connected", time: result.rows[0].now });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Moovin rodando em http://localhost:${PORT}`);
});
