// Business rules from docs/analysis.md, written as tests. Each test name starts with its rule id.
import { describe, expect, it } from 'vitest';
import { seed, type Db, type Size } from './data';
import { reducer } from './store';
import { clashFor, deductionFor, fitFor, isFree, priceFor, rentalWindow } from './logic';

const run = (db: Db, ...actions: Parameters<typeof reducer>[1][]) => actions.reduce(reducer, db);
/** A clean world: one product, no bookings, an event on 14 Feb 2027. */
const world = (): Db => { const db = seed(); return { ...db, bookings: [], orders: [], profile: { ...db.profile, eventDate: '2027-02-14' } }; };
const firstRentable = (db: Db) => { const p = db.products.find((x) => x.sizes.length)!; return { p, size: p.sizes[0] as Size }; };

describe('Pinang business rules', () => {
  it('BR-01 the rental window is fitting −14 days, pick-up −2, return +2 around the event', () => {
    expect(rentalWindow('2027-02-14')).toEqual({ fitting: '2027-01-31', pickup: '2027-02-12', returnBy: '2027-02-16' });
  });

  it('BR-02 one laundry day is kept free after every return', () => {
    const db = world(); const { p, size } = firstRentable(db);
    const booked = { ...db, bookings: [{ id: 'x', productId: p.id, size, start: '2027-02-01', end: '2027-02-05', source: 'offline' as const }] };
    expect(clashFor(booked, p.id, size, '2027-02-06', '2027-02-08')).toBeTruthy(); // laundry day
    expect(clashFor(booked, p.id, size, '2027-02-07', '2027-02-09')).toBeUndefined();
  });

  it('BR-03 an order placed in the app blocks the same piece in the boutique calendar', () => {
    const db = world(); const { p, size } = firstRentable(db);
    const next = run(db, { type: 'PLACE_ORDER', productId: p.id, size, mode: 'rent' });
    expect(next.bookings).toHaveLength(1);
    expect(next.bookings[0]).toMatchObject({ productId: p.id, size, source: 'app', orderId: next.orders[0].id });
    expect(isFree(next, p.id, size, '2027-02-14')).toBe(false);
  });

  it('BR-04 a second rental of the same piece and size on a clashing date is refused', () => {
    const db = world(); const { p, size } = firstRentable(db);
    const once = run(db, { type: 'PLACE_ORDER', productId: p.id, size, mode: 'rent' });
    expect(run(once, { type: 'PLACE_ORDER', productId: p.id, size, mode: 'rent' })).toBe(once);
  });

  it('BR-05 an offline booking that clashes or ends before it starts is refused', () => {
    const db = world(); const { p, size } = firstRentable(db);
    const once = run(db, { type: 'ADD_BOOKING', booking: { productId: p.id, size, start: '2027-03-01', end: '2027-03-03', source: 'offline', note: 'WhatsApp' } });
    expect(once.bookings).toHaveLength(1);
    expect(run(once, { type: 'ADD_BOOKING', booking: { productId: p.id, size, start: '2027-03-04', end: '2027-03-05', source: 'offline', note: 'Walk-in' } })).toBe(once);
    expect(run(db, { type: 'ADD_BOOKING', booking: { productId: p.id, size, start: '2027-03-05', end: '2027-03-01', source: 'offline', note: 'Typo' } })).toBe(db);
  });

  it('BR-06 buying is not limited by event-date availability and does not block rentals', () => {
    const db = world(); const p = db.products.find((x) => x.buy)!; const size = p.sizes[0];
    const rented = run(db, { type: 'PLACE_ORDER', productId: p.id, size, mode: 'rent' });
    const bought = run(rented, { type: 'PLACE_ORDER', productId: p.id, size, mode: 'buy' });
    expect(bought.orders).toHaveLength(2);
    expect(bought.bookings).toHaveLength(1);
  });

  it('BR-07 everything the shopper pays is known before checkout', () => {
    const p = seed().products.find((x) => x.buy)!;
    const rent = priceFor(p, 'rent');
    expect(rent.payNow).toBe(p.rent + p.laundry + p.deposit);
    expect(rent.refundable).toBe(p.deposit);
    expect(priceFor(p, 'buy')).toMatchObject({ payNow: p.buy, deposit: 0 });
  });

  it('BR-08 deductions follow the condition and lateness, never exceed the deposit, and the rest is refunded', () => {
    const p = seed().products[0];
    expect(deductionFor(p, 'good', 0)).toBe(0);
    expect(deductionFor(p, 'stain', 0)).toBe(150000);
    expect(deductionFor(p, 'damage', 0)).toBe(Math.round(p.deposit * 0.6));
    expect(deductionFor(p, 'good', 2)).toBe(2 * p.lateFee);
    let db = world(); const { size } = firstRentable(db);
    db = run(db, { type: 'PLACE_ORDER', productId: p.id, size: p.sizes.includes(size) ? size : p.sizes[0], mode: 'rent' });
    const id = db.orders[0].id;
    db = run(db, { type: 'ADVANCE', orderId: id }, { type: 'ADVANCE', orderId: id }, { type: 'RETURN_CHECK', orderId: id, condition: 'damage', daysLate: 30 });
    const o = db.orders[0];
    expect(o.deduction).toBe(o.deposit);
    expect(o.refund).toBe(0);
  });

  it('BR-09 the return check needs a picked-up rental, and the refund needs a return check', () => {
    let db = world(); const { p, size } = firstRentable(db);
    db = run(db, { type: 'PLACE_ORDER', productId: p.id, size, mode: 'rent' });
    const id = db.orders[0].id;
    expect(run(db, { type: 'RETURN_CHECK', orderId: id, condition: 'good', daysLate: 0 })).toBe(db);
    expect(run(db, { type: 'REFUND', orderId: id })).toBe(db);
    db = run(db, { type: 'ADVANCE', orderId: id }, { type: 'ADVANCE', orderId: id }, { type: 'RETURN_CHECK', orderId: id, condition: 'stain', daysLate: 0 }, { type: 'REFUND', orderId: id });
    expect(db.orders[0].status).toBe('refunded');
  });

  it('BR-10 the fit label compares measurements with the size chart', () => {
    expect(fitFor({ bust: 84, waist: 68, hip: 90, height: 160 }, 'M')?.label).toBe('Sedikit longgar');
    expect(fitFor({ bust: 88, waist: 72, hip: 94, height: 160 }, 'M')?.label).toBe('Pas');
    expect(fitFor({ bust: 95, waist: 72, hip: 94, height: 160 }, 'M')?.label).toBe('Kekecilan');
    expect(fitFor({ bust: 80, waist: 60, hip: 80, height: 160 }, 'XL')?.label).toBe('Longgar');
    expect(fitFor(undefined, 'M')).toBeNull();
  });

});
