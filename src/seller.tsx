import { useState, type ReactNode } from 'react';
import { boutiques, SELLER_ID, TODAY, type Category, type GarmentKind, type Order, type Size } from './data';
import { addDays, bulan, clashFor, deductionFor, diffDays, rp, rpShort, tgl } from './logic';
import { useStore } from './store';
import { Garment, Icon, Sheet } from './ui';

const me = boutiques.find((b) => b.id === SELLER_ID)!;

export function SellerShell({ tab, children }: { tab: string; children: ReactNode }) {
  const { db } = useStore();
  const todo = db.orders.filter((o) => mine(db.products, o) && needsAction(o)).length;
  return (
    <div className="seller">
      <aside className="s-side">
        <div className="s-brand"><span className="logo-mark">p</span><b>pinang</b><small>butik</small></div>
        <div className="s-shop"><span className="bq-av">{me.name[0]}</span><div><b>{me.name}</b><span>{me.city}</span></div></div>
        <nav aria-label="Menu butik">
          {[['calendar', 'calendar', 'Kalender ketersediaan', 'Kalender'], ['orders', 'bag', 'Pesanan & pengembalian', 'Pesanan'], ['catalog', 'grid', 'Katalog', 'Katalog']].map(([r, ic, l, sh]) => (
            <a key={r} href={`#/seller/${r}`} className={`s-nav ${tab === r ? 'on' : ''}`} aria-current={tab === r ? 'page' : undefined}><Icon n={ic} s={18} /><span className="nav-long">{l}</span><span className="nav-short">{sh}</span>{r === 'orders' && todo > 0 && <span className="count">{todo}</span>}</a>))}
        </nav>
        <a className="s-switch" href="#/app/home"><Icon n="phone" s={16} /><span className="nav-long">Buka aplikasi pembeli</span><span className="nav-short">App pembeli</span></a>
        <p className="tiny s-foot">Concept project by Raka Ammarputra · data contoh</p>
      </aside>
      <main className="s-main" id="main">{children}</main>
    </div>
  );
}
const mine = (products: { id: string; boutiqueId: string }[], o: Order) => products.find((p) => p.id === o.productId)?.boutiqueId === SELLER_ID;
const needsAction = (o: Order) => (o.status === 'confirmed' && diffDays(TODAY, o.fitting) <= 14) || (o.status === 'picked' && o.returnBy <= addDays(TODAY, 1)) || o.status === 'returned';

/* ---------- Availability calendar ---------- */
export function Calendar() {
  const { db, act } = useStore();
  const [month, setMonth] = useState({ y: 2027, m: 1 });
  const [adding, setAdding] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const items = db.products.filter((p) => p.boutiqueId === SELLER_ID && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  const days = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  const iso = (d: number) => `${month.y}-${String(month.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const shift = (n: number) => setMonth(({ y, m }) => { const t = new Date(Date.UTC(y, m + n, 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() }; });
  const rows = items.flatMap((p) => p.sizes.map((s) => ({ p, s })));
  const inMonth = db.bookings.filter((b) => items.some((p) => p.id === b.productId) && b.end >= iso(1) && b.start <= iso(days));
  const booking = sel ? db.bookings.find((b) => b.id === sel) : undefined;
  return (
    <SellerShell tab="calendar">
      <div className="s-head"><div><h1>Kalender ketersediaan</h1><p className="muted">Pesanan dari aplikasi dan booking offline di satu tempat, jadi tidak ada lagi tanggal bentrok.</p></div>
        <button className="btn-s p" onClick={() => setAdding(true)}><Icon n="plus" s={16} />Booking offline</button></div>
      <div className="cal-bar">
        <div className="month-nav"><button className="icon-btn" aria-label="Bulan sebelumnya" onClick={() => shift(-1)}><Icon n="back" /></button><b>{bulan(month.m)} {month.y}</b><button className="icon-btn" aria-label="Bulan berikutnya" onClick={() => shift(1)}><Icon n="right" /></button></div>
        <div className="legend"><span><i className="lg-app" />Dari aplikasi</span><span><i className="lg-off" />Offline (WA, walk-in)</span><span><i className="lg-buf" />Laundry 1 hari</span></div>
        <label className="cal-search"><Icon n="search" s={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari busana" aria-label="Cari busana di kalender" /></label>
        <span className="muted small">{inMonth.length} booking bulan ini</span>
      </div>
      <div className="cal-wrap">
        <table className="cal" style={{ width: `calc(var(--cal-item) + ${days * 36}px)` }} aria-label={`Ketersediaan ${bulan(month.m)} ${month.y}`}>
          <thead><tr><th className="cal-item">Busana · ukuran</th>{Array.from({ length: days }, (_, i) => { const d = iso(i + 1); const wd = new Date(d + 'T00:00:00Z').getUTCDay(); return <th key={i} className={`${wd === 0 || wd === 6 ? 'wkend' : ''} ${d === TODAY ? 'today' : ''}`}><span>{['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][wd]}</span>{i + 1}</th>; })}</tr></thead>
          <tbody>{rows.map(({ p, s }) => (
            <tr key={p.id + s} className={p.sizes[0] === s ? 'grp-start' : 'grp-rest'}><th className="cal-item" scope="row">{p.sizes[0] === s ? <><Garment p={p} size="thumb" /><span><b>{p.name}</b><span className="tiny muted">Ukuran {s}</span></span></> : <span className="cal-size"><span className="sr-only">{p.name} </span>Ukuran {s}</span>}</th>
              {Array.from({ length: days }, (_, i) => {
                const d = iso(i + 1);
                const b = db.bookings.find((x) => x.productId === p.id && x.size === s && x.start <= d && x.end >= d);
                const buf = !b && db.bookings.some((x) => x.productId === p.id && x.size === s && addDays(x.end, 1) === d);
                const first = b && (b.start === d || i === 0);
                const o = b?.orderId ? db.orders.find((x) => x.id === b.orderId) : undefined;
                return <td key={i} className={b ? `bk ${b.source} ${b.start === d ? 'st' : ''} ${b.end === d ? 'en' : ''}` : buf ? 'buf' : ''}>
                  {b && <button className="bk-btn" aria-label={`${p.name} ${s}: ${o?.buyer ?? b.note ?? 'booking'} ${tgl(b.start, { year: false })}–${tgl(b.end, { year: false })}`} onClick={() => setSel(b.id)}>{first && <span>{o ? o.buyer.split(' ')[0] : b.note?.split(',')[0] ?? 'Offline'}</span>}</button>}</td>;
              })}</tr>))}</tbody>
        </table>
      </div>
      {adding && <OfflineBooking onClose={() => setAdding(false)} />}
      {booking && (() => { const p = db.products.find((x) => x.id === booking.productId)!; const o = booking.orderId ? db.orders.find((x) => x.id === booking.orderId) : undefined; return (
        <Sheet title={p.name} onClose={() => setSel(null)} footer={booking.source === 'offline' ? <button className="btn-s danger" onClick={() => { act({ type: 'REMOVE_BOOKING', id: booking.id }, 'Booking offline dihapus', true); setSel(null); }}>Hapus booking</button> : o ? <a className="btn-s p" href={`#/seller/orders?o=${o.id}`}>Buka pesanan</a> : undefined}>
          <dl className="facts"><dt>Ukuran</dt><dd>{booking.size}</dd><dt>Ambil</dt><dd>{tgl(booking.start, { day: true })}</dd><dt>Kembali</dt><dd>{tgl(booking.end, { day: true })}</dd><dt>Sumber</dt><dd>{booking.source === 'app' ? 'Aplikasi Pinang' : 'Offline'}</dd><dt>{o ? 'Penyewa' : 'Catatan'}</dt><dd>{o ? `${o.buyer} · ${o.phone}` : booking.note ?? '—'}</dd></dl>
        </Sheet>); })()}
    </SellerShell>
  );
}

function OfflineBooking({ onClose }: { onClose: () => void }) {
  const { db, act } = useStore();
  const items = db.products.filter((p) => p.boutiqueId === SELLER_ID);
  const [f, setF] = useState({ productId: items[0].id, size: items[0].sizes[0] as Size, start: '2027-02-12', end: '2027-02-16', note: '' });
  const p = items.find((x) => x.id === f.productId)!;
  const clash = f.start && f.end ? clashFor(db, f.productId, f.size, f.start, f.end) : undefined;
  const clashOrder = clash?.orderId ? db.orders.find((o) => o.id === clash.orderId) : undefined;
  const bad = !f.start || !f.end || f.end < f.start;
  return (
    <Sheet title="Tambah booking offline" onClose={onClose}
      footer={<><button className="btn-s" onClick={onClose}>Batal</button><button className="btn-s p" disabled={bad || !!clash || !f.note.trim()} onClick={() => { act({ type: 'ADD_BOOKING', booking: { productId: f.productId, size: f.size, start: f.start, end: f.end, source: 'offline', note: f.note.trim() } }, 'Booking offline ditambahkan', true); onClose(); }}>Simpan booking</button></>}>
      <p className="small muted">Untuk pelanggan yang pesan lewat WhatsApp atau datang langsung. Tanggal ini langsung tertutup di aplikasi.</p>
      <div className="form">
        <label>Busana<select value={f.productId} onChange={(e) => { const np = items.find((x) => x.id === e.target.value)!; setF({ ...f, productId: np.id, size: np.sizes[0] }); }}>{items.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <div className="form-row"><label>Ukuran<select value={f.size} onChange={(e) => setF({ ...f, size: e.target.value as Size })}>{p.sizes.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Ambil<input type="date" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></label><label>Kembali<input type="date" value={f.end} min={f.start} onChange={(e) => setF({ ...f, end: e.target.value })} /></label></div>
        <label>Nama & kontak pelanggan<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="mis. Ibu Ratna, 0812…" /></label>
      </div>
      {bad ? <div className="callout bad"><Icon n="alert" s={16} /><span>Tanggal kembali harus sesudah tanggal ambil.</span></div>
        : clash ? <div className="callout bad"><Icon n="alert" s={16} /><span><b>Bentrok.</b> {p.name} ukuran {f.size} sudah dipakai {clashOrder ? clashOrder.buyer : clash.note ?? 'booking lain'} ({tgl(clash.start, { year: false })}–{tgl(clash.end, { year: false })}, plus 1 hari laundry). Pilih ukuran atau tanggal lain.</span></div>
          : <div className="callout good"><Icon n="check" s={16} /><span>Tersedia. {diffDays(f.start, f.end) + 1} hari.</span></div>}
    </Sheet>
  );
}

/* ---------- Orders & returns ---------- */
const STATUS: Record<Order['status'], string> = { confirmed: 'Menunggu fitting', fitted: 'Siap diambil', picked: 'Sedang disewa', returned: 'Deposit belum dikembalikan', refunded: 'Selesai', completed: 'Selesai' };
export function SellerOrders({ open }: { open?: string }) {
  const { db, act } = useStore();
  const [tab, setTab] = useState<'Perlu tindakan' | 'Berjalan' | 'Selesai'>('Perlu tindakan');
  const [openId, setOpenId] = useState<string | undefined>(open);
  const list = db.orders.filter((o) => mine(db.products, o));
  const groups = { 'Perlu tindakan': list.filter(needsAction), Berjalan: list.filter((o) => !needsAction(o) && !['refunded', 'completed'].includes(o.status)), Selesai: list.filter((o) => ['refunded', 'completed'].includes(o.status)) };
  const o = openId ? list.find((x) => x.id === openId) : undefined;
  return (
    <SellerShell tab="orders">
      <div className="s-head"><div><h1>Pesanan & pengembalian</h1><p className="muted">Dari konfirmasi sampai deposit kembali, satu urutan untuk setiap pesanan.</p></div></div>
      <div className="s-tabs" role="tablist">{(Object.keys(groups) as (keyof typeof groups)[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} <i>{groups[t].length}</i></button>)}</div>
      <div className="s-card">
        {groups[tab].length === 0 ? <div className="s-empty"><Icon n="check" s={24} /><b>Tidak ada yang perlu ditindak</b><p className="muted small">Pesanan yang butuh fitting, pengambilan, atau cek pengembalian muncul di sini.</p></div> : (
          <table className="s-table"><thead><tr><th>Pesanan</th><th>Busana</th><th>Penyewa</th><th>Acara</th><th>Status</th><th className="r">Dibayar</th></tr></thead>
            <tbody>{groups[tab].sort((a, b) => a.eventDate.localeCompare(b.eventDate)).map((x) => { const p = db.products.find((y) => y.id === x.productId)!; return (
              <tr key={x.id} className="click" onClick={() => setOpenId(x.id)}><td className="mono">{x.id.toUpperCase()}</td><td><span className="inline-item"><Garment p={p} size="thumb" /><span><b>{p.name}</b><span className="tiny muted">Ukuran {x.size} · {x.mode === 'rent' ? 'Sewa' : 'Beli'}</span></span></span></td><td>{x.buyer}</td><td>{tgl(x.eventDate, { year: false })}</td><td><span className={`st-pill s-${x.status}`}>{STATUS[x.status]}</span></td><td className="r">{rpShort(x.paid)}</td></tr>); })}</tbody></table>)}
      </div>
      {o && <OrderSheet o={o} onClose={() => setOpenId(undefined)} act={act} />}
    </SellerShell>
  );
}

function OrderSheet({ o, onClose, act }: { o: Order; onClose: () => void; act: ReturnType<typeof useStore>['act'] }) {
  const { db } = useStore();
  const p = db.products.find((x) => x.id === o.productId)!;
  const [cond, setCond] = useState<'good' | 'stain' | 'damage'>('good');
  const late = Math.max(0, diffDays(o.returnBy, TODAY));
  const [daysLate, setDaysLate] = useState(late);
  const deduction = Math.min(o.deposit, deductionFor(p, cond, daysLate));
  const next = o.status === 'confirmed' ? ['Tandai fitting selesai', 'Fitting selesai'] : o.status === 'fitted' ? [o.mode === 'buy' ? 'Tandai sudah diterima' : 'Tandai sudah diambil', o.mode === 'buy' ? 'Pesanan selesai' : 'Busana diambil'] : null;
  return (
    <Sheet title={`Pesanan ${o.id.toUpperCase()}`} onClose={onClose}
      footer={next ? <button className="btn-s p" onClick={() => act({ type: 'ADVANCE', orderId: o.id }, next[1], true)}>{next[0]}</button>
        : o.status === 'picked' ? <button className="btn-s p" onClick={() => act({ type: 'RETURN_CHECK', orderId: o.id, condition: cond, daysLate }, 'Pengecekan disimpan', true)}>Simpan hasil cek</button>
          : o.status === 'returned' ? <button className="btn-s p" onClick={() => act({ type: 'REFUND', orderId: o.id }, `Deposit ${rp(o.refund ?? 0)} dikembalikan`, true)}>Kembalikan deposit {rp(o.refund ?? 0)}</button> : undefined}>
      <div className="co-item"><Garment p={p} size="thumb" /><div><b>{p.name}</b><span className="small muted">Ukuran {o.size} · {o.mode === 'rent' ? 'Sewa' : 'Beli'}</span><span className="small muted">{o.buyer} · {o.phone}</span></div></div>
      <dl className="facts"><dt>Status</dt><dd><span className={`st-pill s-${o.status}`}>{STATUS[o.status]}</span></dd><dt>Fitting</dt><dd>{tgl(o.fitting, { day: true })}</dd><dt>Ambil</dt><dd>{tgl(o.pickup, { day: true })}</dd><dt>Acara</dt><dd>{tgl(o.eventDate, { day: true })}</dd>{o.mode === 'rent' && <><dt>Kembali</dt><dd>{tgl(o.returnBy, { day: true })}</dd><dt>Deposit</dt><dd>{rp(o.deposit)}</dd></>}</dl>
      {o.status === 'picked' && o.mode === 'rent' && (
        <section className="return-check"><h3>Cek pengembalian</h3>
          <div className="radios">{([['good', 'Baik, bersih', 'Deposit kembali penuh'], ['stain', 'Ada noda ringan', `Potong ${rp(150000)} untuk dry clean khusus`], ['damage', 'Rusak (sobek, payet lepas)', `Potong 60% deposit`]] as const).map(([v, l, n]) => (
            <label key={v} className={`radio ${cond === v ? 'on' : ''}`}><input type="radio" name="cond" checked={cond === v} onChange={() => setCond(v)} /><span><b>{l}</b><span className="tiny muted">{n}</span></span></label>))}</div>
          <label className="inline-field">Terlambat<input type="number" min={0} value={daysLate} onChange={(e) => setDaysLate(Math.max(0, Number(e.target.value)))} />hari × {rp(p.lateFee)}</label>
          <dl className="price"><div><dt>Deposit</dt><dd>{rp(o.deposit)}</dd></div><div><dt>Potongan</dt><dd>−{rp(deduction)}</dd></div><div className="total"><dt>Dikembalikan ke penyewa</dt><dd>{rp(o.deposit - deduction)}</dd></div></dl>
          <p className="tiny muted">Penyewa melihat rincian potongan yang sama di aplikasinya.</p>
        </section>)}
      {o.status === 'returned' && <div className="callout"><Icon n="info" s={16} /><span>Hasil cek: {o.condition === 'good' ? 'baik' : o.condition === 'stain' ? 'noda ringan' : 'rusak'}. Potongan {rp(o.deduction ?? 0)}.</span></div>}
    </Sheet>
  );
}

/* ---------- Catalog ---------- */
export function Catalog() {
  const { db, act } = useStore();
  const [adding, setAdding] = useState(false);
  const items = db.products.filter((p) => p.boutiqueId === SELLER_ID);
  return (
    <SellerShell tab="catalog">
      <div className="s-head"><div><h1>Katalog</h1><p className="muted">{items.length} busana · harga sewa sudah termasuk 5 hari</p></div><button className="btn-s p" onClick={() => setAdding(true)}><Icon n="plus" s={16} />Tambah busana</button></div>
      <div className="cat-grid">{items.map((p) => { const n = db.bookings.filter((b) => b.productId === p.id && b.end >= TODAY).length; return (
        <article key={p.id} className="cat-card"><Garment p={p} /><div className="cat-body"><span className="tiny muted">{p.category} · {p.tradition}</span><b>{p.name}</b><span className="small">Sewa {rp(p.rent)} · deposit {rpShort(p.deposit)}</span><span className="small muted">Ukuran {p.sizes.join(', ')}{p.buy ? ` · dijual ${rpShort(p.buy)}` : ''}</span><span className="tiny chip-mini">{n} booking mendatang</span></div></article>); })}</div>
      {adding && <AddItem onClose={() => setAdding(false)} onSave={(x) => { act({ type: 'ADD_PRODUCT', product: x }, `${x.name} ditambahkan ke katalog`, true); setAdding(false); }} />}
    </SellerShell>
  );
}

type NewItem = Parameters<ReturnType<typeof useStore>['act']>[0] extends infer A ? A extends { type: 'ADD_PRODUCT'; product: infer P } ? P : never : never;
const KIND: Record<Category, GarmentKind> = { Kebaya: 'kebaya', Beskap: 'beskap', Jas: 'jas', Gaun: 'gaun', 'Busana adat': 'adat' };
function AddItem({ onClose, onSave }: { onClose: () => void; onSave: (p: NewItem) => void }) {
  const [f, setF] = useState({ name: '', category: 'Kebaya' as Category, tradition: 'Jawa', color: '#E8D5B9', rent: '', deposit: '', buy: '', sizes: ['M'] as Size[] });
  const valid = f.name.trim().length > 2 && +f.rent >= 100000 && +f.deposit >= 0 && f.sizes.length > 0;
  const preview = { id: 'new', kind: KIND[f.category], color: f.color, accent: '#7A1F2B' };
  return (
    <Sheet title="Tambah busana" onClose={onClose} footer={<><button className="btn-s" onClick={onClose}>Batal</button><button className="btn-s p" disabled={!valid} onClick={() => onSave({ name: f.name.trim(), category: f.category, tradition: f.tradition, boutiqueId: SELLER_ID, kind: KIND[f.category], color: f.color, accent: '#7A1F2B', rent: +f.rent, buy: f.buy ? +f.buy : null, deposit: +f.deposit, laundry: 75000, lateFee: Math.round(+f.rent * 0.15 / 5000) * 5000, sizes: f.sizes, description: 'Busana baru dari ' + me.name + '.', includes: [f.category] })}>Simpan</button></>}>
      <div className="add-grid"><div className="add-prev"><Garment p={preview} /></div>
        <div className="form">
          <label>Nama busana<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="mis. Kebaya Bali Emas" /></label>
          <div className="form-row"><label>Kategori<select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Category })}>{Object.keys(KIND).map((c) => <option key={c}>{c}</option>)}</select></label><label>Adat<input value={f.tradition} onChange={(e) => setF({ ...f, tradition: e.target.value })} /></label><label>Warna<input type="color" value={f.color} onChange={(e) => setF({ ...f, color: e.target.value })} /></label></div>
          <div className="form-row"><label>Harga sewa (Rp)<input inputMode="numeric" value={f.rent} onChange={(e) => setF({ ...f, rent: e.target.value.replace(/\D/g, '') })} placeholder="900000" /></label><label>Deposit (Rp)<input inputMode="numeric" value={f.deposit} onChange={(e) => setF({ ...f, deposit: e.target.value.replace(/\D/g, '') })} placeholder="1000000" /></label><label>Harga jual (opsional)<input inputMode="numeric" value={f.buy} onChange={(e) => setF({ ...f, buy: e.target.value.replace(/\D/g, '') })} /></label></div>
          <fieldset><legend>Ukuran tersedia</legend><div className="size-checks">{(['S', 'M', 'L', 'XL'] as Size[]).map((s) => <label key={s}><input type="checkbox" checked={f.sizes.includes(s)} onChange={() => setF({ ...f, sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s] })} />{s}</label>)}</div></fieldset>
          {f.rent && +f.rent < 100000 && <p className="warn-text small">Harga sewa minimal Rp 100.000.</p>}
          {f.rent && +f.rent >= 100000 && <p className="small muted">Denda terlambat otomatis 15%: {rp(Math.round(+f.rent * 0.15 / 5000) * 5000)}/hari.</p>}
        </div></div>
    </Sheet>
  );
}
