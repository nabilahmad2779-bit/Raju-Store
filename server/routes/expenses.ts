import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM expenses ORDER BY date DESC").all());
});

router.post("/", (req, res) => {
  const { category, amount, description, date } = req.body;
  const info = db.prepare("INSERT INTO expenses (category, amount, description, date) VALUES (?, ?, ?, ?)").run(category, amount, description, date);
  res.json({ id: info.lastInsertRowid });
});

export default router;
