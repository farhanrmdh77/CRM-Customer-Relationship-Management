import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import RightPanel from './components/RightPanel';
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import CustomersView from './components/CustomersView';
import PosTransactionView from './components/PosTransactionView';
import BroadcastView from './components/BroadcastView';
import AnalyticsView from './components/AnalyticsView';
import {
  initialCustomers,
  initialTransactions,
  initialBroadcasts,
} from './data/mockData';
import { LOYALTY_CONFIG } from './config/loyalty';
import { initialServices } from './config/services';
import {
  Search,
  ChevronDown,
  PanelRight,
  Receipt,
  UserPlus,
  MessageSquareShare,
} from 'lucide-react';

const STORAGE_KEYS = {
  USER: 'umkm_connect_user_live',
  CUSTOMERS: 'umkm_connect_customers_live',
  TRANSACTIONS: 'umkm_connect_transactions_live',
  BROADCASTS: 'umkm_connect_broadcasts_live',
  SERVICES: 'umkm_connect_services_live',
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed?.name === 'Raka Pratama' || parsed?.role === 'owner' || parsed?.email === 'owner@cleanshoes.com') {
          return { ...parsed, name: 'Chief Farhan', role: 'owner' };
        }
        if (parsed?.name === 'Nadia Putri' || parsed?.role === 'kasir' || parsed?.email === 'kasir1@cleanshoes.com') {
          return { ...parsed, name: 'Karyawan', role: 'kasir' };
        }
        return parsed;
      } catch {
        return null;
      }
    }
    // Default sesi awal login sebagai Chief Farhan (Owner)
    return {
      id: 1,
      name: 'Chief Farhan',
      email: 'owner@cleanshoes.com',
      role: 'owner',
      nama_toko: 'CleanShoes Studio',
    };
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return true;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const addMenuRef = useRef(null);

  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [broadcasts, setBroadcasts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BROADCASTS);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [services, setServices] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SERVICES);
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialServices;
    } catch {
      return initialServices;
    }
  });

  const [preSelectedCustomerId, setPreSelectedCustomerId] = useState(null);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BROADCASTS, JSON.stringify(broadcasts));
  }, [broadcasts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
  }, [services]);

  // Tutup dropdown "Tambah Baru" saat klik di luar
  useEffect(() => {
    if (!isAddMenuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target)) {
        setIsAddMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [isAddMenuOpen]);

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setActiveTab('dashboard');
    localStorage.removeItem(STORAGE_KEYS.USER);
  };

  const handleNavigate = (tab) => {
    if (currentUser?.role === 'kasir' && (tab === 'broadcast' || tab === 'analytics')) {
      return;
    }
    setActiveTab(tab);
  };

  const handleAddCustomer = ({ nama_pelanggan, no_whatsapp, tgl_lahir }) => {
    const nowIso = new Date().toISOString();
    const newCustomer = {
      id: Date.now(),
      nama_pelanggan,
      no_whatsapp,
      tgl_lahir,
      total_poin: LOYALTY_CONFIG.NEW_MEMBER_BONUS_POINTS,
      created_at: nowIso,
      last_visit: nowIso.slice(0, 10),
    };
    setCustomers([newCustomer, ...customers]);
  };

  const handleDeleteCustomer = (customerId) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
  };

  const handleClearDemoCustomers = () => {
    setCustomers([]);
  };

  const handleImportCustomers = (importedList) => {
    setCustomers((prev) => [...importedList, ...prev]);
  };

  const handleRestoreDemoCustomers = () => {
    setCustomers(initialCustomers);
  };

  const handleSelectCustomerForTransaction = (customerId) => {
    setPreSelectedCustomerId(customerId);
    setActiveTab('pos');
  };

  const handleCreateTransaction = (newTrx) => {
    const nowIso = new Date().toISOString();
    const transactionRecord = {
      id: Date.now(),
      ...newTrx,
      created_at: nowIso,
    };

    setTransactions([transactionRecord, ...transactions]);

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === newTrx.customer_id
          ? {
              ...c,
              total_poin: c.total_poin - newTrx.poin_digunakan + newTrx.poin_didapat,
              last_visit: nowIso.slice(0, 10),
            }
          : c
      )
    );
  };

  const handleSendBroadcast = (newBroadcast) => {
    const record = {
      id: Date.now(),
      ...newBroadcast,
      created_at: new Date().toISOString(),
    };
    setBroadcasts([record, ...broadcasts]);
  };

  if (!isAuthenticated || !currentUser) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex bg-[#F5F7FB] text-slate-800 font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        user={currentUser}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#F5F7FB]/90 backdrop-blur-md px-8 py-5 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <label htmlFor="global-search-input" className="sr-only">
              Pencarian Global
            </label>
            <input
              id="global-search-input"
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Filter transaksi, pelanggan, atau broadcast di halaman aktif..."
              className="w-full pl-4 pr-10 py-2.5 rounded-2xl bg-white text-xs text-slate-700 placeholder:text-slate-400 shadow-[0_8px_30px_rgb(0,0,0,0.03)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Dropdown Tambah Baru Sungguhan */}
            <div className="relative" ref={addMenuRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={isAddMenuOpen}
                onClick={() => setIsAddMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-indigo-500/20 transition"
              >
                <span>Tambah Baru</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {isAddMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      handleNavigate('pos');
                      setIsAddMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition"
                  >
                    <Receipt className="w-4 h-4 text-indigo-600" />
                    <span>Transaksi Kasir</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      handleNavigate('customers');
                      setIsAddMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition"
                  >
                    <UserPlus className="w-4 h-4 text-indigo-600" />
                    <span>Pelanggan Baru</span>
                  </button>
                  {currentUser.role === 'owner' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        handleNavigate('broadcast');
                        setIsAddMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2.5 transition"
                    >
                      <MessageSquareShare className="w-4 h-4 text-indigo-600" />
                      <span>Broadcast WA</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsRightDrawerOpen(true)}
              title="Buka Jadwal & Info Toko"
              className="flex items-center gap-2.5 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-slate-100 transition group"
            >
              <div className="w-7 h-7 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 font-bold text-xs">
                CS
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-800 leading-none">
                  {currentUser.nama_toko}
                </p>
                <p className="text-xs text-indigo-600 font-semibold mt-0.5 group-hover:underline">
                  Jadwal &amp; Info Toko
                </p>
              </div>
              <PanelRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition ml-0.5" />
            </button>
          </div>
        </header>

        <main className="px-8 pb-8 flex-1 max-w-6xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              user={currentUser}
              customers={customers}
              transactions={transactions}
              broadcasts={broadcasts}
              onNavigate={handleNavigate}
              searchQuery={globalSearch}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView
              customers={customers}
              onAddCustomer={handleAddCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onSelectCustomerForTransaction={handleSelectCustomerForTransaction}
              searchQuery={globalSearch}
            />
          )}

          {activeTab === 'pos' && (
            <PosTransactionView
              customers={customers}
              services={services}
              onCreateTransaction={handleCreateTransaction}
              preSelectedCustomerId={preSelectedCustomerId}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'broadcast' && currentUser.role === 'owner' && (
            <BroadcastView
              customers={customers}
              broadcasts={broadcasts}
              onSendBroadcast={handleSendBroadcast}
              searchQuery={globalSearch}
            />
          )}

          {activeTab === 'analytics' && currentUser.role === 'owner' && (
            <AnalyticsView
              customers={customers}
              transactions={transactions}
            />
          )}
        </main>
      </div>

      <RightPanel
        isOpen={isRightDrawerOpen}
        onClose={() => setIsRightDrawerOpen(false)}
        user={currentUser}
        customers={customers}
        broadcasts={broadcasts}
        onNavigate={handleNavigate}
        onSelectCustomerForTransaction={handleSelectCustomerForTransaction}
      />
    </div>
  );
}
