// Pinang data model and sample data. Every boutique, person and price is invented for this concept project.
// Prices are in rupiah. Dates are ISO strings (YYYY-MM-DD). "Today" is fixed so the demo always tells the same story.

export const TODAY = '2026-11-29';

export type Category = 'Kebaya' | 'Beskap' | 'Jas' | 'Gaun' | 'Busana adat';
export type Size = 'S' | 'M' | 'L' | 'XL';
export type GarmentKind = 'kebaya' | 'beskap' | 'jas' | 'gaun' | 'adat';

export interface Measurements { bust: number; waist: number; hip: number; height: number }
export const sizeChart: Record<Size, Omit<Measurements, 'height'>> = {
  S: { bust: 84, waist: 68, hip: 90 }, M: { bust: 90, waist: 74, hip: 96 }, L: { bust: 96, waist: 80, hip: 102 }, XL: { bust: 104, waist: 88, hip: 110 },
};

export interface Boutique { id: string; name: string; city: string; rating: number; since: number }
export interface Product {
  id: string; name: string; category: Category; tradition: string; boutiqueId: string; kind: GarmentKind;
  color: string; accent: string; rent: number; buy: number | null; deposit: number; laundry: number; lateFee: number;
  sizes: Size[]; description: string; includes: string[]; rating: number; reviews: number;
}
export interface Booking { id: string; productId: string; size: Size; start: string; end: string; source: 'app' | 'offline'; orderId?: string; note?: string }
export type OrderStatus = 'confirmed' | 'fitted' | 'picked' | 'returned' | 'refunded' | 'completed';
export interface Order {
  id: string; productId: string; size: Size; mode: 'rent' | 'buy'; eventDate: string; fitting: string; pickup: string; returnBy: string;
  buyer: string; phone: string; status: OrderStatus; createdAt: string; paid: number; deposit: number;
  condition?: 'good' | 'stain' | 'damage'; deduction?: number; refund?: number;
}
export interface Profile { onboarded: boolean; name: string; role: 'Pengantin' | 'Keluarga' | 'Tamu'; eventDate: string; city: string; measurements?: Measurements }
export interface Db { products: Product[]; bookings: Booking[]; orders: Order[]; profile: Profile; favorites: string[]; seq: number }

export const SELLER_ID = 'b1';
export const boutiques: Boutique[] = [
  { id: 'b1', name: 'Sanggar Ayu', city: 'Jakarta Selatan', rating: 4.9, since: 2014 },
  { id: 'b2', name: 'Rumah Beskap Pak Darmo', city: 'Jakarta Timur', rating: 4.8, since: 2009 },
  { id: 'b3', name: 'Lumière Bridal', city: 'Jakarta Pusat', rating: 4.7, since: 2019 },
];

const P = (id: string, name: string, category: Category, tradition: string, boutiqueId: string, kind: GarmentKind, color: string, accent: string, rent: number, buy: number | null, deposit: number, sizes: Size[], description: string, includes: string[], rating: number, reviews: number): Product =>
  ({ id, name, category, tradition, boutiqueId, kind, color, accent, rent, buy, deposit, laundry: 75000, lateFee: Math.round(rent * 0.15 / 5000) * 5000, sizes, description, includes, rating, reviews });

const products: Product[] = [
  P('kebaya-kartini-ivory', 'Kebaya Kartini Ivory', 'Kebaya', 'Jawa', 'b1', 'kebaya', '#F3E9D8', '#B08D57', 1250000, 6500000, 1500000, ['S', 'M', 'L'], 'Kebaya brokat ivory dengan payet tangan dan kain batik sidomukti. Cocok untuk akad dan resepsi adat Jawa.', ['Kebaya', 'Kain batik', 'Selendang'], 4.9, 38),
  P('kebaya-sunda-siger', 'Kebaya Sunda Siger Putih', 'Kebaya', 'Sunda', 'b1', 'kebaya', '#FAF6EE', '#C9A96E', 1400000, null, 1500000, ['S', 'M', 'L', 'XL'], 'Kebaya putih model Sunda Siger dengan bordir benang emas. Siger tersedia terpisah.', ['Kebaya', 'Kain', 'Bros'], 4.8, 21),
  P('kebaya-encim-merah', 'Kebaya Encim Merah Bata', 'Kebaya', 'Betawi', 'b1', 'kebaya', '#B5453A', '#F2D3A2', 650000, 2400000, 750000, ['S', 'M', 'L', 'XL'], 'Kebaya encim bordir untuk keluarga pengantin dan seragam ibu-ibu. Tersedia 12 potong.', ['Kebaya', 'Kain sarung'], 4.7, 64),
  P('baju-bodo-hijau', 'Baju Bodo Hijau Zamrud', 'Busana adat', 'Bugis', 'b1', 'adat', '#2F6B57', '#E3C179', 900000, null, 1000000, ['S', 'M', 'L'], 'Baju bodo transparan dengan lipa sabbe sutra. Aksesori lengkap dari sanggar.', ['Baju bodo', 'Lipa sabbe', 'Aksesori'], 4.9, 17),
  P('gaun-akad-sage', 'Gaun Akad Sage', 'Gaun', 'Modern', 'b1', 'gaun', '#C5CDB5', '#8A9A7B', 1600000, 8500000, 2000000, ['S', 'M', 'L'], 'Gaun akad modest warna sage dengan lengan panjang dan ekor pendek.', ['Gaun', 'Inner', 'Veil'], 4.8, 26),
  P('beskap-landung-hitam', 'Beskap Landung Hitam', 'Beskap', 'Jawa', 'b1', 'beskap', '#2B2524', '#C9A96E', 850000, 3200000, 1000000, ['M', 'L', 'XL'], 'Beskap landung beludru hitam dengan kancing kuningan. Berpasangan dengan Kebaya Kartini Ivory.', ['Beskap', 'Jarik', 'Blangkon'], 4.8, 30),
  P('beskap-putih-akad', 'Beskap Putih Akad', 'Beskap', 'Jawa', 'b2', 'beskap', '#F4F0E6', '#B08D57', 750000, 2800000, 900000, ['M', 'L', 'XL'], 'Beskap putih bersih untuk akad, kain jarik parang, blangkon gaya Solo.', ['Beskap', 'Jarik', 'Blangkon', 'Keris replika'], 4.9, 52),
  P('jas-navy-slim', 'Jas Navy Slim Fit', 'Jas', 'Modern', 'b2', 'jas', '#22304A', '#D9D4C7', 550000, 2900000, 700000, ['S', 'M', 'L', 'XL'], 'Jas wol navy potongan slim, lengkap dengan celana dan dasi kupu-kupu.', ['Jas', 'Celana', 'Dasi'], 4.7, 81),
  P('jas-ivory-wedding', 'Jas Ivory Wedding', 'Jas', 'Modern', 'b2', 'jas', '#EFE7D6', '#7A1F2B', 650000, 3400000, 800000, ['M', 'L'], 'Jas ivory untuk resepsi modern, rompi dan saputangan senada.', ['Jas', 'Rompi', 'Celana'], 4.6, 19),
  P('teluk-belanga-songket', 'Teluk Belanga Songket', 'Busana adat', 'Melayu', 'b2', 'adat', '#7A1F2B', '#E3C179', 800000, null, 900000, ['M', 'L', 'XL'], 'Baju teluk belanga dengan kain songket Palembang untuk pengantin pria.', ['Baju', 'Celana', 'Songket', 'Tanjak'], 4.8, 14),
  P('gaun-ballgown-champagne', 'Gaun Ballgown Champagne', 'Gaun', 'Modern', 'b3', 'gaun', '#E8D5B9', '#B08D57', 2800000, 14500000, 3000000, ['S', 'M'], 'Ballgown tulle champagne dengan korset dan ekor 1,5 meter.', ['Gaun', 'Petticoat', 'Veil'], 4.9, 33),
  P('gaun-mermaid-putih', 'Gaun Mermaid Putih', 'Gaun', 'Modern', 'b3', 'gaun', '#FBFAF7', '#C9C1B4', 2400000, 12000000, 2500000, ['S', 'M', 'L'], 'Gaun mermaid satin putih dengan punggung renda.', ['Gaun', 'Veil'], 4.7, 22),
  P('bundo-kanduang', 'Busana Bundo Kanduang', 'Busana adat', 'Minang', 'b3', 'adat', '#8E1F2F', '#E3C179', 1800000, null, 2000000, ['S', 'M', 'L'], 'Baju kurung beludru merah dengan tengkuluk tanduk dan songket Pandai Sikek.', ['Baju kurung', 'Songket', 'Tengkuluk'], 4.9, 11),
  P('kebaya-modern-dusty', 'Kebaya Modern Dusty Pink', 'Kebaya', 'Modern', 'b3', 'kebaya', '#D9AFA8', '#8E5B57', 950000, 4800000, 1000000, ['S', 'M', 'L'], 'Kebaya kutubaru modern dengan rok plisket. Untuk lamaran atau resepsi intimate.', ['Kebaya', 'Rok plisket'], 4.6, 40),
];

export const seed = (): Db => ({
  seq: 300,
  products,
  favorites: [],
  profile: { onboarded: false, name: 'Nadia', role: 'Pengantin', eventDate: '2027-02-14', city: 'Jakarta' },
  bookings: [
    // Feb 2027 is busy wedding season. Some dates are already taken, so availability matters.
    { id: 'k1', productId: 'kebaya-kartini-ivory', size: 'M', start: '2027-02-11', end: '2027-02-16', source: 'app', orderId: 'o101' },
    { id: 'k2', productId: 'kebaya-kartini-ivory', size: 'S', start: '2027-02-03', end: '2027-02-08', source: 'offline', note: 'Ibu Ratna, via WhatsApp' },
    { id: 'k3', productId: 'gaun-akad-sage', size: 'M', start: '2027-02-12', end: '2027-02-16', source: 'offline', note: 'Walk-in, DP tunai' },
    { id: 'k4', productId: 'beskap-landung-hitam', size: 'L', start: '2027-02-11', end: '2027-02-16', source: 'app', orderId: 'o101b' },
    { id: 'k5', productId: 'baju-bodo-hijau', size: 'M', start: '2027-02-19', end: '2027-02-23', source: 'app', orderId: 'o102' },
    { id: 'k6', productId: 'kebaya-encim-merah', size: 'L', start: '2027-02-06', end: '2027-02-10', source: 'app', orderId: 'o103' },
    { id: 'k7', productId: 'kebaya-sunda-siger', size: 'M', start: '2027-01-28', end: '2027-02-02', source: 'offline', note: 'Keluarga Sutisna' },
    { id: 'k8', productId: 'gaun-ballgown-champagne', size: 'S', start: '2027-02-11', end: '2027-02-16', source: 'app' },
    { id: 'k9', productId: 'jas-navy-slim', size: 'L', start: '2027-02-12', end: '2027-02-16', source: 'app' },
    { id: 'k10', productId: 'kebaya-encim-merah', size: 'M', start: '2026-11-26', end: '2026-11-30', source: 'app', orderId: 'o099' },
  ],
  orders: [
    { id: 'o101', productId: 'kebaya-kartini-ivory', size: 'M', mode: 'rent', eventDate: '2027-02-13', fitting: '2027-01-30', pickup: '2027-02-11', returnBy: '2027-02-16', buyer: 'Laras Wibowo', phone: '0812-xxxx-2210', status: 'confirmed', createdAt: '2026-11-20', paid: 2750000, deposit: 1500000 },
    { id: 'o101b', productId: 'beskap-landung-hitam', size: 'L', mode: 'rent', eventDate: '2027-02-13', fitting: '2027-01-30', pickup: '2027-02-11', returnBy: '2027-02-16', buyer: 'Laras Wibowo', phone: '0812-xxxx-2210', status: 'confirmed', createdAt: '2026-11-20', paid: 1850000, deposit: 1000000 },
    { id: 'o102', productId: 'baju-bodo-hijau', size: 'M', mode: 'rent', eventDate: '2027-02-21', fitting: '2027-02-06', pickup: '2027-02-19', returnBy: '2027-02-23', buyer: 'Andi Tenri', phone: '0813-xxxx-7781', status: 'confirmed', createdAt: '2026-11-24', paid: 1900000, deposit: 1000000 },
    { id: 'o103', productId: 'kebaya-encim-merah', size: 'L', mode: 'rent', eventDate: '2027-02-08', fitting: '2027-01-25', pickup: '2027-02-06', returnBy: '2027-02-10', buyer: 'Siti Rahma', phone: '0857-xxxx-4410', status: 'confirmed', createdAt: '2026-11-27', paid: 1400000, deposit: 750000 },
    { id: 'o099', productId: 'kebaya-encim-merah', size: 'M', mode: 'rent', eventDate: '2026-11-28', fitting: '2026-11-14', pickup: '2026-11-26', returnBy: '2026-11-30', buyer: 'Dewi Kartika', phone: '0821-xxxx-9032', status: 'picked', createdAt: '2026-11-02', paid: 1400000, deposit: 750000 },
  ],
});
