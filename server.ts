import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import productRoutes from "./server/routes/products.js";
import saleRoutes from "./server/routes/sales.js";
import customerRoutes from "./server/routes/customers.js";
import statsRoutes from "./server/routes/stats.js";
import expenseRoutes from "./server/routes/expenses.js";
import supplierRoutes from "./server/routes/suppliers.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.use("/api/products", productRoutes);
  app.use("/api/sales", saleRoutes);
  app.use("/api/customers", customerRoutes);
  app.use("/api/stats", statsRoutes);
  app.use("/api/expenses", expenseRoutes);
  app.use("/api/suppliers", supplierRoutes);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
