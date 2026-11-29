// Pure rules: dates, rental windows, availability, fit and price. Both the shopper app and the boutique dashboard use these,
// so a dress can never look free in one and booked in the other.
import { TODAY, sizeChart, type Booking, type Db, type Measurements, type Product, type Size } from './data';

export const addDays = (iso: string, n: number) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const diffDays = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const tgl = (iso: string, opts: { day?: boolean; year?: boolean; short?: boolean } = {}) => {
  const d = new Date(iso + 'T00:00:00Z');
  const m = BULAN[d.getUTCMonth()];
  return `${opts.day ? HARI[d.getUTCDay()] + ', ' : ''}${d.getUTCDate()} ${opts.short ? m.slice(0, 3) : m}${opts.year === false ? '' : ' ' + d.getUTCFullYear()}`;
};
export const bulan = (i: number) => BULAN[i];
export const rp = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
export const rpShort = (n: number) => (n >= 1_000_000 ? `Rp ${(n / 1_000_000).toFixed(n % 1_000_000 ? 1 : 0).replace('.', ',')} jt` : `Rp ${Math.round(n / 1000)} rb`);

/** A rental runs from pickup (2 days before the event) to return (2 days after). Fitting is 2 weeks before. */
export const rentalWindow = (eventDate: string) => ({ fitting: addDays(eventDate, -14), pickup: addDays(eventDate, -2), returnBy: addDays(eventDate, 2) });
/** One day after each return is kept free for laundry and checking. */
const BUFFER = 1;
const overlaps = (b: Booking, start: string, end: string) => !(addDays(b.end, BUFFER) < start || b.start > addDays(end, BUFFER));

export const clashFor = (db: Db, productId: string, size: Size, start: string, end: string, ignore?: string) =>
  db.bookings.find((b) => b.productId === productId && b.size === size && b.id !== ignore && overlaps(b, start, end));
export const isFree = (db: Db, productId: string, size: Size, eventDate: string) => {
  const w = rentalWindow(eventDate);
  return !clashFor(db, productId, size, w.pickup, w.returnBy);
};
export const freeSizes = (db: Db, p: Product, eventDate: string) => p.sizes.filter((s) => isFree(db, p.id, s, eventDate));

export type Fit = { label: 'Pas' | 'Sedikit longgar' | 'Longgar' | 'Kekecilan'; tone: 'good' | 'ok' | 'warn' | 'bad'; note: string };
/** Compare body measurements with the boutique's size chart. Bust and hip matter most for kebaya and gowns. */
export const fitFor = (m: Measurements | undefined, size: Size): Fit | null => {
  if (!m) return null;
  const c = sizeChart[size];
  const worst = Math.min(c.bust - m.bust, c.waist - m.waist, c.hip - m.hip);
  const ease = Math.max(c.bust - m.bust, c.waist - m.waist, c.hip - m.hip);
  if (worst < -1) return { label: 'Kekecilan', tone: 'bad', note: `Lingkar ${c.bust - m.bust < -1 ? 'dada' : c.hip - m.hip < -1 ? 'pinggul' : 'pinggang'} lebih besar dari ukuran ${size}.` };
  if (ease <= 4) return { label: 'Pas', tone: 'good', note: `Sesuai ukuran badanmu, dengan ruang gerak ${Math.max(ease, 1)} cm.` };
  if (ease <= 8) return { label: 'Sedikit longgar', tone: 'ok', note: 'Bisa dikecilkan sedikit saat fitting, tanpa biaya.' };
  return { label: 'Longgar', tone: 'warn', note: 'Kemungkinan perlu diubah. Coba ukuran lebih kecil.' };
};
export const bestSize = (m: Measurements | undefined, sizes: Size[]) => {
  if (!m) return undefined;
  return sizes.find((s) => fitFor(m, s)?.tone === 'good') ?? sizes.find((s) => fitFor(m, s)?.tone === 'ok');
};

/** Everything the shopper pays, shown before checkout. Deposit is refunded after the return check. */
export const priceFor = (p: Product, mode: 'rent' | 'buy') => {
  if (mode === 'buy' && p.buy) return { lines: [['Harga beli', p.buy]] as [string, number][], payNow: p.buy, deposit: 0, refundable: 0 };
  const lines: [string, number][] = [['Sewa 5 hari', p.rent], ['Laundry & perawatan', p.laundry], ['Deposit (dikembalikan)', p.deposit]];
  return { lines, payNow: p.rent + p.laundry + p.deposit, deposit: p.deposit, refundable: p.deposit };
};
export const deductionFor = (p: Product, condition: 'good' | 'stain' | 'damage', daysLate: number) =>
  (condition === 'stain' ? 150000 : condition === 'damage' ? Math.round(p.deposit * 0.6) : 0) + Math.max(0, daysLate) * p.lateFee;

export const daysTo = (iso: string) => diffDays(TODAY, iso);
