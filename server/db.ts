import Database from "better-sqlite3";

const db = new Database("raju_store.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    supplier_id INTEGER,
    name TEXT NOT NULL,
    sku TEXT UNIQUE,
    price REAL DEFAULT 0,
    cost REAL DEFAULT 0,
    stock INTEGER DEFAULT 0,
    unit TEXT DEFAULT 'pcs',
    image_url TEXT,
    expiry_date TEXT,
    low_stock_threshold INTEGER DEFAULT 10,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE,
    credit_limit REAL DEFAULT 5000,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    total_amount REAL NOT NULL,
    discount REAL DEFAULT 0,
    tax REAL DEFAULT 0,
    payment_mode TEXT DEFAULT 'cash',
    status TEXT DEFAULT 'paid', -- 'paid' or 'credit'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER,
    product_id INTEGER,
    quantity INTEGER NOT NULL,
    price_at_sale REAL NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    date TEXT DEFAULT (date('now')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_id INTEGER,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'received'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  );

  CREATE TABLE IF NOT EXISTS stock_adjustments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    quantity INTEGER NOT NULL,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS held_sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cart_data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migration: Add low_stock_threshold if it doesn't exist
const tableInfo = db.prepare("PRAGMA table_info(products)").all() as any[];
const hasLowStockThreshold = tableInfo.some(col => col.name === 'low_stock_threshold');
if (!hasLowStockThreshold) {
  db.exec("ALTER TABLE products ADD COLUMN low_stock_threshold INTEGER DEFAULT 10");
}

// Migration: Add category_id and supplier_id if they don't exist (from early schema)
const hasCategoryId = tableInfo.some(col => col.name === 'category_id');
if (!hasCategoryId) {
  db.exec("ALTER TABLE products ADD COLUMN category_id INTEGER");
}
const hasSupplierId = tableInfo.some(col => col.name === 'supplier_id');
if (!hasSupplierId) {
  db.exec("ALTER TABLE products ADD COLUMN supplier_id INTEGER");
}

const saleItemsInfo = db.prepare("PRAGMA table_info(sale_items)").all() as any[];
const hasCustomName = saleItemsInfo.some(col => col.name === 'custom_name');
if (!hasCustomName) {
  db.exec("ALTER TABLE sale_items ADD COLUMN custom_name TEXT");
}

export default db;
