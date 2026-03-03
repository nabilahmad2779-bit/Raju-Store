import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/summary", (req, res) => {
  const { period } = req.query; // 'daily', 'weekly', 'monthly', 'yearly'
  
  let dateFilter = "date('now')";
  if (period === 'weekly') dateFilter = "date('now', '-7 days')";
  if (period === 'monthly') dateFilter = "date('now', '-30 days')";
  if (period === 'yearly') dateFilter = "date('now', '-1 year')";

  const revenue = db.prepare(`SELECT SUM(total_amount) as total FROM sales WHERE created_at >= ${dateFilter}`).get() as any;
  const credit = db.prepare(`SELECT SUM(total_amount) as total FROM sales WHERE status = 'credit' AND created_at >= ${dateFilter}`).get() as any;
  const expenses = db.prepare(`SELECT SUM(amount) as total FROM expenses WHERE date >= ${dateFilter}`).get() as any;
  
  const topProducts = db.prepare(`
    SELECT p.name, SUM(si.quantity) as total_sold
    FROM sale_items si
    JOIN products p ON si.product_id = p.id
    JOIN sales s ON si.sale_id = s.id
    WHERE s.created_at >= ${dateFilter}
    GROUP BY p.id
    ORDER BY total_sold DESC
    LIMIT 5
  `).all();

  const recentSales = db.prepare(`
    SELECT s.*, c.name as customer_name
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
    ORDER BY s.created_at DESC
    LIMIT 5
  `).all();

  res.json({
    revenue: revenue.total || 0,
    outstanding_credit: credit.total || 0,
    expenses: expenses.total || 0,
    profit: (revenue.total || 0) - (expenses.total || 0),
    topProducts,
    recentSales
  });
});

router.get("/inventory", (req, res) => {
  const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get() as any;
  const lowStock = db.prepare("SELECT COUNT(*) as count FROM products WHERE stock <= low_stock_threshold").get() as any;
  const stockValue = db.prepare("SELECT SUM(stock * cost) as total FROM products").get() as any;
  
  res.json({
    product_count: totalProducts.count || 0,
    low_stock_count: lowStock.count || 0,
    stock_value: stockValue.total || 0
  });
});

export default router;
