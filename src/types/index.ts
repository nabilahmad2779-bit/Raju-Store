export interface Product {
  id: number;
  name: string;
  category_id?: number;
  category_name?: string;
  supplier_id?: number;
  supplier_name?: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  unit: string;
  image_url?: string;
  expiry_date?: string;
  low_stock_threshold: number;
}

export interface Category {
  id: number;
  name: string;
}

export interface Supplier {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  credit_limit: number;
}

export interface Sale {
  id: number;
  customer_id?: number;
  customer_name?: string;
  customer_phone?: string;
  total_amount: number;
  discount: number;
  tax: number;
  payment_mode: string;
  status: 'paid' | 'credit';
  created_at: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Expense {
  id: number;
  category: string;
  amount: number;
  description: string;
  date: string;
}
