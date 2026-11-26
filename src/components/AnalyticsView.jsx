import React from 'react';
import { TrendingUp, Award, BarChart3 } from 'lucide-react';
import { formatRupiah, isSameDay } from '../utils/format';
import { Card, Badge } from './ui';

export default function AnalyticsView({ customers = [], transactions = [] }) {
  const safeCustomers = Array.isArray(customers) ? customers : [];
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const topCustomers = [...safeCustomers].sort((a, b) => (b.total_poin || 0) - (a.total_poin || 0));

  const now = new Date();
  const last7DaysChart = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - idx));
    const dayLabel = d.toLocaleDateString('id-ID', { weekday: 'short' });
    const dayDateLabel = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });

    const dayTransactions = safeTransactions.filter((t) => {
      const trxDate = new Date(t.created_at);
      return !Number.isNaN(trxDate.getTime()) && isSameDay(trxDate, d);
    });

    const omzet = dayTransactions.reduce((sum, t) => sum + (Number(t.total_harga) || 0), 0);
    return {
      key: d.toISOString().slice(0, 10),
      day: dayLabel,
      dateLabel: dayDateLabel,
      omzet,
      transaksi: dayTransactions.length,
    };
  });

  const totalOmzet7Hari = last7DaysChart.reduce((acc, curr) => acc + curr.omzet, 0);
  const totalTransaksi7Hari = last7DaysChart.reduce((acc, curr) => acc + curr.transaksi, 0);
  const maxOmzet = Math.max(...last7DaysChart.map((d) => d.omzet), 0);

  return (
    <div className="space-y-6">
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Analitik &amp; Laporan Bisnis</h2>
          <p className="text-xs text-slate-500 mt-1">
            Ringkasan omzet 7 hari terakhir dan peringkat poin pelanggan berdasarkan transaksi tercatat.
          </p>
        </div>

        <div className="bg-[#F8F9FD] px-5 py-3 rounded-2xl text-right shrink-0">
          <span className="text-xs text-slate-500 font-medium block">
            Omzet 7 Hari ({totalTransaksi7Hari} Transaksi)
          </span>
          <span className="text-lg font-bold text-indigo-600">{formatRupiah(totalOmzet7Hari)}</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-6 overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                Grafik Omzet 7 Hari Terakhir
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Dihitung langsung dari riwayat transaksi harian
              </p>
            </div>
            <Badge tone="indigo">{totalTransaksi7Hari} Transaksi</Badge>
          </div>

          {totalTransaksi7Hari === 0 ? (
            <div className="h-56 rounded-2xl bg-[#F8F9FD] flex flex-col items-center justify-center text-center p-6">
              <BarChart3 className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-xs font-semibold text-slate-600">
                Belum ada transaksi dalam 7 hari terakhir
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Grafik akan terisi otomatis setelah transaksi baru dicatat di menu Kasir.
              </p>
            </div>
          ) : (
            <div className="pt-2">
              <div className="h-56 flex items-end justify-between gap-2 sm:gap-3 px-1 w-full">
                {last7DaysChart.map((item) => {
                  const heightPercent =
                    maxOmzet > 0 && item.omzet > 0
                      ? Math.max(18, Math.round((item.omzet / maxOmzet) * 100))
                      : 8;
                  return (
                    <div
                      key={item.key}
                      className="flex-1 flex flex-col items-center justify-end h-full min-w-0 group"
                    >
                      <div className="h-6 flex items-center justify-center mb-1">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm pointer-events-none">
                          {formatRupiah(item.omzet)}
                        </span>
                      </div>

                      <div className="w-full max-w-[38px] sm:max-w-[46px] h-36 flex items-end justify-center">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-2xl transition-all duration-300 relative flex items-start justify-center pt-1.5 ${
                            item.omzet > 0
                              ? 'bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-500/20'
                              : 'bg-slate-100'
                          }`}
                        >
                          {item.transaksi > 0 && (
                            <span className="text-xs font-bold text-white leading-none">
                              {item.transaksi}x
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="text-xs font-semibold text-slate-600 mt-2 block shrink-0">
                        {item.day}
                      </span>
                      <span className="text-xs text-slate-400 block shrink-0">
                        {item.dateLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-600" />
                  Peringkat Loyalitas
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Diurutkan berdasarkan saldo poin tertinggi
                </p>
              </div>
            </div>

            {topCustomers.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#F8F9FD] text-center text-xs text-slate-500">
                Belum ada pelanggan terdaftar.
              </div>
            ) : (
              <div className="space-y-2.5">
                {topCustomers.map((cust, idx) => (
                  <div
                    key={cust.id}
                    className={`p-3.5 rounded-2xl flex items-center justify-between transition ${
                      idx === 0
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                        : 'bg-[#F8F9FD] text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                          idx === 0
                            ? 'bg-white/20 text-white'
                            : 'bg-indigo-100 text-indigo-600'
                        }`}
                      >
                        #{idx + 1}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs truncate">{cust.nama_pelanggan}</p>
                        <p
                          className={`text-xs truncate ${
                            idx === 0 ? 'text-indigo-200' : 'text-slate-500'
                          }`}
                        >
                          {cust.no_whatsapp}
                        </p>
                      </div>
                    </div>
                    <Badge tone={idx === 0 ? 'whiteIndigo' : 'indigo'}>
                      {cust.total_poin} Poin
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
