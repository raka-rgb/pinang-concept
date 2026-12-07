import { useMemo, useState, type ReactNode } from 'react';
import { boutiques, sizeChart, TODAY, type Category, type Measurements, type Order, type Product, type Size } from './data';
import { bestSize, daysTo, fitFor, freeSizes, isFree, priceFor, rentalWindow, rp, rpShort, tgl } from './logic';
import { go, useStore } from './store';
import { Garment, Icon, Stars } from './ui';
import { CountUp } from './count';

const CATS: Category[] = ['Kebaya', 'Beskap', 'Jas', 'Gaun', 'Busana adat'];
const boutique = (id: string) => boutiques.find((b) => b.id === id)!;

/* ---------- Shell: phone frame on desktop, full screen on phones ---------- */
export function ShopperShell({ tab, children, bare }: { tab?: string; children: ReactNode; bare?: boolean }) {
  return (
    <div className="stage">
      <aside className="stage-note">
        <a className="back-link" href="#/"><Icon n="back" s={16} />Pinang</a>
        <h2>Aplikasi pembeli</h2>
        <p>Sewa atau beli busana pernikahan, mulai dari tanggal acara. Semua yang kamu pesan di sini langsung muncul di <a href="#/seller/calendar">dashboard butik</a>.</p>
        <ul className="tips"><li>Ganti tanggal acara di Profil untuk melihat ketersediaan berubah.</li><li>Isi ukuran badan untuk melihat label “Pas” di setiap busana.</li><li>Ukuran M Kebaya Kartini sudah dipesan untuk 14 Feb. Coba lihat.</li></ul>
        <p className="tiny">Concept project by Raka Ammarputra · data contoh</p>
      </aside>
      <div className="phone">
        <div className="phone-bar"><span>9:41</span><span className="phone-notch" /><span>5G ▮</span></div>
        <div className="phone-scroll">{children}</div>
        {!bare && (
          <nav className="tabbar" aria-label="Menu aplikasi">
            {[['home', 'home', 'Beranda'], ['search', 'search', 'Cari'], ['saved', 'heart', 'Tersimpan'], ['orders', 'bag', 'Pesanan'], ['profile', 'user', 'Profil']].map(([r, ic, l]) => (
              <a key={r} href={`#/app/${r}`} className={tab === r ? 'on' : ''} aria-current={tab === r ? 'page' : undefined}><Icon n={ic} s={22} /><span>{l}</span></a>))}
          </nav>)}
      </div>
    </div>
  );
}

const Top = ({ title, back, right }: { title?: string; back?: string; right?: ReactNode }) => (
  <header className="ap-top">{back ? <a className="icon-btn" href={back} aria-label="Kembali"><Icon n="back" /></a> : <span className="ap-brand">pinang</span>}{title && <h1 className="ap-title">{title}</h1>}<span className="ap-right">{right}</span></header>
);

/* ---------- Onboarding ---------- */
export function Onboarding() {
  const { db, act } = useStore();
  const [step, setStep] = useState(0);
  const [date, setDate] = useState(db.profile.eventDate);
  const [role, setRole] = useState(db.profile.role);
  const [name, setName] = useState(db.profile.name);
  const tooSoon = date < rentalWindow(TODAY).returnBy || daysTo(date) < 7;
  return (
    <div className="onb">
      {step === 0 && <>
        <div className="onb-art"><Garment p={{ id: 'x', kind: 'kebaya', color: '#F3E9D8', accent: '#7A1F2B' }} size="hero" /></div>
        <p className="eyebrow-serif">Selamat datang di</p><h1 className="onb-h">pinang</h1>
        <p className="onb-p">Sewa atau beli kebaya, beskap, jas dan busana adat untuk hari pernikahanmu. Kami tunjukkan hanya yang tersedia di tanggal acaramu.</p>
        <button className="cta" onClick={() => setStep(1)}>Mulai</button>
      </>}
      {step === 1 && <>
        <p className="step-n">Langkah 1 dari 2</p><h1 className="onb-h sm">Kapan acaranya?</h1>
        <p className="onb-p">Kami pakai tanggal ini untuk jadwal fitting, ambil dan kembali, dan untuk menyembunyikan busana yang sudah dipesan orang lain.</p>
        <label className="field">Nama panggilan<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="field">Tanggal acara<input type="date" value={date} min={TODAY} onChange={(e) => setDate(e.target.value)} /></label>
        {tooSoon ? <p className="warn-text"><Icon n="alert" s={16} />Butuh minimal 7 hari untuk fitting dan penyesuaian.</p> : <p className="help">Fitting {tgl(rentalWindow(date).fitting, { year: false })} · ambil {tgl(rentalWindow(date).pickup, { year: false })} · kembali {tgl(rentalWindow(date).returnBy, { year: false })}</p>}
        <fieldset className="field"><legend>Kamu sebagai</legend><div className="seg-pills">{(['Pengantin', 'Keluarga', 'Tamu'] as const).map((r) => <button key={r} type="button" aria-pressed={role === r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{r}</button>)}</div></fieldset>
        <button className="cta" disabled={tooSoon || !name.trim()} onClick={() => setStep(2)}>Lanjut</button>
      </>}
      {step === 2 && <>
        <p className="step-n">Langkah 2 dari 2</p><h1 className="onb-h sm">Ukuran badan</h1>
        <p className="onb-p">Opsional, tapi membantu: kami beri label “Pas” atau “Kekecilan” di setiap busana. Bisa diisi nanti.</p>
        <MeasureForm onSave={(m) => { act({ type: 'SET_MEASUREMENTS', m }); act({ type: 'ONBOARD', profile: { eventDate: date, role, name: name.trim() } }); go('#/app/home'); }} cta="Simpan & mulai" />
        <button className="ghost" onClick={() => { act({ type: 'ONBOARD', profile: { eventDate: date, role, name: name.trim() } }); go('#/app/home'); }}>Lewati dulu</button>
      </>}
    </div>
  );
}

function MeasureForm({ onSave, cta, initial }: { onSave: (m: Measurements) => void; cta: string; initial?: Measurements }) {
  const [m, setM] = useState({ bust: String(initial?.bust ?? ''), waist: String(initial?.waist ?? ''), hip: String(initial?.hip ?? ''), height: String(initial?.height ?? '') });
  const num = (k: keyof typeof m) => Number(m[k]);
  const valid = (['bust', 'waist', 'hip'] as const).every((k) => num(k) >= 60 && num(k) <= 140) && num('height') >= 130 && num('height') <= 200;
  const parsed = valid ? { bust: num('bust'), waist: num('waist'), hip: num('hip'), height: num('height') } : undefined;
  const rec = parsed ? bestSize(parsed, ['S', 'M', 'L', 'XL']) : undefined;
  return (
    <form className="measure" onSubmit={(e) => { e.preventDefault(); if (parsed) onSave(parsed); }}>
      <div className="measure-grid">
        {([['bust', 'Lingkar dada'], ['waist', 'Lingkar pinggang'], ['hip', 'Lingkar pinggul'], ['height', 'Tinggi badan']] as const).map(([k, l]) => (
          <label key={k} className="field">{l}<span className="unit-input"><input inputMode="numeric" value={m[k]} onChange={(e) => setM({ ...m, [k]: e.target.value.replace(/\D/g, '').slice(0, 3) })} placeholder={k === 'height' ? '160' : '88'} /><span>cm</span></span></label>))}
      </div>
      {rec ? <div className="callout good"><Icon n="sparkle" s={16} />Ukuran yang paling pas: <b>{rec}</b></div> : <p className="help">Ukur di atas pakaian tipis. Tinggi 130–200 cm, lingkar 60–140 cm.</p>}
      <button className="cta" type="submit" disabled={!valid}>{cta}</button>
    </form>
  );
}

/* ---------- Home ---------- */
export function Home() {
  const { db } = useStore();
  const { profile } = db;
  const free = db.products.filter((p) => freeSizes(db, p, profile.eventDate).length > 0);
  const days = daysTo(profile.eventDate);
  const family = db.products.filter((p) => p.rent < 900000);
  return (
    <ShopperShell tab="home">
      <Top right={<a className="icon-btn" href="#/app/saved" aria-label="Tersimpan"><Icon n="heart" /></a>} />
      <section className="pad">
        <p className="hello">Halo, {profile.name}</p>
        <a className="event-card" href="#/app/profile" aria-label={`Acaramu: ${tgl(profile.eventDate, { day: true })} di ${profile.city}, ${days} hari lagi. Ubah di Profil.`}>
          <img className="ev-couple" src={`${import.meta.env.BASE_URL}characters/couple-wedding.webp`} alt="" width={263} height={520} />
          <span className="ev-label">Acaramu</span>
          <span className="ev-days"><b><CountUp text={String(days)} ms={1100} /></b> hari lagi</span>
          <span className="ev-date">{tgl(profile.eventDate, { day: true })}<br />{profile.city}</span>
        </a>
        <a className="search-pill" href="#/app/search"><Icon n="search" s={18} />Cari kebaya, beskap, jas…</a>
      </section>
      <section className="pad"><div className="chips scroll-x">{CATS.map((c) => <a key={c} className="chip" href={`#/app/search?cat=${encodeURIComponent(c)}`}>{c}</a>)}</div></section>
      <Rail title={`Tersedia ${tgl(profile.eventDate, { year: false })}`} sub={`${free.length} busana bisa disewa di tanggalmu`} items={free.slice(0, 6)} href="#/app/search" />
      {!profile.measurements && <section className="pad"><a className="callout cta-callout" href="#/app/size"><Icon n="ruler" s={18} /><span><b>Isi ukuran badanmu</b><br />Lihat label “Pas” di setiap busana, tanpa coba satu per satu.</span><Icon n="right" s={16} /></a></section>}
      <Rail title="Untuk keluarga & seragam" sub="Di bawah Rp 900 rb untuk sewa 5 hari" items={family} href="#/app/search?max=900000" />
      <section className="pad"><h2 className="sec-h">Butik di Jakarta</h2>
        {boutiques.map((b) => <div key={b.id} className="boutique"><span className="bq-av">{b.name[0]}</span><div><b>{b.name}</b><span className="small muted">{b.city} · sejak {b.since}</span></div><Stars r={b.rating} n={db.products.filter((p) => p.boutiqueId === b.id).reduce((s, p) => s + p.reviews, 0)} /></div>)}
      </section>
    </ShopperShell>
  );
}

function Rail({ title, sub, items, href }: { title: string; sub: string; items: Product[]; href: string }) {
  return (
    <section className="rail"><div className="pad rail-hd"><div><h2 className="sec-h">{title}</h2><p className="small muted">{sub}</p></div><a className="link" href={href}>Lihat semua</a></div>
      <div className="rail-row scroll-x">{items.map((p) => <ProductCard key={p.id} p={p} compact />)}</div></section>
  );
}

function ProductCard({ p, compact }: { p: Product; compact?: boolean }) {
  const { db } = useStore();
  const sizes = freeSizes(db, p, db.profile.eventDate);
  const rec = bestSize(db.profile.measurements, sizes);
  return (
    <a className={`pcard ${compact ? 'compact' : ''} ${sizes.length ? '' : 'off'}`} href={`#/app/product/${p.id}`}>
      <Garment p={p} />
      {db.favorites.includes(p.id) && <span className="fav-dot" aria-label="Tersimpan"><Icon n="heart" s={14} /></span>}
      <div className="pcard-body">
        <span className="tiny muted">{p.category} · {p.tradition}</span>
        <b className="pcard-name">{p.name}</b>
        <span className="pcard-price">Sewa {rpShort(p.rent)}{p.buy ? <span className="muted"> · bisa dibeli</span> : null}</span>
        {sizes.length ? <span className="avail ok">{rec ? `Ukuran ${rec} pas untukmu` : `Tersedia: ${sizes.join(', ')}`}</span> : <span className="avail no">Penuh di tanggalmu</span>}
      </div>
    </a>
  );
}

/* ---------- Search ---------- */
export function Search({ query }: { query: URLSearchParams }) {
  const { db } = useStore();
  const [cat, setCat] = useState<Category | 'Semua'>((query.get('cat') as Category) ?? 'Semua');
  const [mode, setMode] = useState<'Sewa' | 'Beli'>('Sewa');
  const [onlyFree, setOnlyFree] = useState(true);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'cocok' | 'murah' | 'rating'>('cocok');
  const max = Number(query.get('max') ?? 0);
  const items = useMemo(() => db.products
    .filter((p) => (cat === 'Semua' || p.category === cat) && (mode === 'Sewa' || p.buy) && (!max || p.rent <= max))
    .filter((p) => !q || `${p.name} ${p.tradition} ${p.category}`.toLowerCase().includes(q.toLowerCase()))
    // Buying is not tied to the event date (PRD F11), so the date filter only applies to renting.
    .filter((p) => mode === 'Beli' || !onlyFree || freeSizes(db, p, db.profile.eventDate).length > 0)
    .sort((a, b) => sort === 'murah' ? (mode === 'Beli' ? (a.buy ?? 0) - (b.buy ?? 0) : a.rent - b.rent) : sort === 'rating' ? b.rating - a.rating
      : Number(!!bestSize(db.profile.measurements, freeSizes(db, b, db.profile.eventDate))) - Number(!!bestSize(db.profile.measurements, freeSizes(db, a, db.profile.eventDate)))), [db, cat, mode, onlyFree, q, sort, max]);
  const hidden = db.products.filter((p) => (cat === 'Semua' || p.category === cat) && freeSizes(db, p, db.profile.eventDate).length === 0).length;
  return (
    <ShopperShell tab="search">
      <Top title="Cari busana" />
      <div className="pad stack-sm">
        <label className="search-pill input"><Icon n="search" s={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nama, adat, atau jenis" aria-label="Cari" /></label>
        <div className="seg-pills full">{(['Sewa', 'Beli'] as const).map((m) => <button key={m} aria-pressed={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m}</button>)}</div>
        <div className="chips scroll-x">{(['Semua', ...CATS] as const).map((c) => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div>
        <div className="filter-row">{mode === 'Sewa' ? <label className="switch"><input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} /><span />Tersedia {tgl(db.profile.eventDate, { year: false, short: true })}</label> : <span className="small muted">Beli tidak terikat tanggal acara</span>}
          <label className="sort">Urutkan<select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="cocok">Paling cocok</option><option value="murah">Termurah</option><option value="rating">Rating</option></select></label></div>
        {mode === 'Sewa' && onlyFree && hidden > 0 && <p className="small muted">{hidden} busana disembunyikan karena sudah dipesan di tanggalmu.</p>}
      </div>
      {items.length === 0 ? <div className="empty-ap"><Icon n="search" s={28} /><b>Belum ada yang cocok</b><p className="small muted">Coba kategori lain, atau matikan filter tanggal untuk melihat semuanya.</p><button className="ghost" onClick={() => { setCat('Semua'); setOnlyFree(false); setQ(''); }}>Reset filter</button></div>
        : <div className="grid2 pad">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </ShopperShell>
  );
}

/* ---------- Product ---------- */
export function ProductPage({ id }: { id: string }) {
  const { db, act } = useStore();
  const p = db.products.find((x) => x.id === id);
  const m = db.profile.measurements;
  const free = p ? freeSizes(db, p, db.profile.eventDate) : [];
  const [size, setSize] = useState<Size | undefined>(() => (p ? bestSize(m, free) ?? free[0] : undefined));
  const [mode, setMode] = useState<'rent' | 'buy'>('rent');
  const [showPrice, setShowPrice] = useState(false);
  if (!p) return <ShopperShell><Top back="#/app/home" title="Tidak ditemukan" /></ShopperShell>;
  const b = boutique(p.boutiqueId);
  const w = rentalWindow(db.profile.eventDate);
  const fit = size ? fitFor(m, size) : null;
  const price = priceFor(p, mode);
  const fav = db.favorites.includes(p.id);
  const canOrder = !!size && (mode === 'buy' || isFree(db, p.id, size, db.profile.eventDate));
  return (
    <ShopperShell bare>
      <div className="pdp-hero"><Garment p={p} size="hero" />
        <a className="icon-btn float l" href="#/app/search" aria-label="Kembali"><Icon n="back" /></a>
        <button className={`icon-btn float r ${fav ? 'faved' : ''}`} aria-pressed={fav} aria-label={fav ? 'Hapus dari tersimpan' : 'Simpan'} onClick={() => act({ type: 'TOGGLE_FAV', id: p.id }, fav ? 'Dihapus dari tersimpan' : 'Disimpan')}><Icon n="heart" /></button></div>
      <div className="pad stack">
        <div><span className="tiny-cap">{p.category} · {p.tradition}</span><h1 className="pdp-name">{p.name}</h1><div className="row-between"><span className="small"><Icon n="store" s={14} /> {b.name} · {b.city}</span><Stars r={p.rating} n={p.reviews} /></div></div>
        {p.buy && <div className="seg-pills full">{(['rent', 'buy'] as const).map((x) => <button key={x} aria-pressed={mode === x} className={mode === x ? 'on' : ''} onClick={() => setMode(x)}>{x === 'rent' ? `Sewa · ${rpShort(p.rent)}` : `Beli · ${rpShort(p.buy!)}`}</button>)}</div>}
        <section aria-labelledby="sz"><div className="row-between"><h2 id="sz" className="sec-h sm">Ukuran</h2><a className="link" href="#/app/size">{m ? 'Ubah ukuran badan' : 'Isi ukuran badan'}</a></div>
          <div className="sizes" role="radiogroup" aria-label="Pilih ukuran">{p.sizes.map((s) => {
            const ok = mode === 'buy' || free.includes(s); const f = fitFor(m, s);
            return <button key={s} role="radio" aria-checked={size === s} className={`size ${size === s ? 'on' : ''} ${ok ? '' : 'taken'}`} onClick={() => setSize(s)}><b>{s}</b><span>{!ok ? 'Dipesan' : f ? f.label : `${sizeChart[s].bust} cm`}</span></button>;
          })}</div>
          {size && !(mode === 'buy' || free.includes(size)) && <div className="callout bad"><Icon n="calendar" s={16} /><span>Ukuran {size} sudah dipesan orang lain sekitar {tgl(db.profile.eventDate, { year: false })}. {free.length ? `Ukuran ${free.join(', ')} masih tersedia.` : 'Coba busana lain atau ubah tanggal.'}</span></div>}
          {size && fit && (mode === 'buy' || free.includes(size)) && <div className={`callout ${fit.tone}`}><Icon n="ruler" s={16} /><span><b>{fit.label}.</b> {fit.note}</span></div>}
        </section>
        {mode === 'rent' && <section aria-labelledby="jd"><h2 id="jd" className="sec-h sm">Jadwal untuk acaramu</h2>
          <ol className="sched">{[['Fitting di butik', w.fitting, 'Penyesuaian kecil gratis'], ['Ambil busana', w.pickup, 'H-2, di butik atau kurir'], ['Hari acara', db.profile.eventDate, ''], ['Kembalikan', w.returnBy, 'H+2, sebelum pukul 17.00']].map(([l, d, n]) => <li key={l}><span className="dot" /><div><b>{l}</b><span className="small muted">{tgl(d, { day: true, year: false })}{n ? ` · ${n}` : ''}</span></div></li>)}</ol></section>}
        <section aria-labelledby="bi"><button className="row-between price-toggle" aria-expanded={showPrice} onClick={() => setShowPrice(!showPrice)}><h2 id="bi" className="sec-h sm">Rincian biaya</h2><span className="small">{rp(price.payNow)} <Icon n={showPrice ? 'back' : 'right'} s={14} className={showPrice ? 'rot' : ''} /></span></button>
          {showPrice && <dl className="price">{price.lines.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{rp(v)}</dd></div>)}{mode === 'rent' && <div className="note-line"><dt>Denda terlambat</dt><dd>{rp(p.lateFee)} / hari</dd></div>}<div className="total"><dt>Dibayar sekarang</dt><dd>{rp(price.payNow)}</dd></div></dl>}
          {mode === 'rent' && <p className="small muted"><Icon n="shield" s={14} /> Deposit {rp(p.deposit)} kembali penuh jika busana dikembalikan tepat waktu dan bersih.</p>}</section>
        <section><h2 className="sec-h sm">Termasuk</h2><div className="chips wrap">{p.includes.map((x) => <span key={x} className="chip static">{x}</span>)}</div><p className="desc">{p.description}</p></section>
      </div>
      <div className="sticky-cta"><div><span className="tiny muted">{mode === 'rent' ? 'Bayar sekarang' : 'Harga'}</span><b>{rp(price.payNow)}</b></div>
        <button className="cta" disabled={!canOrder} onClick={() => size && go(`#/app/checkout/${p.id}/${size}/${mode}`)}>{!size ? 'Pilih ukuran' : canOrder ? (mode === 'rent' ? 'Sewa ukuran ' + size : 'Beli ukuran ' + size) : 'Ukuran tidak tersedia'}</button></div>
    </ShopperShell>
  );
}

/* ---------- Size guide ---------- */
export function SizeGuide() {
  const { db, act } = useStore();
  const m = db.profile.measurements;
  return (
    <ShopperShell tab="profile">
      <Top back="#/app/profile" title="Ukuran badan" />
      <div className="pad stack">
        <p className="small muted">Satu kali isi, dipakai untuk semua busana. Ukuran ini tidak dibagikan ke butik sampai kamu memesan.</p>
        <MeasureForm initial={m} cta="Simpan ukuran" onSave={(x) => { act({ type: "SET_MEASUREMENTS", m: x }, "Ukuran badan disimpan"); history.back(); }} />
        <table className="chart"><caption className="sec-h sm">Tabel ukuran butik (cm)</caption><thead><tr><th>Ukuran</th><th>Dada</th><th>Pinggang</th><th>Pinggul</th>{m && <th>Untukmu</th>}</tr></thead>
          <tbody>{(Object.keys(sizeChart) as Size[]).map((s) => { const f = fitFor(m, s); return <tr key={s}><td><b>{s}</b></td><td>{sizeChart[s].bust}</td><td>{sizeChart[s].waist}</td><td>{sizeChart[s].hip}</td>{m && <td className={`fit-${f?.tone}`}>{f?.label}</td>}</tr>; })}</tbody></table>
      </div>
    </ShopperShell>
  );
}

/* ---------- Checkout ---------- */
export function Checkout({ id, size, mode }: { id: string; size: Size; mode: 'rent' | 'buy' }) {
  const { db, act } = useStore();
  const p = db.products.find((x) => x.id === id)!;
  const [pay, setPay] = useState('va-bca');
  const [agree, setAgree] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const price = priceFor(p, mode);
  const w = rentalWindow(db.profile.eventDate);
  const stillFree = mode === 'buy' || isFree(db, p.id, size, db.profile.eventDate);
  if (done) {
    return (
      <ShopperShell bare>
        <div className="success pad"><img className="success-char" src={`${import.meta.env.BASE_URL}characters/sari-bouquet.webp`} alt="" width={210} height={520} /><h1 className="onb-h sm">Pesanan dikonfirmasi</h1>
          <p className="onb-p">{p.name} ukuran {size} sudah dikunci untuk {tgl(db.profile.eventDate)}. {boutique(p.boutiqueId).name} melihat pesananmu sekarang.</p>
          {mode === 'rent' && <div className="callout good"><Icon n="calendar" s={16} /><span>Fitting {tgl(w.fitting, { day: true })}. Kami ingatkan H-1.</span></div>}
          <a className="cta" href={`#/app/order/${done}`}>Lihat pesanan</a><a className="ghost" href="#/seller/calendar">Lihat dari sisi butik <Icon n="right" s={16} /></a></div>
      </ShopperShell>
    );
  }
  return (
    <ShopperShell bare>
      <Top back={`#/app/product/${p.id}`} title="Checkout" />
      <div className="pad stack">
        <div className="co-item"><Garment p={p} size="thumb" /><div><b>{p.name}</b><span className="small muted">Ukuran {size} · {mode === 'rent' ? 'Sewa 5 hari' : 'Beli'}</span><span className="small muted">{boutique(p.boutiqueId).name}</span></div></div>
        {mode === 'rent' && <section><h2 className="sec-h sm">Jadwal</h2><dl className="price"><div><dt>Fitting</dt><dd>{tgl(w.fitting, { day: true, year: false })}</dd></div><div><dt>Ambil</dt><dd>{tgl(w.pickup, { day: true, year: false })}</dd></div><div><dt>Kembalikan</dt><dd>{tgl(w.returnBy, { day: true, year: false })}</dd></div></dl></section>}
        <section><h2 className="sec-h sm">Pembayaran</h2>
          <div className="radios">{[['va-bca', 'Virtual Account BCA'], ['va-mandiri', 'Virtual Account Mandiri'], ['qris', 'QRIS']].map(([v, l]) => <label key={v} className={`radio ${pay === v ? 'on' : ''}`}><input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} />{l}</label>)}</div>
          <p className="tiny muted">Demo: tidak ada pembayaran sungguhan.</p></section>
        <section><h2 className="sec-h sm">Rincian</h2><dl className="price">{price.lines.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{rp(v)}</dd></div>)}<div className="total"><dt>Total dibayar</dt><dd>{rp(price.payNow)}</dd></div></dl>
          {mode === 'rent' && <p className="small muted">Yang benar-benar kamu bayar untuk sewa: {rp(price.payNow - price.refundable)}. Deposit {rp(price.refundable)} kembali setelah pengecekan.</p>}</section>
        <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>Saya paham deposit bisa dipotong jika busana rusak, bernoda berat, atau terlambat ({rp(p.lateFee)}/hari).</span></label>
        {!stillFree && <div className="callout bad"><Icon n="alert" s={16} /><span>Ukuran ini baru saja dipesan orang lain. Pilih ukuran lain.</span></div>}
      </div>
      <div className="sticky-cta"><div><span className="tiny muted">Total</span><b>{rp(price.payNow)}</b></div>
        <button className="cta" disabled={!agree || !stillFree} onClick={() => { act({ type: 'PLACE_ORDER', productId: p.id, size, mode }); setDone(`o${db.seq + 1}`); }}>{!stillFree ? 'Ukuran ini sudah dipesan' : !agree ? 'Centang persetujuan dulu' : 'Bayar'}</button></div>
    </ShopperShell>
  );
}

/* ---------- Orders ---------- */
const STEPS: [Order['status'], string][] = [['confirmed', 'Dikonfirmasi'], ['fitted', 'Fitting selesai'], ['picked', 'Diambil'], ['returned', 'Dikembalikan & dicek'], ['refunded', 'Deposit dikembalikan']];
const label = (o: Order) => (o.mode === 'buy' && o.status === 'completed' ? 'Selesai' : STEPS.find((s) => s[0] === o.status)?.[1] ?? o.status);

export function Orders() {
  const { db } = useStore();
  const mine = db.orders.filter((o) => o.buyer.includes('(kamu)'));
  return (
    <ShopperShell tab="orders">
      <Top title="Pesanan" />
      {mine.length === 0 ? <div className="empty-ap"><img className="empty-char" src={`${import.meta.env.BASE_URL}characters/bima-wave.webp`} alt="" width={169} height={520} /><b>Belum ada pesanan</b><p className="small muted">Busana yang kamu sewa atau beli muncul di sini, lengkap dengan jadwal fitting dan pengembalian.</p><a className="cta" href="#/app/search">Cari busana</a></div> : (
        <div className="pad stack-sm">{mine.map((o) => { const p = db.products.find((x) => x.id === o.productId)!; return (
          <a key={o.id} className="order-row" href={`#/app/order/${o.id}`}><Garment p={p} size="thumb" /><div><b>{p.name}</b><span className="small muted">Ukuran {o.size} · {o.mode === 'rent' ? 'Sewa' : 'Beli'} · {tgl(o.eventDate, { year: false })}</span><span className="status-pill">{label(o)}</span></div><Icon n="right" s={16} /></a>); })}</div>)}
    </ShopperShell>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const { db } = useStore();
  const o = db.orders.find((x) => x.id === id);
  if (!o) return <ShopperShell tab="orders"><Top back="#/app/orders" title="Tidak ditemukan" /></ShopperShell>;
  const p = db.products.find((x) => x.id === o.productId)!;
  const steps = o.mode === 'buy' ? STEPS.slice(0, 3) : STEPS;
  const cur = o.mode === 'buy' && o.status === 'completed' ? 3 : steps.findIndex((s) => s[0] === o.status);
  const dates: Record<string, string> = { confirmed: o.createdAt, fitted: o.fitting, picked: o.pickup, returned: o.returnBy, refunded: o.returnBy };
  return (
    <ShopperShell tab="orders">
      <Top back="#/app/orders" title={`Pesanan ${o.id.toUpperCase()}`} />
      <div className="pad stack">
        <div className="co-item"><Garment p={p} size="thumb" /><div><b>{p.name}</b><span className="small muted">Ukuran {o.size} · {boutique(p.boutiqueId).name}</span><span className="small muted">Acara {tgl(o.eventDate, { day: true })}</span></div></div>
        <ol className="timeline">{steps.map(([s, l], i) => <li key={s} className={i < cur ? 'done' : i === cur ? 'cur' : ''}><span className="dot">{i <= cur && <Icon n="check" s={12} />}</span><div><b>{l}</b><span className="small muted">{i <= cur ? 'Selesai' : 'Dijadwalkan'} · {tgl(dates[s], { day: true, year: false })}</span></div></li>)}</ol>
        {o.mode === 'rent' && <section><h2 className="sec-h sm">Deposit</h2>{o.status === 'returned' || o.status === 'refunded'
          ? <dl className="price"><div><dt>Deposit</dt><dd>{rp(o.deposit)}</dd></div>{!!o.deduction && <div><dt>Potongan ({o.condition === 'stain' ? 'noda' : o.condition === 'damage' ? 'kerusakan' : 'keterlambatan'})</dt><dd>−{rp(o.deduction)}</dd></div>}<div className="total"><dt>{o.status === 'refunded' ? 'Sudah dikembalikan' : 'Akan dikembalikan'}</dt><dd>{rp(o.refund ?? o.deposit)}</dd></div></dl>
          : <p className="small muted">{rp(o.deposit)} ditahan butik dan kembali setelah busana dicek pada {tgl(o.returnBy, { day: true, year: false })}.</p>}</section>}
        <div className="callout"><Icon n="phone" s={16} /><span>Ada pertanyaan soal ukuran? Hubungi {boutique(p.boutiqueId).name} lewat nomor di halaman butik. (Chat dalam aplikasi belum ada di konsep ini.)</span></div>
      </div>
    </ShopperShell>
  );
}

export function Saved() {
  const { db } = useStore();
  const items = db.products.filter((p) => db.favorites.includes(p.id));
  return (
    <ShopperShell tab="saved">
      <Top title="Tersimpan" />
      {items.length ? <div className="grid2 pad">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <div className="empty-ap"><Icon n="heart" s={28} /><b>Belum ada yang disimpan</b><p className="small muted">Ketuk ikon hati di halaman busana untuk membandingkannya nanti.</p><a className="cta" href="#/app/search">Cari busana</a></div>}
    </ShopperShell>
  );
}

export function Profile() {
  const { db, act } = useStore();
  const [date, setDate] = useState(db.profile.eventDate);
  const m = db.profile.measurements;
  return (
    <ShopperShell tab="profile">
      <Top title="Profil" />
      <div className="pad stack">
        <div className="me"><span className="bq-av lg">{db.profile.name[0]}</span><div><b>{db.profile.name}</b><span className="small muted">{db.profile.role} · {db.profile.city}</span></div></div>
        <section className="card-ap"><h2 className="sec-h sm">Tanggal acara</h2><label className="field"><input type="date" value={date} min={TODAY} onChange={(e) => setDate(e.target.value)} /></label>
          <button className="cta sm" disabled={date === db.profile.eventDate || daysTo(date) < 7} onClick={() => act({ type: 'ONBOARD', profile: { eventDate: date } }, `Tanggal acara: ${tgl(date)}`, true)}>Simpan tanggal</button>
          <p className="tiny muted">Ketersediaan semua busana dihitung ulang dari tanggal ini.</p></section>
        <a className="card-ap row-between" href="#/app/size"><div><h2 className="sec-h sm">Ukuran badan</h2><span className="small muted">{m ? `Dada ${m.bust} · Pinggang ${m.waist} · Pinggul ${m.hip} cm` : 'Belum diisi'}</span></div><Icon n="right" s={16} /></a>
        <a className="card-ap row-between" href="#/seller/calendar"><div><h2 className="sec-h sm">Buka dashboard butik</h2><span className="small muted">Lihat pesananmu dari sisi Sanggar Ayu</span></div><Icon n="right" s={16} /></a>
        <button className="ghost danger" onClick={() => { act({ type: 'RESET' }, 'Data demo direset'); go('#/app/onboarding'); }}>Reset data demo</button>
      </div>
    </ShopperShell>
  );
}


