import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Send,
  CheckCircle2,
  Search,
  Percent,
  AlertCircle,
  Cake,
} from 'lucide-react';
import { LOYALTY_CONFIG } from '../config/loyalty';
import { initialServices } from '../config/services';
import { formatRupiah, isBirthdayWithinDays } from '../utils/format';
import { sendWhatsApp, buildPosReceiptMessage } from '../services/whatsapp';
import { Card, Button, Field } from './ui';

export default function PosTransactionView({
  customers = [],
  services = initialServices,
  onCreateTransaction,
  preSelectedCustomerId,
  onNavigate,
}) {
  const safeCustomers = Array.isArray(customers) ? customers : [];
  const [searchCust, setSearchCust] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    preSelectedCustomerId || safeCustomers[0]?.id || ''
  );
  const [detailLayanan, setDetailLayanan] = useState(
    services[1]?.label || services[0]?.label || ''
  );
  const [harga, setHarga] = useState(services[1]?.price || services[0]?.price || 0);
  const [usePoints, setUsePoints] = useState(false);
  const [useBirthdayDiscount, setUseBirthdayDiscount] = useState(false);
  const [waReceiptPreview, setWaReceiptPreview] = useState(null);

  useEffect(() => {
    if (preSelectedCustomerId) {
      setSelectedCustomerId(preSelectedCustomerId);
    } else if (!selectedCustomerId && safeCustomers.length > 0) {
      setSelectedCustomerId(safeCustomers[0].id);
    }
  }, [preSelectedCustomerId, safeCustomers, selectedCustomerId]);

  const selectedCustomer = safeCustomers.find((c) => c.id === Number(selectedCustomerId));
  const filteredCustomers = safeCustomers.filter(
    (c) =>
      (c.nama_pelanggan || '').toLowerCase().includes(searchCust.toLowerCase()) ||
      (c.no_whatsapp || '').includes(searchCust)
  );

  const isBirthdaySoon = isBirthdayWithinDays(
    selectedCustomer?.tgl_lahir,
    LOYALTY_CONFIG.BIRTHDAY_WINDOW_DAYS
  );

  // Otomatis aktifkan kado diskon jika pelanggan yang berulang tahun terpilih
  useEffect(() => {
    if (isBirthdaySoon) {
      setUseBirthdayDiscount(true);
    } else {
      setUseBirthdayDiscount(false);
    }
  }, [selectedCustomerId, isBirthdaySoon]);

  const diskonUltah = useBirthdayDiscount && isBirthdaySoon
    ? Math.round((Number(harga) * LOYALTY_CONFIG.BIRTHDAY_DISCOUNT_PERCENT) / 100)
    : 0;
  const hargaSetelahDiskon = Math.max(0, Number(harga) - diskonUltah);

  const maxRedeemablePoints = selectedCustomer
    ? Math.min(selectedCustomer.total_poin, LOYALTY_CONFIG.MAX_REDEEM_POINTS)
    : 0;
  const poinDigunakan = usePoints ? maxRedeemablePoints : 0;
  const potonganHarga = poinDigunakan * LOYALTY_CONFIG.POINT_VALUE_IDR;
  const totalBayar = Math.max(0, hargaSetelahDiskon - potonganHarga);
  const poinDidapat = Math.floor(totalBayar / LOYALTY_CONFIG.EARN_POINT_PER_IDR);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCustomer || !detailLayanan.trim() || harga <= 0) return;

    const sisaPoin = selectedCustomer.total_poin - poinDigunakan + poinDidapat;
    const receiptText = buildPosReceiptMessage({
      namaPelanggan: selectedCustomer.nama_pelanggan,
      detailLayanan: detailLayanan.trim(),
      totalHarga: totalBayar,
      poinDigunakan,
      poinDidapat,
      sisaPoin,
      diskonUltah,
    });

    const waResult = sendWhatsApp({
      to: selectedCustomer.no_whatsapp,
      message: receiptText,
    });

    const newTrx = {
      customer_id: selectedCustomer.id,
      nama_pelanggan: selectedCustomer.nama_pelanggan,
      no_whatsapp: waResult.to || selectedCustomer.no_whatsapp,
      detail_layanan: detailLayanan.trim(),
      total_harga: totalBayar,
      poin_digunakan: poinDigunakan,
      poin_didapat: poinDidapat,
      diskon_ultah: diskonUltah,
      wa_status: waResult.status,
    };

    onCreateTransaction(newTrx);
    setUsePoints(false);

    setWaReceiptPreview({
      ...newTrx,
      sisa_poin: sisaPoin,
      wa_message: receiptText,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-bold text-slate-800">Catat Transaksi &amp; Loyalitas</h2>
        <p className="text-xs text-slate-500 mt-1">
          Rasio perolehan: 1 poin tiap {formatRupiah(LOYALTY_CONFIG.EARN_POINT_PER_IDR)} (tukar maks{' '}
          {LOYALTY_CONFIG.MAX_REDEEM_POINTS} poin ={' '}
          {formatRupiah(LOYALTY_CONFIG.MAX_REDEEM_POINTS * LOYALTY_CONFIG.POINT_VALUE_IDR)}).
        </p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card as="form" onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
          <Field id="pos-customer-select" label="1. Pilih Profil Pelanggan">
            <div className="relative mb-2">
              <label htmlFor="pos-customer-search" className="sr-only">
                Filter nama atau nomor WA pelanggan
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="pos-customer-search"
                type="text"
                placeholder="Filter cepat Nomor WA atau Nama..."
                value={searchCust}
                onChange={(e) => setSearchCust(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            {safeCustomers.length === 0 ? (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-100 text-xs text-amber-800 flex items-center justify-between">
                <span>Belum ada data pelanggan di database toko.</span>
                <button
                  type="button"
                  onClick={() => onNavigate?.('customers')}
                  className="font-bold underline text-indigo-600 hover:text-indigo-800 ml-2"
                >
                  + Input Pelanggan Asli
                </button>
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-500">
                Tidak ada pelanggan yang cocok dengan pencarian "{searchCust}".
              </div>
            ) : (
              <select
                id="pos-customer-select"
                value={selectedCustomerId}
                onChange={(e) => {
                  setSelectedCustomerId(Number(e.target.value));
                  setUsePoints(false);
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {filteredCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nama_pelanggan} — {c.no_whatsapp} ({c.total_poin} Poin)
                  </option>
                ))}
              </select>
            )}

            {isBirthdaySoon && (
              <div className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs flex items-center justify-between gap-3 animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Cake className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-amber-900 leading-tight">🎂 Pelanggan Ultah Minggu Ini!</p>
                    <p className="text-[11px] text-amber-700">Kado Diskon {LOYALTY_CONFIG.BIRTHDAY_DISCOUNT_PERCENT}% otomatis aktif</p>
                  </div>
                </div>

                <label className="flex items-center gap-1.5 cursor-pointer font-bold shrink-0 bg-white px-2.5 py-1 rounded-lg border border-amber-200 text-amber-800 hover:bg-amber-100/50 transition">
                  <input
                    type="checkbox"
                    checked={useBirthdayDiscount}
                    onChange={(e) => setUseBirthdayDiscount(e.target.checked)}
                    className="w-3.5 h-3.5 text-amber-600 rounded focus:ring-amber-500"
                  />
                  <span>Diskon {LOYALTY_CONFIG.BIRTHDAY_DISCOUNT_PERCENT}%</span>
                </label>
              </div>
            )}
          </Field>

          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-2">
              2. Pilih Layanan &amp; Nominal
            </span>
            <div className="grid grid-cols-2 gap-2.5 mb-3">
              {services.map((srv) => {
                const isSelected = detailLayanan === srv.label;
                return (
                  <button
                    type="button"
                    key={srv.id || srv.label}
                    onClick={() => {
                      setDetailLayanan(srv.label);
                      setHarga(srv.price);
                    }}
                    className={`text-left p-3 rounded-2xl text-xs transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 font-semibold'
                        : 'bg-slate-50/80 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <p className="truncate">{srv.label}</p>
                    <p
                      className={`text-xs mt-0.5 ${
                        isSelected ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {formatRupiah(srv.price)}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field id="pos-service-name" label="Nama Layanan">
                <input
                  id="pos-service-name"
                  type="text"
                  required
                  value={detailLayanan}
                  onChange={(e) => setDetailLayanan(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </Field>
              <Field id="pos-service-price" label="Harga Layanan (Rp)">
                <input
                  id="pos-service-price"
                  type="number"
                  required
                  min="1000"
                  step="1000"
                  value={harga}
                  onChange={(e) => setHarga(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </Field>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-2">
              3. Gunakan Poin Loyalitas?
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setUsePoints(false)}
                className={`p-3 rounded-2xl text-left transition ${
                  !usePoints
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 font-semibold'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="text-xs font-bold block mb-0.5">Harga Normal</span>
                <span className={`text-xs ${!usePoints ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Simpan poin untuk nanti
                </span>
              </button>

              <button
                type="button"
                disabled={maxRedeemablePoints === 0}
                onClick={() => setUsePoints(true)}
                className={`p-3 rounded-2xl text-left transition ${
                  usePoints
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 font-semibold'
                    : maxRedeemablePoints === 0
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="text-xs font-bold block mb-0.5 flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5" />
                  Tukar {maxRedeemablePoints} Poin
                </span>
                <span className={`text-xs ${usePoints ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Diskon {formatRupiah(maxRedeemablePoints * LOYALTY_CONFIG.POINT_VALUE_IDR)}
                </span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F9FD] space-y-2">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal Layanan</span>
              <span className="font-semibold text-slate-700">{formatRupiah(harga)}</span>
            </div>
            {diskonUltah > 0 && (
              <div className="flex justify-between text-xs text-amber-700 font-semibold">
                <span className="flex items-center gap-1">
                  <Cake className="w-3.5 h-3.5" /> Kado Ultah ({LOYALTY_CONFIG.BIRTHDAY_DISCOUNT_PERCENT}%)
                </span>
                <span>- {formatRupiah(diskonUltah)}</span>
              </div>
            )}
            {poinDigunakan > 0 && (
              <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                <span>Potongan Poin (-{poinDigunakan} P)</span>
                <span>- {formatRupiah(potonganHarga)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-indigo-600 font-semibold">
              <span>Reward Poin Didapat</span>
              <span>+{poinDidapat} Poin</span>
            </div>
            <div className="pt-2 border-t border-slate-200/70 flex justify-between items-baseline">
              <span className="text-xs font-bold text-slate-800">Total Pembayaran</span>
              <span className="text-xl font-bold text-indigo-600">{formatRupiah(totalBayar)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" disabled={!selectedCustomer} className="w-full py-3.5">
            <Receipt className="w-4 h-4" />
            Proses Pembayaran &amp; Kirim Nota WA
          </Button>
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Struk Digital WhatsApp</h3>
                <p className="text-xs text-slate-500">Status pengiriman nota terakhir</p>
              </div>
              <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Send className="w-4 h-4" />
              </div>
            </div>

            {waReceiptPreview ? (
              <div className="p-4 rounded-2xl bg-[#F8F9FD] border border-indigo-100 text-slate-700 text-xs space-y-2 font-mono leading-relaxed whitespace-pre-line">
                <div className="flex items-center gap-1.5 font-sans font-bold text-xs mb-1">
                  {waReceiptPreview.wa_status === 'terkirim' ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" /> Nota Terkirim ke{' '}
                      {waReceiptPreview.no_whatsapp}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <AlertCircle className="w-4 h-4" /> Gagal Kirim ke{' '}
                      {waReceiptPreview.no_whatsapp}
                    </span>
                  )}
                </div>
                {waReceiptPreview.wa_message}
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-[#F8F9FD] text-center text-slate-500 text-xs space-y-2">
                <Receipt className="w-8 h-8 mx-auto text-slate-300" />
                <p>
                  Belum ada nota yang diproses pada sesi ini. Pilih pelanggan dan klik{' '}
                  <strong>Proses Pembayaran</strong>.
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
