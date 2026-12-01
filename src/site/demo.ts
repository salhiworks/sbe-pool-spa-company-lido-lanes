// The demo: a complete fictional Meniscus Pools & Spas, run entirely in the
// browser by the engine's Demo Engine (`npm run dev:demo`, `npm run
// build:demo`). It makes no Supabase or Resend request and is never indexed.
// Everything here is invented: the business, its contact details (a reserved
// .example domain and an Ofcom drama-range number) and the requests. The
// projects are EXAMPLES of how Meniscus presents its work, illustrated with
// real stock photographs (Pexels, PHOTOS.md): they describe only what each
// photograph shows — no client, place, date, "before" state or outcome is
// claimed. No prices are set: a starting price is the owner's to choose
// (CUSTOMIZE.md).
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
});
const EXAMPLE = 'An example of how finished work is presented here, illustrated with a stock photograph (credited in the starter). The notes describe what the photograph shows.';

export const demo: DemoOptions = {
  niche,
  storageKey: 'meniscus-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Pools and spas · Guildford and Surrey',
    'home.intro': 'New outdoor and indoor pools, hot tubs and swim spas across Guildford and the Surrey Hills; renovations of the pool you already have; and care through the seasons — each quoted only after we have seen the site.',
    'about.intro': 'Meniscus Pools & Spas designs and builds outdoor and indoor pools, hot tubs and swim spas around Guildford, renovates the pools already there and looks after them through the seasons.',
    'areas.intro': 'Most of our work is in and around Guildford, from Woking to the Surrey Hills villages. If your town is not listed, ask anyway — we will tell you straight away whether we can help.',
    'footer.note': 'Pools and spas, built, renewed and kept — Guildford and Surrey.',
    'seo.description': 'Meniscus Pools & Spas, Guildford: outdoor and indoor pools, hot tubs and swim spas designed and installed; pool renovation and plant room upgrades; pool and hot tub care through the seasons.',
  },
  business: {
    name: 'Meniscus Pools & Spas',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'hello@meniscus-pools.example',
    phone: '01632 960 418',
  },
  prices: {
    'outdoor-pools': { startingPriceMinor: null },
    'indoor-pools': { startingPriceMinor: null },
    'hot-tubs-and-swim-spas': { startingPriceMinor: null },
    'pool-renovation': { startingPriceMinor: null },
    'plant-room-and-equipment': { startingPriceMinor: null },
    'pool-care': { startingPriceMinor: null },
    'hot-tub-care': { startingPriceMinor: null },
  },
  areas: [
    { name: 'Guildford', postcodePrefixes: ['GU1', 'GU2', 'GU4'] },
    { name: 'Godalming', postcodePrefixes: ['GU7', 'GU8'] },
    { name: 'Shere and the Tillingbourne valley', postcodePrefixes: ['GU5'] },
    { name: 'Cranleigh', postcodePrefixes: ['GU6'] },
    { name: 'Woking', postcodePrefixes: ['GU21', 'GU22'] },
    { name: 'Farnham', postcodePrefixes: ['GU9', 'GU10'] },
    { name: 'Haslemere', postcodePrefixes: ['GU27'] },
    { name: 'Dorking', postcodePrefixes: ['RH4', 'RH5'] },
  ],
  projects: [
    {
      slug: 'pool-in-a-timber-deck',
      title: 'A pool set into a timber deck',
      summary: 'Example: a rectangular pool with corner steps and a patterned tile band, in a dark timber deck beside the house.',
      story: `${EXAMPLE}\n\nA deck brought right up to a pool's edge needs a firm, level frame and a coping that the boards can meet cleanly. The photograph shows a rectangular pool with a patterned band of tiles at the waterline, steps in one corner, a pale coping and a dark timber deck running up to a timber-clad house.`,
      services: ['outdoor-pools'],
      featured: true,
      images: [photo('proj-deck')],
    },
    {
      slug: 'pool-house-at-the-end-of-the-garden',
      title: 'A pool house at the end of the garden',
      summary: 'Example: a brick pool house with tall glazed doors, a pool and box hedges in front, pine trees behind.',
      story: `${EXAMPLE}\n\nA pool house can hold the plant room, a changing room and somewhere to sit out of the sun, and is often what needs planning permission. The photograph shows a brick pool house with arched, glazed doors at the end of a formal garden, the pool low behind clipped box hedges and tall pines beyond.`,
      services: ['outdoor-pools'],
      featured: true,
      images: [photo('proj-pool-house')],
    },
    {
      slug: 'curved-edge-indoor-pool',
      title: 'A curved edge, indoors',
      summary: 'Example: the rounded edge of an indoor pool, in green-tinted light from tall windows.',
      story: `${EXAMPLE}\n\nCurved edges are formed in the structure and finished with small tiles or mosaic that can follow the line. The photograph shows a curving pool edge under the reflection of tall window frames, the whole scene tinted green by the light.`,
      services: ['indoor-pools'],
      featured: true,
      images: [photo('proj-curve')],
    },
    {
      slug: 'water-spout-and-stone-wall',
      title: 'A water spout and a stone wall',
      summary: 'Example: a small indoor pool with a stainless steel spout falling from a stone-tiled wall.',
      story: `${EXAMPLE}\n\nA water feature is part of the pool's circulation, with its own pump or valve, and is planned with the plant room. The photograph shows a stainless steel spout falling from a pale stone wall into a small indoor pool, with dark mosaic along the waterline and a darker stone wall beside it.`,
      services: ['indoor-pools'],
      images: [photo('proj-spout')],
    },
    {
      slug: 'mosaic-steps',
      title: 'Mosaic steps into the shallow end',
      summary: 'Example: broad steps under clear water, tiled in pale blue mosaic with darker edges.',
      story: `${EXAMPLE}\n\nRetiling steps is a common part of a renovation: a contrasting tile on each edge shows where one step ends and the next begins. The photograph shows broad steps under clear water, tiled in pale blue mosaic, each step edged in a darker blue.`,
      services: ['pool-renovation'],
      images: [photo('proj-steps')],
    },
    {
      slug: 'hot-tub-above-the-lake',
      title: 'A hot tub above the lake',
      summary: 'Example: a wood-clad hot tub with its cover raised, among pine trees above a lake.',
      story: `${EXAMPLE}\n\nA hot tub outdoors needs a level base, a dedicated electrical supply installed by a qualified electrician, and a good cover that is used. The photograph shows a wood-clad hot tub with its cover lifted, on a terrace among pine trees, with a lake and hills below.`,
      services: ['hot-tubs-and-swim-spas', 'hot-tub-care'],
      images: [photo('proj-lake-tub')],
    },
  ],
  leads: [
    { name: 'Harriet Ellingham', service: 'outdoor-pools', ageHours: 5, status: 'new', area: 'Shere and the Tillingbourne valley', seen: false, note: 'A pool beside the orchard; the house is listed, so planning first.' },
    { name: 'Tomasz Wierzbicki', service: 'pool-care', ageHours: 30, status: 'contacted', area: 'Godalming' },
    { name: 'Priya Ramanathan', service: 'pool-renovation', ageHours: 80, status: 'quote_sent', estimatedValueMinor: 1850000, area: 'Cranleigh' },
    { name: 'Oliver Ashdown', service: 'hot-tubs-and-swim-spas', ageHours: 170, status: 'won', estimatedValueMinor: 640000, area: 'Farnham' },
  ],
  owner: { email: 'owner@meniscus-pools.example', password: 'meniscus-demo' },
};

export default demo;
