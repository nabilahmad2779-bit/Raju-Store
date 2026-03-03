import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { Product, Customer, CartItem } from '../types';
import { Search, ShoppingCart, ArrowRight, X, UserPlus, History, Save, RotateCcw, AlertTriangle, PlusCircle, Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Fuse from 'fuse.js';

export const POS: React.FC = () => {
  const { t } = useApp();
  const { request, isOnline } = useApi();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isCredit, setIsCredit] = useState(false);
  const [heldSales, setHeldSales] = useState<any[]>([]);
  const [overrideLimit, setOverrideLimit] = useState(false);
  const [showCustomItem, setShowCustomItem] = useState(false);
  const [customItem, setCustomItem] = useState({ name: '', price: '' });

  const fetchData = async () => {
    try {
      const [p, c, h] = await Promise.all([
        request('/api/products'),
        request('/api/customers'),
        request('/api/sales/held')
      ]);
      setProducts(p);
      setCustomers(c);
      setHeldSales(h);
    } catch (err) {
      console.log("Offline or error fetching data");
    }
  };

  useEffect(() => {
    fetchData();
    window.addEventListener('sync_complete', fetchData);
    return () => window.removeEventListener('sync_complete', fetchData);
  }, []);

  const fuse = new Fuse(products.filter(p => p.stock > 0), {
    keys: ['name', 'sku'],
    threshold: 0.3,
  });

  const filtered = search ? fuse.search(search).map(r => r.item as Product) : [];

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setSearch('');
  };

  const addCustomItemToCart = () => {
    if (!customItem.name || !customItem.price) return;
    const newItem: CartItem = {
      id: Math.floor(Math.random() * -1000000), // Negative ID for custom items
      name: `[Custom] ${customItem.name}`,
      price: parseFloat(customItem.price),
      quantity: 1,
      stock: 999,
      unit: 'pcs',
      sku: 'CUSTOM',
      cost: 0,
      low_stock_threshold: 0
    };
    setCart(prev => [...prev, newItem]);
    setCustomItem({ name: '', price: '' });
    setShowCustomItem(false);
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const exceedsLimit = isCredit && selectedCustomer && (total > (selectedCustomer.credit_limit || 5000));

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (isCredit && !selectedCustomer) return alert("Select customer for credit");
    
    if (exceedsLimit && !overrideLimit) {
      if (confirm(`Warning: This purchase of ৳${total} exceeds the customer's credit limit of ৳${selectedCustomer?.credit_limit}. Do you want to override this limit?`)) {
        setOverrideLimit(true);
      } else {
        return;
      }
    }

    const saleData = {
      customer_id: selectedCustomer?.id,
      items: cart.map(item => ({ product_id: item.id > 0 ? item.id : null, custom_name: item.id < 0 ? item.name : null, quantity: item.quantity, price: item.price })),
      total_amount: total,
      status: isCredit ? 'credit' : 'paid'
    };

    const res = await request('/api/sales', { method: 'POST', body: JSON.stringify(saleData) });

    if (res.queued) {
      alert("Offline! Sale queued for sync.");
    } else {
      // WhatsApp Receipt
      if (selectedCustomer) {
        const itemsText = cart.map(i => `• ${i.name} x${i.quantity} = ৳${i.price * i.quantity}`).join('%0A');
        const currentTotal = total;
        
        // Fetch total credit for this customer
        const customerSales = await request(`/api/customers/${selectedCustomer.id}/history`);
        const totalCredit = customerSales
          .filter((s: any) => s.status === 'credit')
          .reduce((sum: number, s: any) => sum + s.total_amount, 0);

        const message = `*Raju Store - Digital Receipt*%0A---------------------------%0A*Customer:* ${selectedCustomer.name}%0A*Date:* ${new Date().toLocaleDateString()}%0A---------------------------%0A${itemsText}%0A---------------------------%0A*Current Purchase:* ৳${currentTotal}%0A*Total Outstanding Credit:* ৳${totalCredit}%0A*Payment Status:* ${isCredit ? '❌ Credit (Pay Later)' : '✅ Paid'}%0A---------------------------%0A_Thank you for shopping at Raju Store!_`;
        window.open(`https://wa.me/${selectedCustomer.phone}?text=${message}`, '_blank');
      }
      alert("Sale Completed!");
    }

    setCart([]);
    setSelectedCustomer(null);
    setIsCredit(false);
    setOverrideLimit(false);
    fetchData();
  };

  const holdSale = async () => {
    if (cart.length === 0) return;
    await request('/api/sales/held', { method: 'POST', body: JSON.stringify({ cart }) });
    setCart([]);
    fetchData();
  };

  const resumeSale = (held: any) => {
    setCart(JSON.parse(held.cart_data));
    request(`/api/sales/held/${held.id}`, { method: 'DELETE' });
    fetchData();
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] lg:h-[calc(100vh-32px)] overflow-hidden">
      {/* Product Selection Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 border-r border-slate-100 dark:border-slate-800">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold dark:text-white">{t('pos')}</h2>
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${isOnline ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
              {isOnline ? <Wifi size={10} /> : <WifiOff size={10} />}
              {isOnline ? 'Online' : 'Offline'}
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowCustomItem(!showCustomItem)} 
              className={`p-2 rounded-xl transition-colors ${showCustomItem ? 'bg-slate-900 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}
              title="Custom Item"
            >
              <PlusCircle size={20} />
            </button>
            <button onClick={holdSale} className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-xl" title={t('hold')}>
              <Save size={20} />
            </button>
            {heldSales.length > 0 && (
              <button 
                onClick={() => resumeSale(heldSales[0])} 
                className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl animate-pulse" 
                title={t('resume')}
              >
                <RotateCcw size={20} />
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showCustomItem && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-3">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Add Custom Product</p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Product Name"
                    className="flex-1 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-sm dark:text-white"
                    value={customItem.name}
                    onChange={(e) => setCustomItem({ ...customItem, name: e.target.value })}
                  />
                  <input 
                    type="number" 
                    placeholder="Price"
                    className="w-24 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-sm dark:text-white"
                    value={customItem.price}
                    onChange={(e) => setCustomItem({ ...customItem, price: e.target.value })}
                  />
                  <button 
                    onClick={addCustomItemToCart}
                    className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 rounded-xl text-sm font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder={t('search')} 
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {search && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-lg p-2 space-y-1 max-h-64 overflow-y-auto">
            {filtered.map((p) => (
              <button 
                key={p.id} 
                onClick={() => addToCart(p)}
                className="w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl flex justify-between items-center dark:text-white"
              >
                <span>{p.name} <span className="text-[10px] text-slate-400">({p.stock} {p.unit})</span></span>
                <span className="font-bold">৳{p.price}</span>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {products.filter(p => p.stock > 0).slice(0, 12).map((p) => (
            <motion.button
              key={p.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => addToCart(p)}
              className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 text-left space-y-2 hover:border-slate-900 dark:hover:border-white transition-colors"
            >
              <div className="w-full aspect-square bg-slate-50 dark:bg-slate-700 rounded-xl flex items-center justify-center text-slate-300 overflow-hidden">
                {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover" /> : <ShoppingCart size={24} />}
              </div>
              <h4 className="font-bold text-xs dark:text-white truncate">{p.name}</h4>
              <p className="text-sm font-black dark:text-white">৳{p.price}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Cart Area */}
      <div className="w-full lg:w-96 bg-white dark:bg-slate-900 flex flex-col shadow-2xl z-10">
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="text-slate-400" size={20} />
            <h3 className="font-bold dark:text-white">Current Cart</h3>
            <span className="ml-auto bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-[10px] font-bold dark:text-white">{cart.length} items</span>
          </div>

          <div className="space-y-3">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700 flex justify-between items-center"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">{item.name}</h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">৳{item.price} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-xs dark:text-white">৳{item.price * item.quantity}</span>
                    <button onClick={() => setCart(cart.filter(i => i.id !== item.id))} className="text-rose-400 p-1 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg"><X size={14} /></button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {cart.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <ShoppingCart size={48} className="mx-auto mb-2 opacity-10" />
                <p className="text-xs">Cart is empty</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 dark:border-slate-800 space-y-4 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="space-y-3">
            <select 
              className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-sm dark:text-white focus:outline-none"
              value={selectedCustomer?.id || ''}
              onChange={(e) => setSelectedCustomer(customers.find(c => c.id === parseInt(e.target.value)) || null)}
            >
              <option value="">{t('customers')}</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
            </select>
            
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button onClick={() => setIsCredit(false)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${!isCredit ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}>{t('paid')}</button>
              <button onClick={() => setIsCredit(true)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${isCredit ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-500'}`}>{t('credit')}</button>
            </div>
          </div>
          
          {exceedsLimit && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-rose-100 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center gap-2 text-rose-600 dark:text-rose-400 text-[10px] font-bold"
            >
              <AlertTriangle size={14} />
              <span>Credit limit exceeded! (Limit: ৳{selectedCustomer?.credit_limit})</span>
            </motion.div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">{t('total')}</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white">৳{total.toLocaleString()}</span>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${cart.length === 0 ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-slate-900 dark:bg-white dark:text-slate-900 text-white active:scale-95 shadow-lg shadow-slate-200 dark:shadow-none'}`}
          >
            {t('checkout')} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
