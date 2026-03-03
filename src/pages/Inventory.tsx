import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { Product, Category, Supplier } from '../types';
import { Plus, Search, Edit2, Trash2, Package, AlertTriangle, Filter, X, Upload, Image as ImageIcon, Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Fuse from 'fuse.js';

export const Inventory: React.FC = () => {
  const { t } = useApp();
  const { request, isOnline } = useApi();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [p, c, s] = await Promise.all([
        request('/api/products'),
        request('/api/products/categories'),
        request('/api/suppliers')
      ]);
      setProducts(p);
      setCategories(c);
      setSuppliers(s);
    } catch (err) {
      console.log("Offline or error fetching data");
    }
  };

  useEffect(() => {
    fetchData();
    window.addEventListener('sync_complete', fetchData);
    return () => window.removeEventListener('sync_complete', fetchData);
  }, []);

  const adjustStock = async (product: Product, amount: number) => {
    const newStock = Math.max(0, product.stock + amount);
    await request(`/api/products/${product.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...product, stock: newStock })
    });
    fetchData();
  };

  const fuse = new Fuse(products, {
    keys: ['name', 'sku'],
    threshold: 0.3,
  });

  const filtered = search 
    ? fuse.search(search).map(r => r.item as Product).filter(p => !selectedCategory || p.category_id === selectedCategory)
    : products.filter(p => !selectedCategory || p.category_id === selectedCategory);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    
    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

    const res = await request(url, {
      method,
      body: JSON.stringify({
        ...data,
        price: parseFloat(data.price as string),
        cost: parseFloat(data.cost as string),
        stock: parseInt(data.stock as string),
        category_id: data.category_id ? parseInt(data.category_id as string) : null,
        supplier_id: data.supplier_id ? parseInt(data.supplier_id as string) : null,
        low_stock_threshold: parseInt(data.low_stock_threshold as string)
      })
    });

    if (res.queued) {
      alert("Offline! Changes queued for sync.");
    }

    setIsModalOpen(false);
    setEditingProduct(null);
    fetchData();
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold dark:text-white">{t('inventory')}</h2>
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${isOnline ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
            {isOnline ? <Wifi size={10} /> : <WifiOff size={10} />}
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
        <button 
          onClick={() => { setEditingProduct(null); setPreviewImage(null); setIsModalOpen(true); }}
          className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white p-2 rounded-xl flex items-center gap-2 text-sm px-4"
        >
          <Plus size={18} /> {t('add')}
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder={t('search')} 
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select 
          className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl px-3 text-sm dark:text-white"
          value={selectedCategory || ''}
          onChange={(e) => setSelectedCategory(e.target.value ? parseInt(e.target.value) : null)}
        >
          <option value="">{t('category')}</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <AnimatePresence>
          {filtered.map((product, i) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 flex flex-col gap-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-700 rounded-2xl flex items-center justify-center text-slate-400 overflow-hidden border border-slate-100 dark:border-slate-600">
                    {product.image_url ? <img src={product.image_url} alt="" className="w-full h-full object-cover" /> : <Package size={32} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-lg">{product.name}</h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-500 dark:text-slate-400">
                        {product.category_name || 'No Category'}
                      </span>
                      <span className="text-xs font-black text-slate-900 dark:text-white">৳{product.price}/{product.unit}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                   <button onClick={() => { setEditingProduct(product); setPreviewImage(null); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-slate-700 rounded-lg"><Edit2 size={16} /></button>
                   <button onClick={async () => { if(confirm('Delete?')) { await request(`/api/products/${product.id}`, { method: 'DELETE' }); fetchData(); } }} className="p-2 text-rose-400 hover:text-rose-600 bg-rose-50 dark:bg-rose-900/20 rounded-lg"><Trash2 size={16} /></button>
                </div>
              </div>

              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <button 
                      onClick={() => adjustStock(product, -1)}
                      className="px-4 py-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-bold text-lg"
                    >
                      -
                    </button>
                    <span className="px-4 py-2 font-black dark:text-white border-x border-slate-100 dark:border-slate-700 min-w-[60px] text-center text-lg">
                      {product.stock}
                    </span>
                    <button 
                      onClick={() => adjustStock(product, 1)}
                      className="px-4 py-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors font-bold text-lg"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stock</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{product.unit}</span>
                  </div>
                </div>
                {product.stock <= product.low_stock_threshold && (
                  <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1 text-rose-500 font-black text-xs animate-pulse">
                      <AlertTriangle size={14} /> {t('lowStock')}
                    </div>
                    <span className="text-[10px] text-rose-400 font-bold">Threshold: {product.low_stock_threshold}</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 backdrop-blur-sm">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-[32px] p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold dark:text-white">{editingProduct ? t('edit') : t('add')} {t('inventory')}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full dark:text-white"><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input name="name" label={t('name')} defaultValue={editingProduct?.name} required />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t('category')}</label>
                    <select name="category_id" defaultValue={editingProduct?.category_id} className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl dark:text-white">
                      <option value="">None</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <Input name="sku" label={t('sku')} defaultValue={editingProduct?.sku} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input name="price" label={t('price')} type="number" defaultValue={editingProduct?.price} required />
                  <Input name="cost" label={t('cost')} type="number" defaultValue={editingProduct?.cost} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input name="stock" label={t('stock')} type="number" defaultValue={editingProduct?.stock} required />
                  <Input name="unit" label={t('unit')} defaultValue={editingProduct?.unit} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input name="low_stock_threshold" label={t('threshold')} type="number" defaultValue={editingProduct?.low_stock_threshold || 10} />
                  <Input name="expiry_date" label={t('expiry')} type="date" defaultValue={editingProduct?.expiry_date} />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Product Image</label>
                  <div className="flex gap-4 items-center">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700">
                      {editingProduct?.image_url || previewImage ? (
                        <img src={previewImage || editingProduct?.image_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={32} />
                      )}
                    </div>
                    <label className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-center gap-2 py-3 px-4 bg-slate-100 dark:bg-slate-800 rounded-2xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <Upload size={18} />
                        Upload Image
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setPreviewImage(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <input type="hidden" name="image_url" value={previewImage || editingProduct?.image_url || ''} />
                </div>

                <button className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-bold shadow-lg">{t('save')}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Input = ({ label, ...props }: any) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{label}</label>
    <input 
      {...props} 
      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-slate-200 transition-all text-slate-900 dark:text-white placeholder:text-slate-300"
    />
  </div>
);
