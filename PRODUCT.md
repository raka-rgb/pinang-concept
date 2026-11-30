# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Couples and their families (shopper app, mobile):** rent or buy wedding and traditional attire for one specific event date, unsure about size, condition and availability.
- **Guests and close family:** rent matching attire for the same event.
- **Boutiques and private owners (dashboard, desktop):** rent out or sell their pieces and keep one calendar of bookings.

## Product Purpose
Pinang (from *meminang*, "to propose") is a two-sided marketplace for wedding attire in Indonesia: kebaya, beskap, suits, gowns and traditional dress. Both sides share one data set: an order placed in the app appears in the boutique's calendar at once. Success: no booking clash, no fee surprise at the counter, and a fair deposit refund.

## Positioning
Start from the event date. Search hides pieces booked around that date, every size shows whether it fits the saved measurements, and rent, laundry, deposit and late fee are shown before paying.

## Operating Context
Event date → search → product (rent or buy) → checkout with deposit → fitting (2 weeks before) → pick-up (2 days before) → event → return (2 days after) → condition check → deposit refund. Boutiques also log offline bookings from WhatsApp and walk-ins; a laundry day follows every return.

## Capabilities and Constraints
- Front-end prototype (React 19 + Vite + TypeScript), shared sample data, `localStorage` with undo.
- Shopper app: mobile, shown in a 390px phone frame on desktop. Boutique dashboard: desktop.
- UI in Indonesian; README in English.
- Garments are drawn SVG illustrations, never boutique photos.

## Brand Commitments
- Name "Pinang". Ivory, deep maroon and sage are the established palette; Fraunces + Manrope.
- Label: "Concept project by Raka Ammarputra · sample data". No real boutiques or brand imitation.
- Illustrations: original cartoon characters in the style of Raka's portfolio character (`Portofolio/Frontend/public/images/character/`), themed to a wedding couple, family and boutique owner. Never PNM mascots.

## Evidence on Hand
Sample boutiques, people and prices only. No real reviews or metrics.

## Product Principles
1. Start from the date.
2. Fit before you fall in love.
3. No surprises at the counter.
4. One calendar for every channel.
5. A fair, visible return check.
