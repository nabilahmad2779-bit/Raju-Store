import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", (req, res) => {
  const sales = db.prepare(`
    SELECT s.*, c.name as customer_name, c.phone as customer_phone 
    FROM sales s 
    LEFT JOIN customers c ON s.customer_id = c.id 
    ORDER BY s.created_at DESC
  `).all();
  res.json(sales);
});

router.post("/", (req, res) => {
  const { customer_id, items, total_amount, discount, tax, payment_mode, status } = req.body;
  
  const transaction = db.transaction(() => {
    const saleInfo = db.prepare(`
      INSERT INTO sales (customer_id, total_amount, discount, tax, payment_mode, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(customer_id, total_amount, discount, tax, payment_mode, status);
    
    const saleId = saleInfo.lastInsertRowid;

    for (const item of items) {
      db.prepare(`
        INSERT INTO sale_items (sale_id, product_id, custom_name, quantity, price_at_sale)
        VALUES (?, ?, ?, ?, ?)
      `).run(saleId, item.product_id, item.custom_name, item.quantity, item.price);

      // Update Stock only if product_id exists
      if (item.product_id) {
        db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(item.quantity, item.product_id);
      }
    }

    return saleId;
  });

  try {
    const saleId = transaction();
    res.json({ id: saleId });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Held Sales
router.get("/held", (req, res) => {
  res.json(db.prepare("SELECT * FROM held_sales").all());
});

router.post("/held", (req, res) => {
  const info = db.prepare("INSERT INTO held_sales (cart_data) VALUES (?)").run(JSON.stringify(req.body.cart));
  res.json({ id: info.lastInsertRowid });
});

router.delete("/held/:id", (req, res) => {
  db.prepare("DELETE FROM held_sales WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

export default router;
