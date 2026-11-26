import React, { useState } from 'react';
import {
  Users,
  ShoppingBag,
  Wallet,
  Award,
  MessageSquareShare,
  Inbox,
} from 'lucide-react';
import {
  formatRupiah,
  formatTanggal,
  isToday,
  daysSince,
  getGreetingByHour,
} from '../utils/format';
import { LOYALTY_CONFIG } from '../config/loyalty';
import { Card, Button } from './ui';

export default function DashboardView({
  user,
  customers = [],
  transactions = [],
  broadcasts = [],
  onNavigate,
  searchQuery = '',
}) {
  const [selectedRowId, setSelectedRowId] = useState(transactions[0]?.id);

  const safeCustomers = Array.isArray(customers) ? customers : [];
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const safeBroadcasts = Array.isArray(broadcasts) ? broadcasts : [];

  const totalPelanggan = safeCustomers.length;
  const transaksiHariIni = safeTransactions.filter((t) => isToday(t.created_at));
  const omzetHariIni = transaksiHariIni.reduce((acc, item) => acc + (Number(item.total_harga) || 0), 0);
  const totalPoinBeredar = safeCustomers.reduce((acc, c) => acc + (Number(c.total_poin) || 0), 0);
  const pelangganPasifCount = safeCustomers.filter(
    (c) => daysSince(c.last_visit) > LOYALTY_CONFIG.PASSIVE_DAYS_THRESHOLD
  ).length;

  const greeting = getGreetingByHour();
  const displayName = user?.name || user?.nama_toko || 'Pengguna';
  const isOwner = user?.role === 'owner';

  const filteredTransactions = safeTransactions.filter(
    (t) =>
      (t.nama_pelanggan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.detail_layanan || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const quickStats = [
    {
      id: 'customers',
      title: 'Pelanggan Aktif',
      sub: `${totalPelanggan} Member`,
      icon: Users,
      color: 'bg-indigo-600 shadow-indigo-500/30',
      tab: 'customers',
    },
    {
      id: 'pos',
      title: 'Transaksi Hari Ini',
      sub: `${transaksiHariIni.length} Layanan`,
      icon: ShoppingBag,
      color: 'bg-orange-500 shadow-orange-500/30',
      tab: 'pos',
    },
    {
      id: 'omzet',
      title: 'Omzet Harian',
      sub: formatRupiah(omzetHariIni),
      icon: Wallet,
      color: 'bg-rose-500 shadow-rose-500/30',
      tab: isOwner ? 'analytics' : 'pos',
    },
    {
      id: 'points',
      title: 'Poin Loyalitas',
      sub: `${totalPoinBeredar} Poin`,
      icon: Award,
      color: 'bg-teal-400 shadow-teal-400/30',
      tab: 'customers',
    },
    {
      id: 'broadcast',
      title: 'Broadcast WA',
      sub: `${broadcasts.length} Kampanye`,
      icon: MessageSquareShare,
      color: 'bg-purple-600 shadow-purple-500/30',
      tab: isOwner ? 'broadcast' : 'customers',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Hero Banner: Sapaan dinamis + ilustrasi sesuai gambar referensi */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-600 rounded-3xl p-7 text-white relative overflow-hidden shadow-[0_12px_30px_rgb(79,70,229,0.2)] flex items-center justify-between">
        {/* Decorative abstract shapes */}
        <div className="absolute right-36 -bottom-10 w-44 h-44 bg-indigo-400/25 rounded-full blur-xl pointer-events-none" />
        <div className="absolute right-8 -top-8 w-36 h-36 bg-indigo-300/20 rounded-full blur-lg pointer-events-none" />

        <div className="max-w-md relative z-10 space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">
            {greeting}, {displayName}!
          </h2>
          <p className="text-xs text-indigo-100 leading-relaxed">
            {totalPelanggan === 0 ? (
              <>
                Selamat datang di CleanShoes Studio. Database toko siap diisi! Silakan input data pelanggan asli atau mulai catat pesanan.
              </>
            ) : (
              <>
                Hari ini Anda memiliki <strong>{transaksiHariIni.length} transaksi layanan baru</strong> dan{' '}
                <strong>{totalPelanggan} pelanggan aktif</strong> di ekosistem loyalitas. Mari catat pesanan dan kirim nota WA otomatis!
              </>
            )}
          </p>
        </div>

        {/* Ilustrasi Karakter Asisten di sebelah kanan Banner */}
        <div className="hidden sm:flex items-center justify-center relative z-10 pr-6">
          <svg
            className="w-36 h-28"
            viewBox="0 0 200 150"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Daun dekoratif */}
            <path
              d="M145 120C165 95 185 85 190 55C165 60 145 75 135 110Z"
              fill="#818CF8"
              fillOpacity="0.45"
            />
            <path
              d="M55 125C35 100 25 85 25 60C45 68 60 85 65 115Z"
              fill="#A5B4FC"
              fillOpacity="0.35"
            />
            {/* Karakter Asisten */}
            <circle cx="105" cy="42" r="18" fill="#FDE68A" />
            <path
              d="M90 36C90 25 120 25 120 36C120 30 90 30 90 36Z"
              fill="#1E293B"
            />
            <rect x="75" y="65" width="60" height="65" rx="18" fill="#FFFFFF" />
            {/* Laptop / Tablet Kasir */}
            <rect
              x="85"
              y="85"
              width="42"
              height="28"
              rx="6"
              fill="#CBD5E1"
            />
            <circle cx="106" cy="99" r="4" fill="#4F46E5" />
          </svg>
        </div>
      </div>

      {/* 2. Quick Stats (5 Squircle Cards) seperti gambar referensi semula */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-base font-bold text-slate-800">
            Ringkasan &amp; Akses Cepat
          </h3>
          {isOwner && (
            <Button size="sm" onClick={() => onNavigate('analytics')}>
              Lihat Laporan
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3.5">
          {quickStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <button
                key={stat.id}
                type="button"
                onClick={() => onNavigate(stat.tab)}
                className="bg-white rounded-2xl p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-0.5 transition-all flex flex-col items-center text-center group focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <div
                  className={`w-11 h-11 rounded-2xl ${stat.color} text-white flex items-center justify-center mb-3 shadow-md group-hover:scale-105 transition`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-800 line-clamp-1">
                  {stat.title}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  ({stat.sub})
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-base font-bold text-slate-800">Riwayat Transaksi &amp; Loyalitas</h3>
          <Button size="sm" onClick={() => onNavigate('pos')}>
            Transaksi Baru
          </Button>
        </div>

        <Card className="p-4">
          <div className="grid grid-cols-12 items-center px-4 py-2.5 text-xs font-semibold text-slate-500">
            <div className="col-span-4">Pelanggan &amp; Waktu</div>
            <div className="col-span-5">Layanan &amp; Nominal</div>
            <div className="col-span-3">Status Nota &amp; Poin</div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#F8F9FD] text-center space-y-2 mt-1">
              <Inbox className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-600">
                Tidak ada transaksi yang ditemukan
              </p>
              <p className="text-xs text-slate-400">
                Ubah kata kunci pencarian atau catat transaksi baru di menu Kasir.
              </p>
            </div>
          ) : (
            <div className="space-y-1 mt-1">
              {filteredTransactions.map((trx) => {
                const isSelected = selectedRowId === trx.id;
                const waOk = trx.wa_status !== 'gagal';

                return (
                  <div
                    key={trx.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedRowId(trx.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRowId(trx.id);
                      }
                    }}
                    className={`grid grid-cols-12 items-center px-4 py-3.5 rounded-xl text-xs cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 font-medium'
                        : 'text-slate-700 hover:bg-slate-50/90'
                    }`}
                  >
                    <div className="col-span-4 pr-2">
                      <p
                        className={`font-bold truncate ${
                          isSelected ? 'text-white' : 'text-slate-800'
                        }`}
                      >
                        {trx.nama_pelanggan}
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${
                          isSelected ? 'text-indigo-200' : 'text-slate-500'
                        }`}
                      >
                        {formatTanggal(trx.created_at)}
                      </p>
                    </div>

                    <div className="col-span-5 pr-2">
                      <p
                        className={`truncate font-medium ${
                          isSelected ? 'text-white' : 'text-slate-700'
                        }`}
                      >
                        {trx.detail_layanan}
                      </p>
                      <p
                        className={`text-xs font-bold mt-0.5 ${
                          isSelected ? 'text-indigo-100' : 'text-indigo-600'
                        }`}
                      >
                        {formatRupiah(trx.total_harga)}
                      </p>
                    </div>

                    <div className="col-span-3 flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isSelected
                            ? 'bg-emerald-300'
                            : waOk
                            ? 'bg-emerald-500'
                            : 'bg-slate-400'
                        }`}
                      />
                      <span
                        className={`truncate ${
                          isSelected ? 'text-white' : 'text-slate-600'
                        }`}
                      >
                        {waOk ? 'WA Terkirim' : 'WA Gagal'} (+{trx.poin_didapat} P)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
