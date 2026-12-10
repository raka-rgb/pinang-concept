# Pinang: rent or buy wedding attire, starting from the event date

> **Concept project** by Raka Ammarputra, product designer.
> Self-initiated and not built for a client. All boutiques, people and prices are sample data. Garments are drawn illustrations, not photos.

*Pinang* comes from *meminang*, Indonesian for "to propose marriage".

Pinang is a working front-end prototype of a two-sided marketplace for wedding attire (kebaya, beskap, suits, gowns and traditional dress) in Indonesia:
- **Shopper app (mobile):** couples and their families find attire that is actually free on their date and fits them, then rent or buy it with every fee shown upfront.
- **Boutique dashboard (web, works on phones too):** boutiques manage availability, fittings, pick-ups, returns and deposit refunds in one place.

Both sides share the same data. Place an order in the app, and it appears in the boutique's calendar at once.

![Landing](docs/screens/00-landing.png)

## The problem

Wedding attire is expensive and usually worn once, so renting is common. Both sides of a rental have problems:

**Shoppers** find out late that the dress they love is already taken for their date. They guess their size from a photo, and discover the deposit, laundry fee and late fee only at the counter.

**Boutiques** keep the rental calendar in a notebook and in WhatsApp chats. Two customers end up booking the same piece for the same weekend, and deposits are refunded inconsistently.

## Design principles

1. **Start from the date.** Onboarding asks for the event date before anything else. Search hides pieces that are booked around that date, and each size shows *Booked* rather than letting you discover it at checkout.
2. **Fit before you fall in love.** You enter your measurements once, and every size gets a label: *Fits*, *Slightly loose* or *Too small*. The best free size is pre-selected.
3. **No surprises at the counter.** Rent, laundry, a refundable deposit and the late fee per day are shown on the product page, then again at checkout with what you *really* pay. The deposit rule must be acknowledged before paying.
4. **One timeline.** Fitting (2 weeks before), pick-up (2 days before), event, and return (2 days after) are calculated from the date and shown on the product, the checkout and the order.
5. **One calendar for every channel.** The boutique's calendar holds app orders *and* offline bookings from WhatsApp or walk-ins. It keeps a laundry day after every return and refuses an offline booking that clashes.
6. **A fair, visible return check.** The boutique records the condition (good, light stain or damaged) and any days late. The deduction is calculated, not negotiated, and the shopper sees the same breakdown.

## Key decisions and trade-offs

| Decision | What I chose not to do, and why | Trade-off I accepted |
| --- | --- | --- |
| Ask for the event date before showing anything | Browse-first is the marketplace default, but then shoppers fall for pieces that are already booked | One more step before the first product |
| A fit label from four measurements | A full size quiz or AR try-on is more precise, but too much to ask before trust is earned | The label can be wrong for unusual cuts, so the fitting date stays in the timeline |
| Deposit inside "what you pay now", refunded after return | Hiding the deposit until pick-up makes the price look lower, which is exactly the counter surprise I wanted to remove | The headline total looks higher than the rent |
| Deductions from a fixed table, not set by staff | A free amount field is flexible, but deposits are what shoppers argue about most | Real damage varies; the boutique cannot charge more than the deposit in v1 |
| One calendar that also takes WhatsApp and walk-in bookings | App-only booking is simpler, but boutiques would keep a second book and the calendar would lie | Owners must type offline bookings in, which is the riskiest assumption |
| Garments drawn as SVG on one stage colour | Stock photos look richer, but would imply real boutiques and make pieces hard to compare | Less realistic; the illustration has to carry the category and colour |

## Analysis and business rules

The [analysis pack](docs/analysis.md) has the stakeholders and RACI, the as-is and to-be rental process, the order and availability lifecycles, the data model, ten business rules, user stories with acceptance criteria, a traceability matrix, and the known gaps (for example, a sold piece stays in the rental pool). Every business rule is an automated test (`npm test`). Writing them as tests showed three rules that were only guarded by disabled buttons; they are now enforced in the reducer.

## Try it

| Side | Try this |
|---|---|
| Shopper | Complete onboarding with your measurements. Search with "available on my date" on and off. Open *Kebaya Kartini Ivory*: size M is booked for 14 Feb. Pick another size, see the fit label and fees, and rent it. Change the event date in Profile and watch availability change. |
| Boutique | Open the calendar for February 2027 and find your new booking. Add an offline booking for the same piece and dates: it is refused, with the reason. Open *Pesanan & pengembalian* (orders and returns), check in the rented-out order with a light stain, and refund the rest of the deposit. Add a new piece to the catalog. |

Changes are saved in your browser's `localStorage`, and nothing is sent anywhere. Reset the demo from the shopper's Profile.

## Screens

| | |
|---|---|
| ![Event date](docs/screens/02-event-date.png) | ![Home](docs/screens/04-home.png) |
| ![Size taken](docs/screens/06-product-taken.png) | ![Fees](docs/screens/07-product-free.png) |
| ![Checkout](docs/screens/08-checkout.png) | ![Order](docs/screens/10-order.png) |

![Boutique calendar](docs/screens/11-calendar.png)

| | |
|---|---|
| ![Offline booking clash](docs/screens/12-offline-clash.png) | ![Return check](docs/screens/13-return-check.png) |

![Catalog](docs/screens/14-catalog.png)

### The boutique dashboard on a phone

Boutique owners often check bookings from their phone. The sidebar becomes a top bar with three short tabs, the calendar keeps garment names pinned while the dates scroll, and the order table scrolls inside its card.

| | | |
|---|---|---|
| ![Calendar on a phone](docs/screens/15-mobile-calendar.png) | ![Orders on a phone](docs/screens/16-mobile-orders.png) | ![Catalog on a phone](docs/screens/17-mobile-catalog.png) |

## Visual language

- **Tone:** warm and editorial, the feeling of a good bridal boutique rather than a discount marketplace.
- **Colour:** ivory paper, deep maroon (`#7A1F2B`) for actions, and sage (`#4F6544`) for "available" and "fits".
- **Type:** Fraunces for headings and Manrope for the interface.
- **Imagery:** garments are flat illustrations drawn in SVG, coloured per piece with a batik-like pattern. They stand in for product photos without borrowing any boutique's images.
- **Language:** the interface is in Indonesian, for its market. This README is in English.

## Tech

React 19 · TypeScript · Vite. No UI library.

```
src/
  data.ts      types and sample data ("today" = 29 Nov 2026)
  logic.ts     rental window, availability with laundry buffer, size fit, fees, deposit deduction
  store.tsx    actions, undo, localStorage, hash routes
  shopper.tsx  onboarding, home, search, product, size guide, checkout, orders, profile
  seller.tsx   availability calendar, offline booking, orders and return check, catalog
  ui.tsx       icons, garment illustrations, sheet, toasts
```

Availability and fees live in `logic.ts`, and both sides read them from there. That is why a piece can never look free in the app while it is booked in the boutique.

The business rules are covered by `src/rules.test.ts` (Vitest). Run them with `npm test`.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # type-check and production build
```

## What I would test next

- Do shoppers trust a *Fits* label from four measurements, or do they still want a fitting before paying?
- Is a refundable deposit shown in the total clearer than showing it separately?
- Do boutiques actually log WhatsApp bookings in the app? If not, a quick-add from a WhatsApp message may matter more than the calendar.

## License

Code: MIT. Design and sample content: © 2026 Rakandamaesa Ammarputra.
