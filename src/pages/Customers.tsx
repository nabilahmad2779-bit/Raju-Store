import React, { useEffect, useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useApi } from '../hooks/useApi';
import { Customer, Sale } from '../types';
import { Plus, MessageCircle, History, X, User, Phone, CreditCard, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Fuse from 'fuse.js';

export const Customers: React.FC = () => {
  const { t } = useApp();
  const { request } = useApi();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerHistory, setCustomerHistory] = useState<Sale[]>([]);

  const fetchData = async () => {
    const [c, s] = await Promise.all([
      request('/api/customers'),
      request('/api/sales')
    ]);
    setCustomers(c);
    setSales(s);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const customerBalances = useMemo(() => {
    return customers.map(c => {
      const balance = sales
        .filter(s => s.customer_id === c.id && s.status === 'credit')
        .reduce((sum, s) => sum + s.total_amount, 0);
      return { ...c, balance };
    });
  }, [customers, sales]);

  const fuse = new Fuse(customerBalances, {
    keys: ['name', 'phone'],
    threshold: 0.3,
  });

  const filtered = search ? fuse.search(search).map(r => r.item) : customerBalances;

  const viewHistory = async (customer: Customer) => {
    const history = await request(`/api/customers/${customer.id}/history`);
    setCustomerHistory(history);
    setSelectedCustomer(customer);
  };

  const sendReminder = (customer: any) => {
    const message = `Reminder from Raju Store: Hello ${customer.name}, you have an outstanding balance of ৳${customer.balance}. Please clear it at your earliest convenience. Thank you!`;
    window.open(`https://wa.me/${customer.phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold dark:text-white">{t('customers')}</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white p-2 rounded-xl flex items-center gap-2 text-sm px-4">
          <Plus size={18} /> {t('add')}
        </button>
      </div>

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

      <div className="space-y-3">
        <AnimatePresence>
          {filtered.map((c: any, i: number) => (
            <motion.div 
              key={c.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center shadow-sm"
            >
              <div className="flex-1" onClick={() => viewHistory(c)}>
                <h4 className="font-bold text-slate-900 dark:text-white">{c.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{c.phone}</p>
              </div>
              <div className="text-right flex items-center gap-4">
                <div>
                  <p className={`text-sm font-bold ${c.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    ৳{c.balance.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{t('outstanding')}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => viewHistory(c)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white"><History size={18} /></button>
                  {c.balance > 0 && (
                    <button onClick={() => sendReminder(c)} className="bg-emerald-500 text-white p-2 rounded-xl shadow-lg shadow-emerald-100 active:scale-90 transition-transform">
                      <MessageCircle size={20} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 backdrop-blur-sm">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-[32px] p-8 space-y-6 shadow-2xl">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold dark:text-white">{t('add')} {t('customers')}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full dark:text-white"><X size={20} /></button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const data = Object.fromEntries(formData.entries());
                await request('/api/customers', { method: 'POST', body: JSON.stringify({ ...data, credit_limit: parseFloat(data.credit_limit as string) }) });
                setIsModalOpen(false);
                fetchData();
              }} className="space-y-4">
                <Input name="name" label={t('name')} required />
                <Input name="phone" label={t('phone')} placeholder="919876543210" required />
                <Input name="credit_limit" label={t('limit')} type="number" defaultValue="5000" />
                <button className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-bold shadow-lg">{t('save')}</button>
              </form>
            </motion.div>
          </div>
        )}

        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 backdrop-blur-sm">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-[32px] p-8 space-y-6 shadow-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold dark:text-white">{selectedCustomer.name} - {t('history')}</h3>
                <button onClick={() => setSelectedCustomer(null)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full dark:text-white"><X size={20} /></button>
              </div>
              <div className="space-y-3">
                {customerHistory.map(sale => (
                  <div key={sale.id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(sale.created_at).toLocaleDateString()}</p>
                      <p className="font-bold dark:text-white">৳{sale.total_amount}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${sale.status === 'credit' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {sale.status}
                    </span>
                  </div>
                ))}
              </div>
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
    <input {...props} className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-slate-200 transition-all text-slate-900 dark:text-white placeholder:text-slate-300" />
  </div>
);
