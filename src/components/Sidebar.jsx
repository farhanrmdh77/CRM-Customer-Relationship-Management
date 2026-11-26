import React from 'react';
import {
  LayoutDashboard,
  Users,
  Receipt,
  MessageSquareShare,
  BarChart3,
  LogOut,
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['owner', 'kasir'] },
  { id: 'customers', label: 'Pelanggan CRM', icon: Users, roles: ['owner', 'kasir'] },
  { id: 'pos', label: 'Kasir & Loyalitas', icon: Receipt, roles: ['owner', 'kasir'] },
  { id: 'broadcast', label: 'Broadcast WA', icon: MessageSquareShare, roles: ['owner'] },
  { id: 'analytics', label: 'Analitik & Laporan', icon: BarChart3, roles: ['owner'] },
];

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  const userRole = user?.role || 'kasir';
  const visibleNavItems = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <aside className="w-64 bg-white flex flex-col h-screen sticky top-0 shrink-0 select-none z-20">
      <div className="px-7 pt-8 pb-7 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-indigo-500/25">
          U
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-800 tracking-tight leading-none">
            UMKM Connect
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {user?.nama_toko || 'CleanShoes Studio'}
          </p>
        </div>
      </div>

      <nav className="flex-1 py-2 space-y-1" aria-label="Menu Utama">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full relative flex items-center gap-3.5 px-7 py-3.5 text-sm transition-all ${
                isActive
                  ? 'bg-indigo-50/90 text-indigo-600 font-semibold'
                  : 'text-slate-500 font-medium hover:text-slate-700 hover:bg-slate-50/60'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] ${
                  isActive ? 'text-indigo-600' : 'text-slate-400'
                }`}
              />
              <span>{item.label}</span>

              {isActive && (
                <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-indigo-600 rounded-l-full" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-7 border-t border-slate-100">
        <div className="mb-3">
          <p className="text-xs font-bold text-slate-800 truncate">{user?.name}</p>
          <p className="text-xs text-slate-500 capitalize">Akses: {userRole}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-3 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Akun</span>
        </button>
      </div>
    </aside>
  );
}
