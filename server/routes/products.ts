import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", (req, res) => {
  const products = db.prepare(`
    SELECT p.*, c.name as category_name, s.name as supplier_name 
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    LEFT JOIN suppliers s ON p.supplier_id = s.id 
    ORDER BY p.name ASC
  `).all();
  res.json(products);
});

router.post("/", (req, res) => {
  const { name, category_id, supplier_id, sku, price, cost, stock, unit, image_url, expiry_date, low_stock_threshold } = req.body;
  try {
    const info = db.prepare(`
      INSERT INTO products (name, category_id, supplier_id, sku, price, cost, stock, unit, image_url, expiry_date, low_stock_threshold)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, category_id, supplier_id, sku, price, cost, stock, unit, image_url, expiry_date, low_stock_threshold);
    res.json({ id: info.lastInsertRowid });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id", (req, res) => {
  const { name, category_id, supplier_id, sku, price, cost, stock, unit, image_url, expiry_date, low_stock_threshold } = req.body;
  const { id } = req.params;
  try {
    db.prepare(`
      UPDATE products 
      SET name = ?, category_id = ?, supplier_id = ?, sku = ?, price = ?, cost = ?, stock = ?, unit = ?, image_url = ?, expiry_date = ?, low_stock_threshold = ?
      WHERE id = ?
    `).run(name, category_id, supplier_id, sku, price, cost, stock, unit, image_url, expiry_date, low_stock_threshold, id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Categories
router.get("/categories", (req, res) => {
  res.json(db.prepare("SELECT * FROM categories").all());
});

router.post("/categories", (req, res) => {
  const info = db.prepare("INSERT INTO categories (name) VALUES (?)").run(req.body.name);
  res.json({ id: info.lastInsertRowid });
});

export default router;
