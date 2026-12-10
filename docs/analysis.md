# Pinang: business analysis pack

Concept project by Raka Ammarputra · sample data. This is the analysis behind the [PRD](../PRD.md): who is involved, how a rental flows today and in Pinang, the order and booking lifecycles, the data model, and the business rules. Every rule here is also an automated test in [`src/rules.test.ts`](../src/rules.test.ts) (`npm test`).

The problem framing comes from informal observation, not research. Section 8 lists what I would validate first.

## 1. Stakeholders

| Stakeholder | Needs from Pinang | Pain today (assumed) |
| --- | --- | --- |
| Couple / family (shopper) | Find attire that fits and is free on the event date; know the full cost | Ask boutique by boutique on WhatsApp; deposit rules are unclear |
| Guest renting matching attire | The same piece or colour as the family | Out of scope for v1 (group orders, section 8 of the PRD) |
| Boutique owner | One calendar for app, WhatsApp and walk-in bookings | Notebook and chat history; double bookings |
| Boutique staff | Know what to prepare for fitting, pick-up and return | Dates live in someone's head |
| Private owner | Rent out a single piece | No channel besides social media |

**RACI for one rental**

| Activity | Shopper | Boutique owner | Boutique staff |
| --- | --- | --- | --- |
| Choose piece and size, pay | R/A | I | — |
| Log a WhatsApp or walk-in booking | — | R/A | R |
| Fitting | C | A | R |
| Pick-up | R | A | R |
| Return check and deduction | I | A | R |
| Refund the deposit | I | R/A | — |

## 2. Process: as-is and to-be

**As-is (assumed).** Availability is answered by memory, and the deposit is settled by negotiation.

```mermaid
flowchart LR
  A[Shopper messages<br/>several boutiques] --> B[Owner checks<br/>a notebook]
  B --> C{Free?}
  C -- Not sure --> B
  C -- Yes --> D[Transfer by chat,<br/>deposit agreed verbally]
  D --> E[Fitting, pick-up, event]
  E --> F[Return: condition argued<br/>in person]
  F --> G[Part of deposit refunded]
  B -.-> X[Double booking risk]
```

**To-be in Pinang.** The app and the boutique share one booking calendar, and every fee is fixed before paying.

```mermaid
flowchart TB
  subgraph Shopper[Shopper app]
    S1([Set event date and<br/>measurements once]) --> S2[Search: only pieces<br/>free on my date]
    S2 --> S3[Product: fit label per size,<br/>full fee breakdown]
    S3 --> S4[Checkout: agree to<br/>deposit rules, pay]
  end
  subgraph Rules[Pinang, automatic]
    S4 --> R1{Still free?<br/>BR-04}
    R1 -- No --> S2
    R1 -- Yes --> R2[Create order and<br/>calendar booking, BR-03]
    O1 --> R3{Clash? BR-05}
    R3 -- Yes --> O1
    R3 -- No --> R2
    O4 --> R4[Deduction capped<br/>at deposit, BR-08]
  end
  subgraph Boutique[Boutique dashboard]
    O1[Log WhatsApp or<br/>walk-in booking]
    R2 --> O2[Fitting -14 days]
    O2 --> O3[Pick-up -2 days]
    O3 --> O4[Return check +2 days]
    R4 --> O5[Refund the rest]
  end
```

## 3. Lifecycles

**Order.** Renting and buying share the first steps; only a rental has a return.

```mermaid
stateDiagram-v2
  direction LR
  [*] --> confirmed: paid
  confirmed --> fitted: fitting done
  fitted --> picked: rent, picked up
  fitted --> completed: buy, handed over
  picked --> returned: return check (BR-09)
  returned --> refunded: deposit refunded (BR-08)
  refunded --> [*]
  completed --> [*]
```

**A piece and size on a date**

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Free
  Free --> Booked: app order or offline booking
  Booked --> Laundry: returned
  Laundry --> Free: one day later (BR-02)
```

## 4. Data model

Bookings are the single source of availability. Shopper search, the product page, checkout and the boutique calendar all read them through one function (`isFree` in [`logic.ts`](../src/logic.ts)).

```mermaid
erDiagram
  BOUTIQUE ||--o{ PRODUCT : lists
  PRODUCT ||--o{ BOOKING : "is booked as"
  PRODUCT ||--o{ ORDER : "is ordered as"
  ORDER |o--o| BOOKING : "creates (rent only)"
  PROFILE ||--o{ ORDER : places
  BOUTIQUE {
    string id
    string name
    string city
    number rating
  }
  PRODUCT {
    string id
    string name
    string category
    number rent
    number buy
    number deposit
    number laundry
    number lateFee
    string sizes
  }
  BOOKING {
    string id
    string productId
    string size
    date start
    date end
    string source
    string orderId
  }
  ORDER {
    string id
    string mode
    date eventDate
    date fitting
    date pickup
    date returnBy
    string status
    number deposit
    number deduction
    number refund
  }
  PROFILE {
    string name
    date eventDate
    number bust
    number waist
    number hip
  }
```

## 5. Business rules

| ID | Rule | Enforced in | Test |
| --- | --- | --- | --- |
| BR-01 | A rental runs from pick-up (event −2 days) to return (event +2); fitting is at event −14. | `rentalWindow` | ✅ |
| BR-02 | One laundry day is kept free after every return before the piece can be booked again. | `clashFor` | ✅ |
| BR-03 | An app order creates a booking in the boutique calendar at once; both sides read the same bookings. | reducer `PLACE_ORDER`, `isFree` | ✅ |
| BR-04 | A rental is refused if that piece and size is already booked around the event date. | reducer `PLACE_ORDER` | ✅ |
| BR-05 | An offline booking is refused if it clashes (laundry day included) or ends before it starts. | reducer `ADD_BOOKING` | ✅ |
| BR-06 | Buying is not limited by event-date availability and creates no booking. | reducer `PLACE_ORDER` | ✅ |
| BR-07 | Rent, laundry and deposit are shown before paying; buying has no deposit. | `priceFor` | ✅ |
| BR-08 | Deductions: light stain Rp 150.000, damage 60% of the deposit, late fee per day. Never more than the deposit; the rest is refunded. | `deductionFor`, reducer `RETURN_CHECK` | ✅ |
| BR-09 | The return check needs a picked-up rental; the refund needs a return check. | reducer `RETURN_CHECK`, `REFUND` | ✅ |
| BR-10 | Fit label per size: *Kekecilan* if any measurement is over 1 cm larger than the chart, *Pas* with up to 4 cm ease, *Sedikit longgar* up to 8 cm, otherwise *Longgar*. | `fitFor` | ✅ |

Writing these as tests showed that BR-04, BR-05 and BR-09 were only guarded by disabled buttons. They are now enforced in the reducer, so a stale screen cannot double-book a piece or refund a deposit twice.

## 6. User stories

| ID | Story | PRD |
| --- | --- | --- |
| US-01 | As a bride, I want to enter my event date once, so that I only see attire I can actually rent. | F01, F02 |
| US-02 | As a shopper, I want a fit label for every size, so that I choose before falling for a piece that will not fit. | F03 |
| US-03 | As a shopper, I want the deposit and late fee shown before I pay, so that nothing surprises me at the counter. | F03, F04 |
| US-04 | As a boutique owner, I want WhatsApp and walk-in bookings in the same calendar, so that I never promise a piece twice. | F06, F07 |
| US-05 | As boutique staff, I want to record the condition at return, so that the deduction is clear to both sides. | F08 |
| US-06 | As a shopper, I want to buy a piece I love, so that I keep it after the event. | F11 |

**Acceptance criteria for the riskiest stories**

```gherkin
Feature: One calendar for every booking (US-04)
  Scenario: Offline booking clashes with an app order
    Given a kebaya in size M is rented through the app from 12 to 16 Feb 2027
    When the owner logs a walk-in booking for size M from 17 to 18 Feb 2027
    Then the booking is refused
    And the reason names the laundry day on 17 Feb

Feature: Fair deposit refund (US-05)
  Scenario: Returned with a light stain, one day late
    Given a rental with a deposit of Rp 500.000 and a late fee of Rp 75.000 per day
    When staff record "light stain" and 1 day late
    Then the deduction is Rp 225.000
    And Rp 275.000 is refunded

  Scenario: Damage costs more than the deposit
    When staff record "damage" and 30 days late
    Then the deduction equals the deposit
    And nothing is refunded
```

## 7. Traceability

| Goal | Requirement | Screen | Rules | Story |
| --- | --- | --- | --- | --- |
| G1 No booking clash | F02, F06, F07 | Search, Product, Checkout, Boutique calendar | BR-02, BR-03, BR-04, BR-05 | US-01, US-04 |
| G2 Fit before you fall in love | F01, F03 | Onboarding, Product | BR-10 | US-02 |
| G3 No surprise at the counter | F03, F04 | Product, Checkout | BR-07 | US-03 |
| G4 Fair deposit refund | F05, F08 | Order timeline, Orders & returns | BR-08, BR-09 | US-05 |
| — Buy option | F11 | Search (Beli), Product | BR-06 | US-06 |

## 8. Assumptions and known gaps

| Item | Risk if wrong | How I would test or close it |
| --- | --- | --- |
| Boutiques will log WhatsApp bookings in the app | The calendar is wrong, so the app shows booked pieces as free | Diary study with 3 boutiques for two weeks; count bookings logged vs taken |
| Four measurements are enough for a *Pas* label | Shoppers still insist on a fitting before paying | Compare the label with fitting outcomes for 30 rentals |
| A refundable deposit inside the total reads clearly | Shoppers think the price is higher than it is | A/B the checkout: deposit inside the total vs on its own line |
| **Known gap:** a piece that is sold stays in the rental pool | A sold kebaya can still be rented by someone else | Decide with boutiques: sell only pieces with no future rentals, or retire the size after handover |
