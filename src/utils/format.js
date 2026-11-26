export function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);
}

export function isSameDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

export function isToday(isoString) {
  if (!isoString) return false;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return false;
  return isSameDay(d, new Date());
}

export function daysSince(isoString, now = new Date()) {
  if (!isoString) return Infinity;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return Infinity;
  const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const startOfNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = startOfNow.getTime() - startOfTarget.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function formatTanggal(isoString, { includeTime = true } = {}) {
  if (!isoString) return '-';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);

  const now = new Date();
  const diffDays = daysSince(isoString, now);
  const timeStr = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (diffDays === 0) {
    return includeTime ? `Hari ini, ${timeStr}` : 'Hari ini';
  }
  if (diffDays === 1) {
    return includeTime ? `Kemarin, ${timeStr}` : 'Kemarin';
  }

  const dateStr = d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return includeTime ? `${dateStr}, ${timeStr}` : dateStr;
}

export function getGreetingByHour(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export function normalizePhone(rawPhone) {
  if (!rawPhone) return '';
  const digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function isValidWhatsAppPhone(rawPhone) {
  const normalized = normalizePhone(rawPhone);
  return /^628\d{7,12}$/.test(normalized);
}

export function interpolateMessage(template, customer) {
  if (!template) return '';
  const nama = customer?.nama_pelanggan || 'Pelanggan';
  return template.replace(/\{nama\}/gi, nama);
}

export function isBirthdayWithinDays(dobString, rangeDays = 7, now = new Date()) {
  if (!dobString) return false;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return false;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nextBday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
  if (nextBday < today) {
    nextBday.setFullYear(today.getFullYear() + 1);
  }
  const diffDays = Math.round((nextBday - today) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= rangeDays;
}

