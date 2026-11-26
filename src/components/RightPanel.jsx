import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  Calendar,
  Phone,
  Receipt,
  X,
} from 'lucide-react';
import { LOYALTY_CONFIG } from '../config/loyalty';
import { daysSince, isToday } from '../utils/format';
import { Button, Badge } from './ui';

export default function RightPanel({
  isOpen,
  onClose,
  user,
  customers = [],
  broadcasts = [],
  onNavigate,
  onSelectCustomerForTransaction,
}) {
  const panelRef = useRef(null);
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const [selectedDateIso, setSelectedDateIso] = useState(todayIso);

  const safeCustomers = Array.isArray(customers) ? customers : [];
  const safeBroadcasts = Array.isArray(broadcasts) ? broadcasts : [];

  // Tutup dengan tombol Escape & kunci fokus (focus trap) di dalam drawer saat terbuka
  useEffect(() => {
    if (!isOpen) return undefined;

    const panelEl = panelRef.current;
    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const focusables = panelEl ? Array.from(panelEl.querySelectorAll(focusableSelector)) : [];
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      panelEl?.focus();
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelEl) {
        const currentFocusables = Array.from(panelEl.querySelectorAll(focusableSelector));
        if (currentFocusables.length === 0) return;

        const firstEl = currentFocusables[0];
        const lastEl = currentFocusables[currentFocusables.length - 1];

        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const calendarDays = Array.from({ length: 5 }, (_, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() + (idx - 2));
    return {
      iso: d.toISOString().slice(0, 10),
      day: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      date: String(d.getDate()).padStart(2, '0'),
    };
  });

  const currentMonthLabel = now.toLocaleDateString('id-ID', {
    month: 'short',
    year: 'numeric',
  });

  const loyalCustomers = [...safeCustomers]
    .sort((a, b) => b.total_poin - a.total_poin)
    .slice(0, 5);

  const passiveCustomers = safeCustomers.filter(
    (c) => daysSince(c.last_visit) > LOYALTY_CONFIG.PASSIVE_DAYS_THRESHOLD
  );

  const broadcastedPassiveToday = safeBroadcasts.some(
    (b) =>
      b.target_pelanggan === 'Pasif 30 Hari' &&
      b.status === 'terkirim' &&
      isToday(b.created_at)
  );
  const hasPassiveNotification =
    user?.role === 'owner' && passiveCustomers.length > 0 && !broadcastedPassiveToday;

  const getInitials = (name) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Panel Jadwal dan Ringkasan Pelanggan"
        tabIndex={-1}
        className={`fixed top-0 right-0 h-screen w-80 sm:w-96 bg-white z-50 shadow-2xl transition-transform duration-300 transform flex flex-col p-6 overflow-y-auto select-none focus:outline-none ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 font-bold text-xs shadow-sm">
                CS
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 leading-tight">
                  {user?.nama_toko || 'CleanShoes Studio'}
                </p>
                <p className="text-xs text-slate-500 capitalize">
                  {user?.name} ({user?.role || 'kasir'})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {hasPassiveNotification && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('broadcast');
                    onClose();
                  }}
                  title={`${passiveCustomers.length} pelanggan pasif belum di-broadcast`}
                  className="w-8 h-8 rounded-full bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 flex items-center justify-center relative transition"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5" />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                title="Tutup Panel (Esc)"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 flex items-center justify-center transition ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-sm font-bold text-slate-800">Kalender Hari Ini</h3>
              <Badge tone="indigo">
                <Calendar className="w-3 h-3" /> {currentMonthLabel}
              </Badge>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {calendarDays.map((item) => {
                const isSelected = selectedDateIso === item.iso;
                return (
                  <button
                    key={item.iso}
                    type="button"
                    onClick={() => setSelectedDateIso(item.iso)}
                    className={`py-3 rounded-2xl flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                        : 'bg-slate-50/80 text-slate-600 hover:bg-indigo-50/50'
                    }`}
                  >
                    <span
                      className={`text-xs font-medium ${
                        isSelected ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {item.day}
                    </span>
                    <span className="text-sm font-bold mt-1">{item.date}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800">Pelanggan Loyal</h3>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onNavigate('customers');
                  onClose();
                }}
              >
                Lihat Semua
              </Button>
            </div>

            {loyalCustomers.length === 0 ? (
              <div className="bg-[#F8F9FD] rounded-2xl p-4 text-center text-xs text-slate-500">
                Belum ada data pelanggan.
              </div>
            ) : (
              <div className="bg-[#F8F9FD] rounded-2xl p-3 space-y-3">
                {loyalCustomers.map((cust, index) => (
                  <div
                    key={cust.id}
                    className="flex items-center justify-between gap-2 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-bold text-xs ${
                          index % 2 === 0
                            ? 'bg-indigo-100 text-indigo-600'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {getInitials(cust.nama_pelanggan)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {cust.nama_pelanggan}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          Saldo:{' '}
                          <span className="text-indigo-600 font-semibold">
                            {cust.total_poin} Poin
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCustomerForTransaction(cust.id);
                          onClose();
                        }}
                        title="Catat Transaksi"
                        className="w-7 h-7 rounded-full bg-indigo-100/80 hover:bg-indigo-600 text-indigo-600 hover:text-white flex items-center justify-center transition"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                      {user?.role === 'owner' && (
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate('broadcast');
                            onClose();
                          }}
                          title={`Broadcast ke ${cust.no_whatsapp}`}
                          className="w-7 h-7 rounded-full bg-indigo-100/80 hover:bg-indigo-600 text-indigo-600 hover:text-white flex items-center justify-center transition"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-5 mt-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">
              Siap Follow-Up WA ({passiveCustomers.length})
            </h3>
            {user?.role === 'owner' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onNavigate('broadcast');
                  onClose();
                }}
              >
                Broadcast
              </Button>
            )}
          </div>

          {passiveCustomers.length === 0 ? (
            <div className="bg-[#F8F9FD] rounded-2xl p-4 text-center text-xs text-slate-500">
              Tidak ada pelanggan pasif (&gt; {LOYALTY_CONFIG.PASSIVE_DAYS_THRESHOLD} hari).
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {passiveCustomers.slice(0, 4).map((cust) => {
                const inactiveDays = daysSince(cust.last_visit);
                return (
                  <div
                    key={cust.id}
                    className="bg-white rounded-2xl p-3 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 flex flex-col items-center"
                  >
                    <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs mb-1.5">
                      {getInitials(cust.nama_pelanggan)}
                    </div>
                    <p className="text-xs font-bold text-slate-800 truncate w-full">
                      {cust.nama_pelanggan}
                    </p>
                    <p className="text-xs text-slate-500 mb-2">
                      Pasif {inactiveDays} hari
                    </p>
                    {user?.role === 'owner' && (
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          onNavigate('broadcast');
                          onClose();
                        }}
                      >
                        Follow-Up
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
