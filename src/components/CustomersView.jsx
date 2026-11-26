import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  Phone,
  Award,
  Check,
  ArrowRight,
  Receipt,
  SlidersHorizontal,
  AlertCircle,
  Cake,
  Trash2,
} from 'lucide-react';
import { LOYALTY_CONFIG } from '../config/loyalty';
import {
  normalizePhone,
  isValidWhatsAppPhone,
  isBirthdayWithinDays,
} from '../utils/format';
import { Card, Button, Badge, Field } from './ui';

export default function CustomersView({
  customers = [],
  onAddCustomer,
  onDeleteCustomer,
  onSelectCustomerForTransaction,
  searchQuery = '',
}) {
  const [search, setSearch] = useState('');
  const [nama, setNama] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [tglLahir, setTglLahir] = useState('');
  const [notif, setNotif] = useState(null);
  const [selectedId, setSelectedId] = useState(customers[0]?.id);

  const safeCustomers = Array.isArray(customers) ? customers : [];
  const effectiveSearch = (search || searchQuery).trim().toLowerCase();
  const normalizedSearchPhone = normalizePhone(effectiveSearch);

  const filteredCustomers = safeCustomers.filter((c) => {
    if (!effectiveSearch) return true;
    const matchName = (c.nama_pelanggan || '').toLowerCase().includes(effectiveSearch);
    const matchRawWa = (c.no_whatsapp || '').toLowerCase().includes(effectiveSearch);
    const matchNormWa =
      normalizedSearchPhone.length > 2 && (c.no_whatsapp || '').includes(normalizedSearchPhone);
    return matchName || matchRawWa || matchNormWa;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedNama = nama.trim();
    const normalizedWa = normalizePhone(whatsapp);

    if (!trimmedNama || !normalizedWa) return;

    if (!isValidWhatsAppPhone(normalizedWa)) {
      setNotif({
        type: 'error',
        text: 'Nomor WhatsApp tidak valid (min. 10 digit).',
      });
      return;
    }

    const isDuplicate = safeCustomers.some(
      (c) => normalizePhone(c.no_whatsapp) === normalizedWa
    );
    if (isDuplicate) {
      setNotif({
        type: 'error',
        text: 'Nomor WhatsApp sudah terdaftar!',
      });
      return;
    }

    const newCust = {
      nama_pelanggan: trimmedNama,
      no_whatsapp: normalizedWa,
      tgl_lahir: tglLahir || null,
    };

    onAddCustomer(newCust);

    setNama('');
    setWhatsapp('');
    setTglLahir('');
    setNotif({
      type: 'success',
      text: `Pelanggan ${trimmedNama} berhasil disimpan!`,
    });
    setTimeout(() => setNotif(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Kartu Header Ringkas */}
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Manajemen Pelanggan</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola data pelanggan toko, nomor WhatsApp, dan perolehan poin loyalitas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="indigo">{safeCustomers.length} Total Pelanggan</Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Formulir Pendaftaran Pelanggan */}
        <Card className="lg:col-span-5 h-fit">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Pendaftaran Pelanggan</h3>
              <p className="text-xs text-slate-500">
                Bonus +{LOYALTY_CONFIG.NEW_MEMBER_BONUS_POINTS} poin member baru
              </p>
            </div>
          </div>

          {/* Notifikasi Singkat Sebaris */}
          {notif && (
            <div
              className={`mb-4 py-2 px-3 rounded-xl text-xs font-semibold flex items-center gap-2 truncate ${
                notif.type === 'error'
                  ? 'bg-rose-50 text-rose-700 border border-rose-100'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              }`}
            >
              {notif.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              ) : (
                <Check className="w-4 h-4 shrink-0 text-emerald-600" />
              )}
              <span className="truncate">{notif.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field id="cust-nama" label="Nama Lengkap Pelanggan">
              <input
                id="cust-nama"
                type="text"
                required
                placeholder="Contoh: Dimas Anggara"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
              />
            </Field>

            <Field id="cust-wa" label="Nomor WhatsApp Aktif">
              <input
                id="cust-wa"
                type="tel"
                required
                placeholder="081234567890 (otomatis menjadi 628...)"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
              />
            </Field>

            <Field id="cust-dob" label="Tanggal Lahir (Pengingat Ulang Tahun)">
              <input
                id="cust-dob"
                type="date"
                value={tglLahir}
                onChange={(e) => setTglLahir(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
              />
            </Field>

            <Button type="submit" size="lg" className="w-full">
              <Check className="w-4 h-4" /> Simpan Pelanggan Baru
            </Button>
          </form>
        </Card>

        {/* Tabel / Database Pelanggan */}
        <Card className="lg:col-span-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">
                Database Pelanggan ({filteredCustomers.length})
              </h3>
              <p className="text-xs text-slate-500">
                Kelola data pelanggan &amp; perolehan poin
              </p>
            </div>

            {/* Kolom Pencarian yang Lapang dan Bersih */}
            <div className="relative w-full sm:w-56">
              <label htmlFor="cust-search" className="sr-only">
                Cari nama atau nomor WhatsApp
              </label>
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="cust-search"
                type="text"
                placeholder="Cari nama / No. WA..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center px-3 py-2 text-xs font-medium text-slate-400">
            <div className="col-span-5">Pelanggan</div>
            <div className="col-span-3">Poin Loyalitas</div>
            <div className="col-span-4 text-right flex justify-end items-center gap-1">
              <span>Aksi</span>
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </div>
          </div>

          {safeCustomers.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#F8F9FD] border border-dashed border-indigo-100 text-center space-y-2 mt-2">
              <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <UserPlus className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-700">Database Pelanggan Masih Kosong</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Gunakan formulir di sebelah kiri untuk mendaftarkan pelanggan pertama toko Anda.
              </p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#F8F9FD] text-center text-xs text-slate-500 mt-1">
              Tidak ada pelanggan yang cocok dengan kata kunci "{search}".
            </div>
          ) : (
            <div className="space-y-1.5 mt-1">
              {filteredCustomers.map((c) => {
                const isSelected = selectedId === c.id;
                const birthdaySoon = isBirthdayWithinDays(c.tgl_lahir, 7);
                return (
                  <div
                    key={c.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedId(c.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(c.id);
                      }
                    }}
                    className={`grid grid-cols-12 items-center px-3.5 py-3 rounded-xl text-xs cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="col-span-5 pr-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p
                          className={`font-bold truncate ${
                            isSelected ? 'text-white' : 'text-slate-800'
                          }`}
                        >
                          {c.nama_pelanggan}
                        </p>
                        {birthdaySoon && (
                          <Badge tone={isSelected ? 'inverted' : 'emerald'}>
                            <Cake className="w-3 h-3" /> Ultah Minggu Ini
                          </Badge>
                        )}
                      </div>
                      <p
                        className={`text-xs flex items-center gap-1 mt-0.5 ${
                          isSelected ? 'text-indigo-200' : 'text-slate-400'
                        }`}
                      >
                        <Phone className="w-3 h-3" /> {c.no_whatsapp}
                      </p>
                    </div>

                    <div className="col-span-3">
                      <Badge tone={isSelected ? 'inverted' : 'indigo'}>
                        <Award className="w-3 h-3" /> {c.total_poin} P
                      </Badge>
                    </div>

                    <div className="col-span-4 text-right flex items-center justify-end gap-1.5">
                      {birthdaySoon && (
                        <button
                          type="button"
                          title={`Kirim Kado & Ucapan Ultah via WhatsApp ke ${c.nama_pelanggan}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const bdayMsg = encodeURIComponent(
                              `Selamat Ulang Tahun, Kak ${c.nama_pelanggan}! 🎂🎉\n\nKeluarga besar CleanShoes Studio mendoakan yang terbaik untuk Kakak. Spesial hari ulang tahunmu, nikmati KADO DISKON 25% untuk cuci sepatu/tas kesayangan Kakak minggu ini! Cukup tunjukkan pesan WA ini di kasir ya 🎁`
                            );
                            window.open(`https://wa.me/${c.no_whatsapp}?text=${bdayMsg}`, '_blank');
                          }}
                          className={`p-1.5 rounded-lg transition ${
                            isSelected
                              ? 'text-yellow-300 hover:text-white hover:bg-white/20'
                              : 'text-amber-500 hover:text-amber-600 hover:bg-amber-50'
                          }`}
                        >
                          <Cake className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <Button
                        variant={isSelected ? 'white' : 'secondary'}
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCustomerForTransaction(c.id);
                        }}
                      >
                        <Receipt className="w-3 h-3" />
                        Transaksi <ArrowRight className="w-3 h-3" />
                      </Button>

                      {/* Tombol Hapus Pelanggan Perorangan */}
                      <button
                        type="button"
                        title={`Hapus ${c.nama_pelanggan}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Yakin ingin menghapus ${c.nama_pelanggan}?`)) {
                            onDeleteCustomer?.(c.id);
                            setNotif({
                              type: 'success',
                              text: `Pelanggan ${c.nama_pelanggan} dihapus.`,
                            });
                            setTimeout(() => setNotif(null), 3000);
                          }
                        }}
                        className={`p-1.5 rounded-lg transition ${
                          isSelected
                            ? 'text-indigo-200 hover:text-white hover:bg-white/20'
                            : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
