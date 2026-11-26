import React, { useState } from 'react';
import {
  MessageSquareShare,
  Send,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { LOYALTY_CONFIG } from '../config/loyalty';
import {
  daysSince,
  formatTanggal,
  interpolateMessage,
  isBirthdayWithinDays,
} from '../utils/format';
import { sendWhatsApp } from '../services/whatsapp';
import { Card, Button, Badge, Field } from './ui';

const BROADCAST_TEMPLATES = {
  'Pasif 30 Hari':
    'Halo Kak {nama}! Sudah lebih dari 30 hari belum mampir nih. Khusus minggu ini ada Diskon 20% untuk cuci sepatu & tas di CleanShoes Studio. Yuk klaim sekarang!',
  'Pelanggan Loyal (>100 Poin)':
    'Halo Kak {nama}! Terima kasih atas kesetiaannya di CleanShoes Studio. Poin reward Kakak sudah terkumpul banyak lho! Yuk tukarkan poin Kakak dengan potongan harga cuci sepatu favorit minggu ini.',
  'Ulang Tahun Minggu Ini':
    'Selamat Ulang Tahun, Kak {nama}! 🎂🎉 Keluarga besar CleanShoes Studio mendoakan yang terbaik untuk Kakak. Spesial hari ulang tahunmu, nikmati KADO DISKON 25% untuk cuci sepatu kesayangan Kakak minggu ini! Cukup tunjukkan pesan WA ini di kasir ya 🎁',
  'Semua Pelanggan':
    'Halo Kak {nama}! Ada promo spesial di CleanShoes Studio ✨ Nikmati diskon 15% untuk semua perawatan cuci sepatu & tas minggu ini. Jangan biarkan sepatu kesayanganmu kotor ya, yuk antar ke CleanShoes Studio sekarang!',
};

export default function BroadcastView({
  customers = [],
  broadcasts = [],
  onSendBroadcast,
  searchQuery = '',
}) {
  const safeCustomers = Array.isArray(customers) ? customers : [];
  const safeBroadcasts = Array.isArray(broadcasts) ? broadcasts : [];

  const defaultFutureSchedule = () => {
    const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  const [target, setTarget] = useState('Pasif 30 Hari');
  const [pesan, setPesan] = useState(BROADCAST_TEMPLATES['Pasif 30 Hari']);
  const [jadwalType, setJadwalType] = useState('sekarang');
  const [waktuJadwal, setWaktuJadwal] = useState(defaultFutureSchedule);
  const [feedback, setFeedback] = useState(null);
  const [selectedBroadcastId, setSelectedBroadcastId] = useState(safeBroadcasts[0]?.id);

  const handleTargetChange = (newTarget) => {
    setTarget(newTarget);
    if (BROADCAST_TEMPLATES[newTarget]) {
      setPesan(BROADCAST_TEMPLATES[newTarget]);
    }
  };

  const getTargetCustomers = () => {
    if (target === 'Pasif 30 Hari') {
      return safeCustomers.filter(
        (c) => daysSince(c.last_visit) > LOYALTY_CONFIG.PASSIVE_DAYS_THRESHOLD
      );
    }
    if (target === 'Pelanggan Loyal (>100 Poin)') {
      return safeCustomers.filter((c) => (c.total_poin || 0) >= LOYALTY_CONFIG.LOYAL_POINTS_THRESHOLD);
    }
    if (target === 'Ulang Tahun Minggu Ini') {
      return safeCustomers.filter((c) =>
        isBirthdayWithinDays(c.tgl_lahir, LOYALTY_CONFIG.BIRTHDAY_WINDOW_DAYS)
      );
    }
    return safeCustomers;
  };

  const targetList = getTargetCustomers();
  const sampleCustomer = targetList[0] || safeCustomers[0] || { nama_pelanggan: 'Pelanggan' };
  const previewMessage = interpolateMessage(pesan, sampleCustomer);

  const filteredBroadcasts = safeBroadcasts.filter(
    (b) =>
      (b.isi_pesan || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.target_pelanggan || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!pesan.trim()) return;

    if (targetList.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Tidak ada pelanggan yang memenuhi kriteria segmen target ini.',
      });
      return;
    }

    const scheduleIso =
      jadwalType === 'terjadwal' && waktuJadwal
        ? new Date(waktuJadwal).toISOString()
        : null;

    const results = targetList.map((cust) => {
      const personalMessage = interpolateMessage(pesan, cust);
      return sendWhatsApp({
        to: cust.no_whatsapp,
        message: personalMessage,
        scheduleTime: scheduleIso,
      });
    });

    const anySuccess = results.some((r) => r.ok);
    const firstResult = results[0];
    const finalStatus = !anySuccess
      ? 'gagal'
      : firstResult?.status || (jadwalType === 'terjadwal' ? 'terjadwal' : 'terkirim');

    const newRecord = {
      isi_pesan: pesan.trim(),
      contoh_pesan: results[0]?.message || previewMessage,
      target_pelanggan: target,
      jumlah_penerima: targetList.length,
      jadwal: scheduleIso || new Date().toISOString(),
      status: finalStatus,
    };

    onSendBroadcast(newRecord);
    setFeedback({
      type: finalStatus === 'gagal' ? 'error' : 'success',
      text:
        finalStatus === 'terjadwal'
          ? `Kampanye dijadwalkan untuk ${targetList.length} penerima (status: terjadwal).`
          : finalStatus === 'terkirim'
          ? `Kampanye berhasil dikirim ke ${targetList.length} nomor WhatsApp.`
          : 'Pengiriman gagal. Periksa nomor WhatsApp penerima.',
    });
    setTimeout(() => setFeedback(null), 4500);
  };

  const renderStatusBadge = (status, isSelected) => {
    if (status === 'terjadwal') {
      return (
        <Badge tone={isSelected ? 'inverted' : 'indigo'}>
          <Clock className="w-3 h-3" /> Terjadwal
        </Badge>
      );
    }
    if (status === 'gagal') {
      return (
        <Badge tone={isSelected ? 'inverted' : 'neutral'}>
          <AlertCircle className="w-3 h-3" /> Gagal
        </Badge>
      );
    }
    return (
      <Badge tone={isSelected ? 'inverted' : 'emerald'}>
        <CheckCircle2 className="w-3 h-3" /> Terkirim
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-bold text-slate-800">Promosi &amp; Broadcast WhatsApp</h2>
        <p className="text-xs text-slate-500 mt-1">
          Kirim pesan ke pelanggan pasif (&gt; {LOYALTY_CONFIG.PASSIVE_DAYS_THRESHOLD} hari sejak kunjungan terakhir) atau member loyal.
        </p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card as="form" onSubmit={handleSubmit} className="lg:col-span-5 space-y-4 h-fit">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <MessageSquareShare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Kampanye Broadcast</h3>
              <p className="text-xs text-slate-500">Gunakan variabel &#123;nama&#125; untuk sapaan</p>
            </div>
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                feedback.type === 'error'
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <Field id="broadcast-segment" label="1. Segmen Target Pelanggan">
            <select
              id="broadcast-segment"
              value={target}
              onChange={(e) => handleTargetChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="Pasif 30 Hari">
                Pelanggan Pasif (&gt; {LOYALTY_CONFIG.PASSIVE_DAYS_THRESHOLD} Hari)
              </option>
              <option value="Pelanggan Loyal (>100 Poin)">
                Pelanggan Loyal (&ge; {LOYALTY_CONFIG.LOYAL_POINTS_THRESHOLD} Poin)
              </option>
              <option value="Ulang Tahun Minggu Ini">
                Pelanggan Ulang Tahun (H-7 Minggu Ini 🎂)
              </option>
              <option value="Semua Pelanggan">Semua Pelanggan Terdaftar</option>
            </select>
          </Field>

          <div className="p-3 rounded-2xl bg-[#F8F9FD] flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <Users className="w-4 h-4 text-indigo-600" /> Target Penerima:
            </span>
            <span className="font-bold text-indigo-600">{targetList.length} Nomor WA</span>
          </div>

          <Field id="broadcast-message" label="2. Template Pesan (Variabel {nama})">
            <textarea
              id="broadcast-message"
              rows="4"
              required
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
            />
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="text-[11px] text-slate-400 font-medium">Template Cepat:</span>
              <button
                type="button"
                onClick={() => handleTargetChange('Pasif 30 Hari')}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                  target === 'Pasif 30 Hari'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600 font-semibold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Promo Pasif
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange('Pelanggan Loyal (>100 Poin)')}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                  target === 'Pelanggan Loyal (>100 Poin)'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600 font-semibold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Promo Loyal
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange('Ulang Tahun Minggu Ini')}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                  target === 'Ulang Tahun Minggu Ini'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600 font-semibold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Kado Ultah 🎂
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange('Semua Pelanggan')}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                  target === 'Semua Pelanggan'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600 font-semibold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Promo Semua
              </button>
            </div>
          </Field>

          <div className="p-3.5 rounded-2xl bg-[#F8F9FD] border border-slate-100 space-y-1">
            <p className="text-xs font-semibold text-slate-500">
              Pratinjau Pesan ({sampleCustomer.nama_pelanggan}):
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">{previewMessage}</p>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-600 mb-1.5">
              3. Waktu Pengiriman
            </span>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={jadwalType === 'sekarang' ? 'primary' : 'neutral'}
                onClick={() => setJadwalType('sekarang')}
              >
                Kirim Sekarang
              </Button>
              <Button
                variant={jadwalType === 'terjadwal' ? 'primary' : 'neutral'}
                onClick={() => setJadwalType('terjadwal')}
              >
                Terjadwal
              </Button>
            </div>

            {jadwalType === 'terjadwal' && (
              <div className="mt-2">
                <label htmlFor="broadcast-schedule-time" className="sr-only">
                  Tanggal dan Waktu Terjadwal
                </label>
                <input
                  id="broadcast-schedule-time"
                  type="datetime-local"
                  value={waktuJadwal}
                  onChange={(e) => setWaktuJadwal(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            )}
          </div>

          <Button type="submit" size="lg" disabled={targetList.length === 0} className="w-full">
            <Send className="w-4 h-4" />
            {jadwalType === 'terjadwal' ? 'Simpan Jadwal Broadcast' : 'Kirim Broadcast Sekarang'}
          </Button>
        </Card>

        <Card className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Riwayat Kampanye Broadcast</h3>
              <p className="text-xs text-slate-500">
                Status pengiriman jujur: terjadwal, terkirim, atau gagal
              </p>
            </div>
            <Badge tone="indigo">{filteredBroadcasts.length} Kampanye</Badge>
          </div>

          {filteredBroadcasts.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#F8F9FD] text-center text-xs text-slate-500">
              Belum ada riwayat broadcast yang sesuai.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredBroadcasts.map((b) => {
                const isSelected = selectedBroadcastId === b.id;
                return (
                  <div
                    key={b.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedBroadcastId(b.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBroadcastId(b.id);
                      }
                    }}
                    className={`p-4 rounded-2xl cursor-pointer transition-all space-y-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                        : 'bg-[#F8F9FD] text-slate-700 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone={isSelected ? 'inverted' : 'whiteIndigo'}>
                        Target: {b.target_pelanggan} ({b.jumlah_penerima} WA)
                      </Badge>
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            isSelected ? 'text-indigo-100' : 'text-slate-500'
                          }`}
                        >
                          <Clock className="w-3 h-3" /> {formatTanggal(b.jadwal || b.created_at)}
                        </span>
                        {renderStatusBadge(b.status, isSelected)}
                      </div>
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        isSelected ? 'text-indigo-50' : 'text-slate-600'
                      }`}
                    >
                      &ldquo;{b.contoh_pesan || b.isi_pesan}&rdquo;
                    </p>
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
