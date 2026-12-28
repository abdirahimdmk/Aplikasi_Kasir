import { useState } from 'react';
import { ShoppingCart, Package, FileText, BarChart3, Menu, X } from 'lucide-react';
import Cashier from './components/Cashier';
import ProductManagement from './components/ProductManagement';
import Reports from './components/Reports';
import TransactionHistory from './components/TransactionHistory';

type Page = 'cashier' | 'products' | 'transactions' | 'reports';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('cashier');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'cashier' as Page, label: 'Kasir', icon: ShoppingCart },
    { id: 'products' as Page, label: 'Produk', icon: Package },
    { id: 'transactions' as Page, label: 'Riwayat Transaksi', icon: FileText },
    { id: 'reports' as Page, label: 'Laporan Keuangan', icon: BarChart3 },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'cashier':
        return <Cashier />;
      case 'products':
        return <ProductManagement />;
      case 'transactions':
        return <TransactionHistory />;
      case 'reports':
        return <Reports />;
      default:
        return <Cashier />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-blue-900 to-blue-800 text-white transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 border-b border-blue-700">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart className="w-6 h-6" />
            POS Kasir
          </h1>
          <p className="text-blue-300 text-sm mt-1">Sistem Point of Sale</p>
        </div>
        <nav className="p-4 space-y-2">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setCurrentPage(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                currentPage === item.id 
                  ? 'bg-white/20 text-white shadow-lg' 
                  : 'text-blue-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-semibold text-gray-800">
              {menuItems.find(m => m.id === currentPage)?.label}
            </h2>
          </div>
          <div className="text-sm text-gray-500">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;
