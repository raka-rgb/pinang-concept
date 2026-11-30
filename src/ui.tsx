import { useEffect, type ReactNode } from 'react';
import type { GarmentKind, Product } from './data';
import { useStore } from './store';

const paths: Record<string, string> = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  bag: '<path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  back: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
  sparkle: '<path d="m12 3 1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', store: '<path d="M3 9 4.5 4h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>', undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
};
export const Icon = ({ n, s = 20, className = '' }: { n: string; s?: number; className?: string }) =>
  <svg className={`i ${className}`} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[n] ?? '' }} />;

/** Flat garment illustrations stand in for product photos. They are drawn here, so no boutique's photos are used. */
const shapes: Record<GarmentKind, (c: string, a: string, pid: string) => ReactNode> = {
  kebaya: (c, a, pid) => <><path d="M64 140h72l8 86H56z" fill={`url(#${pid})`} /><path d="M70 52h60l20 8 22 68-16 6-16-42-2 48H62l-2-48-16 42-16-6 22-68z" fill={c} /><path d="M88 52l12 32 12-32" fill="none" stroke={a} strokeWidth="3" /><path d="M62 140h76" stroke={a} strokeWidth="4" /><circle cx="100" cy="98" r="3" fill={a} /><circle cx="100" cy="114" r="3" fill={a} /></>,
  beskap: (c, a, pid) => <><path d="M66 52h68l22 10 14 88-16 4-12-54-2 114H60l-2-114-12 54-16-4 14-88z" fill={c} /><path d="M84 52h32v10H84z" fill={a} /><path d="M84 62l36 150" stroke={a} strokeWidth="3" fill="none" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={88 + i * 7.5} cy={78 + i * 30} r="3.2" fill={a} />)}<path d="M60 196h80v18H60z" fill={`url(#${pid})`} opacity=".9" /></>,
  jas: (c, a) => <><path d="M66 52h68l22 10 14 92-16 4-12-56-2 110H60l-2-110-12 56-16-4 14-92z" fill={c} /><path d="M88 52 100 92l12-40z" fill={a} /><path d="M88 52 100 110 76 80zM112 52 100 110l24-30z" fill={c} stroke="rgba(0,0,0,.25)" strokeWidth="1.5" /><circle cx="100" cy="132" r="3.5" fill={a} /><circle cx="100" cy="152" r="3.5" fill={a} /><path d="M94 60l6 6 6-6-6-4z" fill="#1d1d1d" /></>,
  gaun: (c, a) => <><path d="M74 104h52l44 124H30z" fill={c} /><path d="M78 52h44l4 52H74z" fill={c} stroke={a} strokeWidth="2" /><path d="M74 104h52" stroke={a} strokeWidth="4" /><path d="M86 120 70 224M114 120l16 104M100 112v114" stroke={a} strokeOpacity=".35" strokeWidth="1.5" /><path d="M84 52l-6-14M116 52l6-14" stroke={a} strokeWidth="2.5" /></>,
  adat: (c, a, pid) => <><path d="M62 150h76l6 76H56z" fill={`url(#${pid})`} /><path d="M64 56h72l44 40-16 20-28-20-2 54H66l-2-54-28 20-16-20z" fill={c} /><path d="M86 56q14 18 28 0" fill="none" stroke={a} strokeWidth="4" /><path d="M66 132h68" stroke={a} strokeWidth="6" /><path d="M62 166h76M60 190h80M58 212h84" stroke={a} strokeWidth="3" /></>,
};
/** A stable 0-2 variant per piece: sarong motif (lereng, parang zigzag, kawung dots) and a bodice detail. */
const variantOf = (id: string) => [...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 3;
const Motif = ({ v, a }: { v: number; a: string }) => v === 0 ? <path d="M0 14 14 0M-3 3l6-6M11 17l6-6" stroke={a} strokeWidth="2" />
  : v === 1 ? <path d="M0 10 3.5 4 7 10 10.5 4 14 10" stroke={a} strokeWidth="2" fill="none" />
  : <><circle cx="3.5" cy="3.5" r="2.4" fill={a} /><circle cx="10.5" cy="10.5" r="2.4" fill={a} /></>;
const Detail = ({ kind, v, a }: { kind: GarmentKind; v: number; a: string }) => kind === 'kebaya' || kind === 'adat'
  ? v === 1 ? <g fill={a} opacity=".55">{[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => <circle key={r + '-' + c} cx={74 + c * 13 + (r % 2) * 6} cy={66 + r * 16} r="2" />))}</g>
    : v === 2 ? <><rect x="62" y="128" width="76" height="10" rx="2" fill={a} /><path d="M66 133h68" stroke="rgba(255,255,255,.5)" strokeWidth="1.5" strokeDasharray="3 3" /></> : null
  : v === 1 ? <path d="M70 66h60" stroke={a} strokeWidth="2" strokeDasharray="2 4" /> : null;
export const Garment = ({ p, size = 'card' }: { p: Pick<Product, 'kind' | 'color' | 'accent' | 'id'>; size?: 'card' | 'hero' | 'thumb' }) => (
  <div className={`garment g-${size}`} style={{ background: `linear-gradient(160deg, ${tint(p.color, 0.55)}, ${tint(p.color, 0.8)})` }}>
    <svg viewBox="0 0 200 240" role="img" aria-label="Ilustrasi busana">
      <defs><pattern id={`batik-${p.id}-${size}`} width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill={shade(p.color)} /><Motif v={variantOf(p.id)} a={p.accent} /><path d="M0 14 14 0M-3 3l6-6M11 17l6-6" stroke={p.accent} strokeWidth="2" /><circle cx="7" cy="7" r="1.6" fill={p.accent} /></pattern></defs>
      <path d="M100 18a7 7 0 1 1 7 7v7L58 52h84l-42-20" fill="none" stroke="#6b5a4e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {shapes[p.kind](p.color, p.accent, `batik-${p.id}-${size}`)}<Detail kind={p.kind} v={variantOf(p.id)} a={p.accent} />
    </svg>
  </div>
);
const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tint = (h: string, t: number) => { const [r, g, b] = hexToRgb(h); return `rgb(${r + (255 - r) * t | 0},${g + (255 - g) * t | 0},${b + (255 - b) * t | 0})`; };
const shade = (h: string) => { const [r, g, b] = hexToRgb(h); const lum = (r + g + b) / 3; return lum > 180 ? `rgb(${r * 0.82 | 0},${g * 0.78 | 0},${b * 0.72 | 0})` : `rgb(${Math.min(255, r * 1.15) | 0},${Math.min(255, g * 1.1) | 0},${Math.min(255, b * 1.1) | 0})`; };

export const Toasts = () => {
  const { toasts, dismiss, act } = useStore();
  return <div className="toasts" aria-live="polite">{toasts.map((t) => (
    <div key={t.id} className="toast"><Icon n="check" s={16} /><span>{t.text}</span>
      {t.undo && <button onClick={() => { act({ type: 'RESTORE', db: t.undo! }); dismiss(t.id); }}><Icon n="undo" s={14} />Urungkan</button>}
      <button aria-label="Tutup" onClick={() => dismiss(t.id)}><Icon n="x" s={14} /></button></div>))}</div>;
};

export function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-hd"><h2>{title}</h2><button className="icon-btn" aria-label="Tutup" onClick={onClose}><Icon n="x" /></button></div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-ft">{footer}</div>}
      </div>
    </div>
  );
}

export const Stars = ({ r, n }: { r: number; n: number }) => n ? <span className="stars"><Icon n="star" s={13} className="star" />{r.toFixed(1)} <span className="muted">({n})</span></span> : <span className="muted small">Belum ada ulasan</span>;
