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

  return (
    <AppProvider>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
        {activeTab === 'inventory' && <Inventory />}
        {activeTab === 'pos' && <POS />}
        {activeTab === 'customers' && <Customers />}
        {activeTab === 'expenses' && <Expenses />}
        {activeTab === 'suppliers' && <Suppliers />}
        {activeTab === 'settings' && <Settings />}
      </Layout>
    </AppProvider>
  );
};

export default App;
