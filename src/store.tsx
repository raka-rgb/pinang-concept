import { createContext, useCallback, useContext, useEffect, useReducer, useState, type ReactNode } from 'react';
import { seed, TODAY, type Booking, type Db, type Measurements, type Product, type Profile, type Size } from './data';
import { clashFor, deductionFor, isFree, rentalWindow, priceFor } from './logic';

const KEY = 'pinang-demo-v1';

export type Action =
  | { type: 'ONBOARD'; profile: Partial<Profile> }
  | { type: 'SET_MEASUREMENTS'; m: Measurements }
  | { type: 'TOGGLE_FAV'; id: string }
  | { type: 'PLACE_ORDER'; productId: string; size: Size; mode: 'rent' | 'buy' }
  | { type: 'ADVANCE'; orderId: string }
  | { type: 'RETURN_CHECK'; orderId: string; condition: 'good' | 'stain' | 'damage'; daysLate: number }
  | { type: 'REFUND'; orderId: string }
  | { type: 'ADD_BOOKING'; booking: Omit<Booking, 'id'> }
  | { type: 'REMOVE_BOOKING'; id: string }
  | { type: 'ADD_PRODUCT'; product: Omit<Product, 'id' | 'rating' | 'reviews'> }
  | { type: 'RESTORE'; db: Db }
  | { type: 'RESET' };

const NEXT: Record<string, string> = { confirmed: 'fitted', fitted: 'picked' };

export function reducer(db: Db, a: Action): Db {
  const seq = db.seq + 1;
  switch (a.type) {
    case 'ONBOARD': return { ...db, seq, profile: { ...db.profile, ...a.profile, onboarded: true } };
    case 'SET_MEASUREMENTS': return { ...db, seq, profile: { ...db.profile, measurements: a.m } };
    case 'TOGGLE_FAV': return { ...db, seq, favorites: db.favorites.includes(a.id) ? db.favorites.filter((f) => f !== a.id) : [...db.favorites, a.id] };
    case 'PLACE_ORDER': {
      const p = db.products.find((x) => x.id === a.productId);
      // BR-04: a rental is refused if that size is already booked around the event date. Buying is not tied to the date (BR-06).
      if (!p || !p.sizes.includes(a.size) || (a.mode === 'buy' && !p.buy) || (a.mode === 'rent' && !isFree(db, p.id, a.size, db.profile.eventDate))) return db;
      const w = rentalWindow(db.profile.eventDate);
      const id = `o${seq}`;
      const price = priceFor(p, a.mode);
      const order = { id, productId: p.id, size: a.size, mode: a.mode, eventDate: db.profile.eventDate, fitting: w.fitting, pickup: w.pickup, returnBy: a.mode === 'rent' ? w.returnBy : w.pickup, buyer: `${db.profile.name} (kamu)`, phone: '0812-xxxx-0000', status: 'confirmed' as const, createdAt: TODAY, paid: price.payNow, deposit: price.deposit };
      const bookings = a.mode === 'rent' ? [...db.bookings, { id: `k${seq}`, productId: p.id, size: a.size, start: w.pickup, end: w.returnBy, source: 'app' as const, orderId: id }] : db.bookings;
      return { ...db, seq, orders: [order, ...db.orders], bookings };
    }
    case 'ADVANCE':
      return { ...db, seq, orders: db.orders.map((o) => (o.id === a.orderId ? { ...o, status: (o.mode === 'buy' && o.status === 'fitted' ? 'completed' : NEXT[o.status] ?? o.status) as typeof o.status } : o)) };
    case 'RETURN_CHECK': {
      // BR-09: the return check happens only on a rental that has been picked up.
      const ord = db.orders.find((o) => o.id === a.orderId);
      if (!ord || ord.mode !== 'rent' || ord.status !== 'picked') return db;
      return { ...db, seq, orders: db.orders.map((o) => {
        if (o.id !== a.orderId) return o;
        const p = db.products.find((x) => x.id === o.productId)!;
        const deduction = Math.min(o.deposit, deductionFor(p, a.condition, a.daysLate));
        return { ...o, status: 'returned', condition: a.condition, deduction, refund: o.deposit - deduction };
      }) };
    }
    case 'REFUND': {
      // BR-09: the deposit is refunded only after the return check.
      if (db.orders.find((o) => o.id === a.orderId)?.status !== 'returned') return db;
      return { ...db, seq, orders: db.orders.map((o) => (o.id === a.orderId ? { ...o, status: 'refunded' } : o)) };
    }
    case 'ADD_BOOKING': {
      // BR-05: an offline booking is refused if it ends before it starts or clashes with another booking (laundry day included).
      const b = a.booking;
      if (b.end < b.start || clashFor(db, b.productId, b.size, b.start, b.end)) return db;
      return { ...db, seq, bookings: [...db.bookings, { ...b, id: `k${seq}` }] };
    }
    case 'REMOVE_BOOKING': return { ...db, seq, bookings: db.bookings.filter((b) => b.id !== a.id) };
    case 'ADD_PRODUCT': {
      const id = a.product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + seq;
      return { ...db, seq, products: [{ ...a.product, id, rating: 0, reviews: 0 }, ...db.products] };
    }
    case 'RESTORE': return a.db;
    case 'RESET': return seed();
  }
}

const load = (): Db => { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s) as Db; } catch { /* use seed */ } return seed(); };

interface Toast { id: number; text: string; undo?: Db }
interface Ctx { db: Db; act: (a: Action, toast?: string, undoable?: boolean) => void; toasts: Toast[]; dismiss: (id: number) => void }
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)); }, [db]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const act = useCallback((a: Action, toast?: string, undoable = false) => {
    if (toast) { const id = Date.now() + Math.random(); setToasts([{ id, text: toast, undo: undoable ? db : undefined }]); setTimeout(() => dismiss(id), 5000); }
    dispatch(a);
  }, [db, dismiss]);
  return <C.Provider value={{ db, act, toasts, dismiss }}>{children}</C.Provider>;
}
export const useStore = () => { const c = useContext(C); if (!c) throw new Error('StoreProvider missing'); return c; };

/** Hash routes: #/app/..., #/seller/... and #/ for the chooser. Query string after "?" is returned separately. */
export const useRoute = () => {
  const [h, setH] = useState(() => location.hash || '#/');
  useEffect(() => { const on = () => { setH(location.hash || '#/'); window.scrollTo(0, 0); document.querySelector('.phone-scroll')?.scrollTo(0, 0); }; addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  const [path, query = ''] = h.replace(/^#\/?/, '').split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(query) };
};
export const go = (to: string) => { location.hash = to; };
