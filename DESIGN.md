# Meniscus Pools & Spas — design

Meniscus Pools & Spas is a **fictional** demonstration business: a pool and
spa company in Guildford, Surrey (contact details on the reserved `.example`
domain and an Ofcom drama-range number, 01632 960 418). A meniscus is the curve
a water surface makes where it meets a wall; the mark is a pool's section
holding that curve. The concept study (three directions, why this one won) is
in `concepts/pool-spa-company-lido-lanes/` of the collection.

## The business

**What a UK pool and spa company sells.** Three kinds of work that customers
ask for in very different ways:

1. **Build** — new outdoor pools (concrete or block with tiles or render,
   liner pools, one-piece shells), indoor pools (in a new pool building, a
   converted barn or outbuilding, a basement), hot tubs and swim spas. A
   project of months for a pool, weeks for a hot tub. It starts with a site
   survey and a design; the price follows the design.
2. **Renew** — the pool that is already there: replacement liners, retiling
   and mosaic, coping and surrounds, steps, lights and covers, leak
   investigation; and the plant room (pumps, filters, heating, dosing and
   controls, UV, cover motors). It starts with an inspection.
3. **Care** — recurring: outdoor pools here are usually opened in spring and
   closed (winterised) in autumn, with weekly, fortnightly or monthly visits
   between; indoor pools are looked after all year; hot tubs need little and
   often (water balance, filters, periodic drain and refill, covers, faults).
   It starts with a first visit; it is quoted per visit, per season or per plan.

**What the business needs before replying** (and therefore what the form asks,
per path — `src/site/niche.ts`):

| Path | Questions |
|---|---|
| New outdoor pool | where you are up to (ideas → drawings → building work → ready); rough size; kind of pool; features (heating, automatic cover, steps, lighting, swim jet, pool house); how a compact excavator would reach the garden (the single biggest practical question for a garden pool); the ground (level, slope, trees and roots); listed building / conservation area / National Landscape / Green Belt; when you hope to swim |
| New indoor pool | the same, but where the pool would be (new building, existing outbuilding, basement) instead of digger access, with the note that ventilation and dehumidification are designed with the building |
| Hot tub or swim spa | which; whether one is bought already; where it would go; a level base for its filled weight; a dedicated electrical supply (installed and certified by a qualified electrician); the delivery route (or a lift over) |
| Renovation | indoor or outdoor; what kind of pool; what you would like done; what you have noticed (losing water, tiles, liner, coping, clarity); rough length; age; its state now; when |
| Plant room | indoor or outdoor; which equipment; what is wrong (with an urgent answer: trips the electrics, sparks or smells of burning); where it is; its age; when |
| Pool care | indoor or outdoor; which care; how often; kind of pool; the cover; how the water is treated now; rough length; its state now; when to start |
| Hot tub care | hot tub or swim spa; what you would like; what is wrong (with the same urgent answer); its age; how often; when to start |

Then for every path: the town or area (no street address before the business
replies), an optional postcode, notes, and how to reply.

**Never asked:** gate, alarm or key-safe codes; when the house is empty; bank
or card details (the notes field says so); no photo uploads (the engine has
none — the business asks for photos by email when it replies).

**What a quote is and is not.** The form asks for a quotation; nothing is
booked or agreed. Every path is quoted after a visit (survey, inspection or
first visit): the service pages say which.

**Honesty.** No water-chemistry or health claims (treatment "to the levels
the equipment's makers recommend", nothing more); no electrical safety claims
— electrical work is a qualified electrician's (in England notifiable under
Part P), and the site says so in the notes, the hot tub service, the plant room
service and the form's help; no "24/7" or emergency promise — the urgent
notice says to keep everyone out of the water, isolate only if safe, call an
electrician, 999 if someone is hurt, and that the form is not an emergency
line; planning in general terms only; no running-cost or energy figures, no
trade-association membership, dealership, certification, warranty, review,
rating or years in business (CUSTOMIZE.md tells the owner how to add their
own, truthfully).

## Creative direction

**The pool seen from above.** The page is the deck: warm limestone with
paving joints. Every photograph sits in **coping** — a stone frame with a
joint every few inches — and the home page's main photograph has a band of
**waterline mosaic** just inside its top edge, where the water meets the
tiles. The signature is the pool itself, three lanes wide. Real pool
details, never water clichés: lane ropes whose floats turn red near both
walls (as competition ropes do), lane numbers painted at the wall, dark floor
lines ending in a T, starting blocks, mosaic, coping.

### The signature: the Lanes

`src/components/Lanes.tsx`. The three kinds of request are the three lanes of
a pool, seen from above inside a coping frame:

- **1 Build**, **2 Renew**, **3 Care** — each with its number painted at the
  wall in Gloock, its name, one line, its services as links, the four things
  the form will ask in it (owner-editable — "The form asks"), and **Start in
  lane n**, which opens the request form already in that lane
  (`/quote/?lane=renew`).
- Lane ropes between and at both walls: a cable of floats, white and blue in
  the middle, **red for the stretch near each wall**. They are still: an
  endless bob (and a drifting light on the hero) were measured in Lighthouse
  to cost the home page 100–300 ms of main-thread blocking on a phone, so the
  only continuous motion is the ripples the visitor makes.
- **Choosing a lane** — hovering it or moving keyboard focus into it — draws
  its floor line out from the wall to the T at the far end and lights its
  water. Pure CSS (`:hover`, `:focus-within`), so it works without
  JavaScript and with the keyboard.
- **The water answers the pointer**: once the page is interactive, moving a
  mouse across it sends out rings, and a tap sends a larger one. Decorative
  only (no content, outside the accessibility tree), never with reduced
  motion.
- The water itself is a real photograph of sunlight on a pool floor
  (`water`), screened faintly into a deep-water gradient.

Under the hero photograph, three **starting blocks** (numbered squares on
raised platforms) jump to the lanes. The services page groups services by
lane, each group headed by its number and a floor line ending in its T; each
service page carries its lane tag ("2 · Lane 2 · Renew").

**The request form is one length** (`src/quote/QuoteForm.tsx`): five floats
along a lane line, filling with water as the steps are done, ending in the T
at the far wall. Step 1 chooses the lane (three lane cards with their painted
numbers), then the service within it when the lane has more than one; step 2
is **named for the lane** — *Your plans*, *The pool now*, *The care* — and asks
that service's own questions; then *Where and when*, *Your details*, *Check and
send*. Changing lane clears a service from another lane. The receipt says what
comes next for that lane (a survey, an inspection, a first visit).

**Engine fit.** The engine's questions are per service, which is exactly what
three different paths need: each service carries its own list (≤ 12). The
lanes are a grouping of services, which the engine does not store, so it is
design (`src/site/lanes.ts`), like the cleaning starter's two doors.

### Composition (home page)

1. **Deck**: eyebrow with a strip of mosaic; the headline in Gloock at up to
   7.25rem — "Pools built, renewed and *kept.*" (the three lanes in one line;
   the emphasised word in water colour on a drawn wave); the introduction and
   the buttons to its right.
2. **The basin**: the pool photographed from directly above, turned to run
   along the page, in thick coping with the waterline mosaic and a soft light
   over the water; upright crop on phones.
3. **Starting blocks**: 1 Build, 2 Renew, 3 Care.
4. **The Lanes** (above), on a darker deck of big limestone slabs.
5. **Water, power and permission** — three plain notes (electrician; water
   treatment to makers' guidance; planning in general terms), each marked
   with a mosaic tile, beside the overflow channel's mosaic in coping.
6. **Work in the water** — three projects in coping frames, the first large.
7. **One length, from request to quotation** — the four steps as floats on a
   lane line ending in its T (vertical on phones).
8. Areas, then the closing band: deep water under a lane rope and a mosaic
   edge, "Tell us about the water."
9. Footer in pool-floor ink, under a coping edge.

### Type

- **Gloock** (one weight, 400): a sharp, high-contrast display serif — the
  kind of lettering cut for a lido's signs. Names, headlines, lane numbers,
  step numbers. It has no italic, so emphasis is colour plus a drawn wave,
  never a faked slant.
- **Manrope** (variable): everything read; labels and buttons in tracked
  capitals at 750–800.
- **Metric-matched fallbacks** (`scripts/measure-fonts.mjs`, Chromium,
  2026-11-28): Georgia at **101.6 %** for Gloock; Arial at **102.4 %** for
  Manrope 100–549 and Arial Bold at **93.9 %** for 550–900. The hero keeps its
  lines when the web fonts are late (`tests/fonts.spec.ts`, 1440 and 390 px).
  Gloock (latin) is preloaded.

### Colour

| Token | Value | Use |
|---|---|---|
| limestone | `#f3eee4` | the deck (page) |
| paper | `#fbf8f2` | cards, form |
| stone / stone-deep | `#e4dbcb` / `#cbbea6` | coping, joints, the lanes' deck |
| ink | `#10242f` | text (13.8:1 on limestone), the footer |
| ink-soft | `#3e5560` | secondary text (6.8:1 on limestone, 5.7:1 on stone) |
| water-deep / water / water-bright | `#0b3b4c` / `#145f73` / `#2d8ea3` | the pool, the closing band; limestone text on water-deep 10.4:1 |
| caustic | `#cdeff2` | labels and focus rings on the water (9.9:1 on water-deep) |
| rope red / white / blue | `#c8432c` / `#f4efe6` / `#2f6db3` | lane-rope floats only — drawing colours, never text |
| accent (owner's choice) | Lido red `#a63a22` (default), Pool-tile blue `#1b4f7a`, Deep teal `#0d5c66`, Box hedge `#35583a`, Damson `#5a3f5c` | buttons and links on the deck; each ≥ 4.5:1 with white text, on limestone and on stone (ratios in `src/site/palette.ts`) |

On the water, buttons are limestone with ink text and focus rings are
caustic — the accent is never used on water.

### Components and states

- **Coping frame** (`.coping-frame`): stone padding with joints in both
  directions; `--coping-w` and `--joint` set its weight (thick on the hero and
  the pool, thin on small cards).
- **Rope** (`<Rope>`): three segments — red end, white/blue middle, red end —
  over a cable; also above the closing band and the contact card.
- **Lane tag**: the lane's number in a deep-water square + "Lane 2 · Renew".
- **Buttons**: square-cornered with a pressed lower lip; accent on the deck,
  limestone on water; tracked capitals.
- **Focus**: a 3 px outline in the accent on the deck, caustic on water;
  44 px minimum targets everywhere (tested).
- **Reduced motion**: no transitions or animations; the floor lines are shown
  drawn and their Ts placed; no ripples.

## Pages

Home; Services (grouped by lane, under a lane-rope photograph); a page per
service (lane tag, Gloock title, spec, coping photograph, Included list,
examples, also in this lane); Projects (filter by service) and a page per
project (coping cover, story, spec column, before/after when a genuine pair is
uploaded); About (coping photograph, principles numbered like lanes); Service
areas (a Surrey Hills view in coping, the areas table); Contact (the request
card on water under a rope, contact details, questions); Request a quote (the
form, an aside with what happens next and the electrical notice); Privacy;
a real 404.
