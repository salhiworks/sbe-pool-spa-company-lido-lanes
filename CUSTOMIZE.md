# Making Meniscus Pools & Spas yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, the
colours a design can carry, the bundled photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (it is the wordmark, the page titles and
the footer), phone, email, address, messaging link, the website's address,
**Region and currency** (language, time zone, currency — prices show only
once a currency is chosen), **Service areas** (name + postcode beginnings),
taking online requests on or off, the urgent notice, **Email** (the sender
name and address request emails come from — a separate setting: change the
sender name too when you rename the business). The default words
of the website name no business and no town: read every section of
**Website** anyway and make it yours.

**Services** — names, summaries, descriptions, starting price and price note,
a photo per service, which services are offered, and the request form's
questions. In a description, lines that start with `- ` become the
**Included** list on the service page; blank lines separate paragraphs.

**Projects** — the portfolio: title, place (a neighbourhood, never a street
address), month, services, summary, story and photos. Give a pair of photos
the roles **Before** and **After** with the same pair number and the project
page shows a before-and-after comparison. Only published projects are public.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional; otherwise the name is set as the wordmark beside the meniscus mark), accent colour (Lido red, Pool-tile blue, Deep teal, Box hedge, Damson — every one keeps text readable), the short descriptor beside the name |
| Home page — top | the line above the headline, the headline (put words between `*asterisks*` to set them in the water colour on a drawn waterline), the introduction, the main photo, the button and the second link (by default it jumps to the lanes) |
| The lanes | the pool on the home page: show it or not, its title and introduction, and for each lane (1 Build, 2 Renew, 3 Care) its name, its line and **what the form asks** in it — one item per line, four at most. Keep that list true to the questions of the lane's services (Services → each service's questions). Which service is in which lane is code (below) |
| Home page — sections | “Water, power and permission” (title and three notes — keep them general and honest: electrical work by a qualified electrician, water treatment to the makers' guidance, planning in general terms), the projects title and introduction, the four steps of “One length, from request to quotation”, the closing call to action |
| About page | title, introduction, text, photo, up to four principles |
| Service areas page | title, introduction, photo (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on Contact and Request a quote |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), Instagram, “Owner sign-in” link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish. Published words show at once; the pages search
engines read change at the next build (README, “Publishing”).

## Selling outside the UK

The demo business is in Guildford, so the samples are British: English as
written in the UK, pounds, the London time zone, metres and postcodes. A
business elsewhere changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`, `fr-FR`) sets how dates and amounts are written and
  the language every page declares (`<html lang>`, written into the pages at
  the next build). *Currency* — choose it before entering prices: it cannot
  change once amounts are recorded. *Time zone* — request times and the dates
  visitors may choose follow it (a new installation starts on UTC).
  *Measurements* — metric or imperial.
- **Number questions are in the business's unit.** A length question such as
  “Roughly how long is the pool?” asks in the unit *Measurements* names (m or
  ft); answers are stored as typed, never converted — so choose it before
  requests arrive. The default options of a few questions (“about 6 to 10 m”)
  are words: rewrite them in the dashboard for feet.
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`, so the international form (`+33 1 23 45 67 89`) works from
  anywhere. Visitors may type any number of 6–15 digits, with spaces,
  brackets, dots, dashes and a leading `+`.
- **Words that are code.** The form's own labels (“Postcode”, “Your name”…)
  and the page furniture are English in
  `src/quote/QuoteForm.tsx` and `src/components`; change them there for
  another language or for “ZIP code”. Everything the owner writes is in the
  dashboard.

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 contrast with white text and as text on limestone (`#f3eee4`) and coping (`#e4dbcb`) — check before adding one |
| Which service is in which lane | `src/site/lanes.ts` → `SERVICE_LANES` (slug → `build`, `renew` or `care`) | A service you add in the dashboard shows under “Also” on the services page and as “Something else” in the form until its slug is added here and the site rebuilt |
| Which step of the form a question appears on | `src/quote/QuoteForm.tsx` → `WHEN_KEYS` (“Where and when”); every other question of the service is on the lane's own step (“Your plans”, “The pool now”, “The care”) | — |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | DESIGN.md says what each is for |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's work.
They fill the home page, the service pages and the About and Areas pages
until the owner uploads photos in the dashboard — the dashboard's photos
always win. Projects never use bundled photos on a live website.

To change the bundled set itself: put your masters (at least 2000 px wide)
in a folder **outside** the repository, edit `photos.json` (one entry per
photo: id, master file, widths, crop, alternative text), then in this folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF and WebP at three or four widths to `public/photos/` and the
registry `src/site/photos.generated.ts`. Update PHOTOS.md with where each
photo came from and its licence. Never hotlink; never use a photo whose
licence you cannot state.

### What to leave alone

- The request form's rules (validation, request keys, retries, a changed
  form, a paused business) belong to the engine's form controller. Change the
  layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.

## Lanes

The three lanes are the site's organising idea: **1 Build** (new outdoor and
indoor pools, hot tubs and swim spas), **2 Renew** (renovation, plant room and
equipment), **3 Care** (pool care, hot tub and swim spa care). They are
different requests, so each service carries its own questions — an
installation asks where you are up to, the size and kind of pool, how a digger
would reach the garden and the planning position; a renovation asks what kind
of pool it is, what you would like done and what you have noticed; care asks
which care, how often, the cover and how the water is treated. Change the
questions in the dashboard (Services → a service → its questions; at most 12
each). The engine stores services, not lanes: the lane of each service is set
in `src/site/lanes.ts`.

## Your registrations and memberships

The demo names none, because a demonstration business has none. If you
belong to a trade association for pool and spa businesses, hold
manufacturers' dealerships or training, are registered with a scheme, or hold
insurance you want to mention, add it **in your own words** — in the About
page text or the footer's legal line — only when it is true and current.
Never copy wording from another business. The same goes for guarantees and
warranties: if you give one (or pass on a manufacturer's), say exactly what it
covers in your quotation, not on a banner.

## Electricity, water and permission, said honestly

- **Electrical work** on pool plant, hot tubs and swim spas is notifiable work
  for a qualified electrician (in England, under Part P of the Building
  Regulations). The site says so and never claims the business does it,
  unless you are — then say so in your own words, with your registration.
- **Water treatment** is described in general terms: tested, balanced and
  treated to the equipment makers' guidance. Do not add chemical levels,
  health claims or promises about water quality.
- **Planning permission** depends on the property: the defaults say so and
  name listed buildings, conservation areas, National Landscapes and the
  Green Belt as reasons it can change. Do not promise that a pool needs no
  permission.
- **The urgent notice** (Settings → Request form) shows when a visitor says
  equipment trips the electrics, sparks or smells of burning. It tells them
  to keep everyone out of the water, isolate it only if safe, call a
  qualified electrician and 999 if someone is hurt. Keep it that plain: a
  request form is not an emergency line.
