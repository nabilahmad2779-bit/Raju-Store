import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM suppliers ORDER BY name ASC").all());
});

router.post("/", (req, res) => {
  const { name, phone, email, address } = req.body;
  const info = db.prepare("INSERT INTO suppliers (name, phone, email, address) VALUES (?, ?, ?, ?)").run(name, phone, email, address);
  res.json({ id: info.lastInsertRowid });
});

export default router;
