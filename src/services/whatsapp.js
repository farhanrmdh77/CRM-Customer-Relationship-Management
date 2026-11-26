import { normalizePhone, isValidWhatsAppPhone, formatRupiah } from '../utils/format';

/**
 * Layanan pengiriman WhatsApp terpusat.
 * TODO: Integrasikan dengan endpoint API Fonnte (https://api.fonnte.com/send)
 * atau Wablas (https://console.wablas.com/api/v2/send-message) di backend Laravel.
 */
export function sendWhatsApp({ to, message, scheduleTime = null }) {
  const normalizedTo = normalizePhone(to);

  if (!isValidWhatsAppPhone(normalizedTo) || !message?.trim()) {
    return {
      ok: false,
      to: normalizedTo,
      status: 'gagal',
      timestamp: new Date().toISOString(),
      message: message || '',
      error: 'Nomor WhatsApp atau isi pesan tidak valid.',
    };
  }

  const now = new Date();
  let isFutureSchedule = false;
  let scheduledIso = null;

  if (scheduleTime) {
    const parsedSchedule = new Date(scheduleTime);
    if (!Number.isNaN(parsedSchedule.getTime())) {
      scheduledIso = parsedSchedule.toISOString();
      isFutureSchedule = parsedSchedule.getTime() > now.getTime();
    }
  }

  const status = isFutureSchedule ? 'terjadwal' : 'terkirim';

  return {
    ok: true,
    to: normalizedTo,
    status,
    timestamp: scheduledIso || now.toISOString(),
    message: message.trim(),
  };
}

export function buildPosReceiptMessage({
  namaToko = 'CleanShoes Studio',
  namaPelanggan,
  detailLayanan,
  totalHarga,
  poinDigunakan,
  poinDidapat,
  sisaPoin,
  diskonUltah = 0,
}) {
  const lines = [
    `Halo Kak *${namaPelanggan}*!`,
    `Terima kasih telah bertransaksi di *${namaToko}*.`,
    '--------------------------------',
    `Layanan: ${detailLayanan}`,
  ];

  if (diskonUltah > 0) {
    lines.push(`🎂 Kado Ultah Diskon (25%): -${formatRupiah(diskonUltah)}`);
    lines.push('🎉 Selamat Ulang Tahun dari CleanShoes Studio!');
  }

  lines.push(`Total Bayar: ${formatRupiah(totalHarga)}`);

  if (poinDigunakan > 0) {
    lines.push(`Poin Ditukar: -${poinDigunakan} Poin`);
  }
  lines.push(`Poin Baru: +${poinDidapat} Poin`);
  lines.push(`Saldo Poin: *${sisaPoin} Poin*`);
  lines.push('--------------------------------');

  return lines.join('\n');
}

