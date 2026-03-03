import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { POS } from './pages/POS';
import { Customers } from './pages/Customers';
import { Expenses } from './pages/Expenses';
import { Suppliers } from './pages/Suppliers';
import { Settings } from './pages/Settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('isAuthenticated') === 'true'
  );
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    const validUsername = 'Nabil Ahmad';
    const validPassword = 'ahmadnabil18120';

    if (username === validUsername && password === validPassword) {
      setIsAuthenticated(true);
      localStorage.setItem('isAuthenticated', 'true');
      setError('');
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <AppProvider>
      {!isAuthenticated ? (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8 space-y-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Raju Store Login
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Sign in to access your inventory & POS dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Username
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900/80"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-slate-900/80"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-rose-500 bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/40 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full mt-2 bg-slate-900 text-white text-sm font-bold py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all hover:bg-slate-800"
              >
                Log In
              </button>

              <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-2">
                Username: <span className="font-semibold">Nabil Ahmad</span> · Password:{' '}
                <span className="font-semibold">ahmadnabil18120</span>
              </p>
            </form>
          </div>
        </div>
      ) : (
        <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'inventory' && <Inventory />}
          {activeTab === 'pos' && <POS />}
          {activeTab === 'customers' && <Customers />}
          {activeTab === 'expenses' && <Expenses />}
          {activeTab === 'suppliers' && <Suppliers />}
          {activeTab === 'settings' && <Settings />}
        </Layout>
      )}
    </AppProvider>
  );
};

export default App;
