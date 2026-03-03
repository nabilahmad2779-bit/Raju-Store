import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", (req, res) => {
  const customers = db.prepare("SELECT * FROM customers ORDER BY name ASC").all();
  res.json(customers);
});

router.post("/", (req, res) => {
  const { name, phone, credit_limit } = req.body;
  try {
    const info = db.prepare("INSERT INTO customers (name, phone, credit_limit) VALUES (?, ?, ?)").run(name, phone, credit_limit);
    res.json({ id: info.lastInsertRowid });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/:id/history", (req, res) => {
  const history = db.prepare(`
    SELECT s.*, c.name as customer_name 
    FROM sales s 
    JOIN customers c ON s.customer_id = c.id 
    WHERE s.customer_id = ? 
    ORDER BY s.created_at DESC
  `).all(req.params.id);
  res.json(history);
});

export default router;
