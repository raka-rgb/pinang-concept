# PRD — Pinang: rent or buy wedding attire

v1.0 · 7 Dec 2026 · Concept project by Raka Ammarputra · sample data

This PRD states **what** Pinang does and **why**. Product truth in short form is in [PRODUCT.md](PRODUCT.md), the visual system in [DESIGN.md](DESIGN.md), and the case study in [README.md](README.md). Live: https://pinang-concept.vercel.app

## 1. Summary
A two-sided marketplace for wedding and traditional attire in Indonesia (kebaya, beskap, suits, gowns, traditional dress). Shoppers rent or buy from boutiques and private owners; boutiques keep one calendar. Both sides share one data set, so an order in the app appears in the boutique calendar at once. "Pinang" comes from *meminang*, to propose.

## 2. Problem
- **Shoppers:** attire is expensive and worn once. They are unsure about size, condition and whether a piece is free on their date.
- **Boutiques:** bookings are kept in notebooks and WhatsApp, which leads to date clashes and unclear deposits. This is a hypothesis from informal observation, not research.

## 3. Goals

| ID | Goal | Measure (in the prototype) |
| --- | --- | --- |
| G1 | No booking clash | Search with "available on my date" hides booked pieces; a clashing offline booking is refused with a reason |
| G2 | Fit before you fall in love | Each size shows a fit label against saved measurements |
| G3 | No surprise at the counter | Rent, laundry, deposit and late fee are shown before paying |
| G4 | Fair deposit refund | Return check records condition and refunds the remainder visibly |
| G5 | Portfolio proof | Shows a mobile consumer app and a desktop seller tool working on the same data |

**Non-goals:** real payments, delivery logistics, chat, reviews, real boutique photos.

## 4. Users
- **Couples and families** (shopper app, mobile): rent or buy for one event date.
- **Guests and close family:** rent matching attire for the same event.
- **Boutiques and private owners** (dashboard, desktop): rent out or sell, keep one calendar.

## 5. Scope and requirements

Status: ✅ built and live.

| ID | Requirement | Accepted when | Priority | Status |
| --- | --- | --- | --- | --- |
| F01 | Onboarding | Event date and four body measurements saved once | Must | ✅ |
| F02 | Date-first search | "Available on my date" toggle; changing the date in Profile changes availability | Must | ✅ |
| F03 | Product page | Rent or buy on one page; booked sizes marked; fit label per size; full fee breakdown | Must | ✅ |
| F04 | Checkout | Deposit shown with the reason; total before paying | Must | ✅ |
| F05 | Order timeline | Fitting (2 weeks before) → pick-up (2 days before) → event → return (2 days after) | Must | ✅ |
| F06 | Boutique calendar | Monthly view per piece, grouped, with search; new app orders appear at once | Must | ✅ |
| F07 | Offline booking | Log WhatsApp and walk-in bookings; clashes refused with a reason; laundry day after each return | Must | ✅ |
| F08 | Orders & returns | Check in with condition (e.g. light stain), deduct, refund the rest of the deposit | Must | ✅ |
| F09 | Catalog | Add and manage pieces | Should | ✅ |
| F11 | Buy option | Pieces for sale show "bisa dibeli"; search and product page switch between Sewa and Beli; buying is not limited by event-date availability | Should | ✅ |
| F12 | Guests renting matching attire | Out of scope for v1; group orders listed under section 8 | Could | — |
| F10 | Demo control | Undo toast; reset from Profile; state in `localStorage`, nothing sent anywhere | Must | ✅ |

## 6. Quality
- Shopper app in a 390px phone frame on desktop, full screen on phones; dashboard on desktop, top-bar pills on phones.
- UI in Indonesian; README and PRD in English.
- Garments are drawn SVG illustrations, never boutique photos. Contrast AA; touch targets ≥ 40–44px.
- Labelled "Concept project by Raka Ammarputra · sample data". No real boutiques, no brand imitation, no PNM mascots.

## 7. If launched: hypotheses and risks
- **Main risk: cold start.** A two-sided marketplace needs boutiques before shoppers. Supply-side metric: active boutiques with at least 10 listed pieces and an up-to-date calendar.
- **Demand metrics (no baselines yet):** bookings per active boutique; booking clashes per month (target zero); deposit disputes.
- **Riskiest assumption:** boutiques will move bookings out of WhatsApp.

## 7b. Open questions (what I would test next)
- Do shoppers trust a *Fits* label from four measurements, or still want a fitting before paying?
- Is a refundable deposit inside the total clearer than showing it separately?
- Do boutiques actually log WhatsApp bookings in the app? If not, a quick-add from a WhatsApp message may matter more than the calendar.

## 8. If built for real (ideas, not commitments)
Group orders for guests and family, payment escrow for deposits, courier pick-up and return, verified boutique profiles, photo condition check at pick-up and return, WhatsApp integration.

## 9. Links
[README](README.md) · [PRODUCT](PRODUCT.md) · [DESIGN](DESIGN.md)
