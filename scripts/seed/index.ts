/**
 * Fills a database with sample content: 21 districts and towns, 3 agents, the 3 sample reviews and 354
 * published listings with photos (the demo's 30 exactly, 270 more from the same generator, 24 daily
 * rentals and 30 in the province towns; enrich() adds plot sizes, extra facilities and "hot" labels).
 *
 *   pnpm seed           -> the database in .env.local (your Docker Postgres)
 *   pnpm seed:staging   -> the database and Blob store in .env.staging (see README)
 *
 * Safe to re-run: districts, agents, photos and listings are matched by key / email / file name /
 * code and updated instead of duplicated.
 */
import { config as loadEnv } from 'dotenv'

import { AGENTS, DISTRICTS, POOL_ALT, PROVINCE_TOWNS, type PhotoPool } from './data'
import { DEMO, enrich, generateListings, type SampleListing } from './generate'

const LOCALES = ['hy', 'en', 'ru'] as const
type Locale = (typeof LOCALES)[number]

// ---------- Which database ----------
// SEED_ENV, not a CLI flag: `payload run` doesn't pass extra arguments to the script
const seedEnv = process.env.SEED_ENV
if (seedEnv) {
  // Overrides what `payload run` loaded from .env.local
  const result = loadEnv({ path: `.env.${seedEnv}`, override: true })
  if (result.error) throw new Error(`Could not read .env.${seedEnv}: ${result.error.message}`)
}
const dbUrl = new URL(process.env.DATABASE_URL ?? '')
const target = `${dbUrl.hostname}${dbUrl.pathname}`
const storage = process.env.BLOB_READ_WRITE_TOKEN ? 'Vercel Blob' : 'local /media folder'
console.log(`\nSeeding ${target} (photos: ${storage})\n`)

// Asked for a remote environment but still pointing at this machine: stop before writing anything
const isLocal = ['localhost', '127.0.0.1', '::1'].includes(dbUrl.hostname)
if (seedEnv && (isLocal || !process.env.BLOB_READ_WRITE_TOKEN)) {
  console.error(`.env.${seedEnv} must set a remote DATABASE_URL and BLOB_READ_WRITE_TOKEN. Nothing was written.`)
  process.exit(1)
}

// Never sync the schema of a shared database from here: that marks it as a dev database and
// blocks `payload migrate` on every later deploy. Migrations alone shape staging and production.
if (seedEnv) process.env.PAYLOAD_DB_PUSH = 'false'

// Imported after the env is final: the config reads DATABASE_URL, the Blob token and
// PAYLOAD_DB_PUSH on import
const { default: config } = await import('@payload-config')
const { getPayload } = await import('payload')
const { DICTS } = await import('../../src/i18n/dictionaries')
const payload = await getPayload({ config })

// The demo's 30 listings plus 20 more from a second run of the same generator
const EXTRA = {
  seed: 20261107,
  startId: 422200,
  mix: [
    ['sale', 'apartment', 8],
    ['sale', 'house', 3],
    ['sale', 'commercial', 2],
    ['sale', 'land', 1],
    ['rent', 'apartment', 5],
    ['rent', 'commercial', 1],
  ],
} satisfies typeof DEMO
// 250 more from a third run (300 in total), enough for filters, counts and "Load more" to feel real.
// Its codes start well above the other runs, so they never collide.
const MORE = {
  seed: 20261111,
  startId: 426000,
  mix: [
    ['sale', 'apartment', 110],
    ['sale', 'house', 35],
    ['sale', 'commercial', 20],
    ['sale', 'land', 8],
    ['rent', 'apartment', 60],
    ['rent', 'commercial', 17],
  ],
} satisfies typeof DEMO
// PRO Realty's daily rentals (per day)
const DAILY = {
  seed: 20261201,
  startId: 430000,
  mix: [
    ['daily', 'apartment', 20],
    ['daily', 'house', 4],
  ],
} satisfies typeof DEMO
// Houses, apartments and land in the main towns of the other provinces
const PROVINCES = {
  seed: 20261202,
  startId: 432000,
  places: PROVINCE_TOWNS,
  mix: [
    ['sale', 'house', 12],
    ['sale', 'apartment', 10],
    ['sale', 'land', 4],
    ['rent', 'apartment', 4],
  ],
} satisfies typeof DEMO
const listings: SampleListing[] = enrich(
  [...generateListings(DEMO), ...generateListings(EXTRA), ...generateListings(MORE), ...generateListings(DAILY), ...generateListings(PROVINCES)],
  20261203,
)

/** Create or update one document in every locale: `fields(locale)` returns that locale's values. */
async function upsert<C extends 'districts' | 'agents' | 'properties' | 'reviews'>(
  collection: C,
  where: Record<string, { equals: unknown }>,
  fields: (locale: Locale) => Record<string, unknown>,
): Promise<number> {
  const existing = await payload.find({ collection, where, limit: 1, depth: 0 })
  let id = existing.docs[0]?.id as number | undefined
  for (const locale of LOCALES) {
    const data = fields(locale) as never
    if (id === undefined) id = (await payload.create({ collection, data, locale, depth: 0 })).id as number
    else await payload.update({ collection, id, data, locale, depth: 0 })
  }
  return id!
}

// ---------- Districts ----------
const districtIds: Record<string, number> = {}
for (const [order, d] of DISTRICTS.entries()) {
  districtIds[d.key] = await upsert('districts', { key: { equals: d.key } }, (l) => ({
    key: d.key,
    region: d.region,
    order,
    name: d.name[l],
  }))
}
console.log(`✓ ${DISTRICTS.length} districts`)

// ---------- Agents ----------
const agentIds: number[] = []
for (const a of AGENTS) {
  agentIds.push(
    await upsert('agents', { email: { equals: a.email } }, (l) => ({
      email: a.email,
      phone: a.phone,
      whatsapp: a.whatsapp,
      languages: [...a.languages],
      name: a.name[l],
    })),
  )
}
console.log(`✓ ${AGENTS.length} agents`)

// ---------- Reviews (the demo's three samples, matched by their Armenian name) ----------
const sampleReviews = DICTS.hy.home.reviews.items
for (const [i, r] of sampleReviews.entries()) {
  await upsert('reviews', { name: { equals: r.name } }, (l) => ({
    ...DICTS[l].home.reviews.items[i],
    rating: 5,
    published: true,
  }))
}
console.log(`✓ ${sampleReviews.length} reviews`)

// ---------- Photos ----------
const photoPools = new Map<string, PhotoPool>()
for (const l of listings) for (const p of l.photos) photoPools.set(p.id, p.pool)

const mediaIds = new Map<string, number>()
let downloaded = 0

async function ensurePhoto(unsplashId: string, pool: PhotoPool) {
  const name = `unsplash-${unsplashId}`
  const found = await payload.find({ collection: 'media', where: { filename: { like: name } }, limit: 1, depth: 0 })
  if (found.docs[0]) return mediaIds.set(unsplashId, found.docs[0].id)

  // About 1600 px JPEG; Payload converts it to WebP and makes the four sizes on upload
  const res = await fetch(`https://images.unsplash.com/${unsplashId}?fm=jpg&fit=crop&w=1600&q=80`, {
    signal: AbortSignal.timeout(30_000),
  })
  if (!res.ok) throw new Error(`Download failed for ${unsplashId}: HTTP ${res.status}`)
  const data = Buffer.from(await res.arrayBuffer())

  const alt = POOL_ALT[pool]
  const doc = await payload.create({
    collection: 'media',
    data: { alt: alt.hy },
    locale: 'hy',
    file: { data, mimetype: 'image/jpeg', name: `${name}.jpg`, size: data.length },
    depth: 0,
  })
  for (const locale of ['en', 'ru'] as const) {
    await payload.update({ collection: 'media', id: doc.id, data: { alt: alt[locale] }, locale, depth: 0 })
  }
  mediaIds.set(unsplashId, doc.id)
  downloaded++
}

// A few at a time: quick, without hammering Unsplash or the database
const queue = [...photoPools.entries()]
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      await ensurePhoto(next[0], next[1])
      process.stdout.write(`\r  photos: ${mediaIds.size}/${photoPools.size}`)
    }
  }),
)
console.log(`\n✓ ${photoPools.size} photos (${downloaded} downloaded, ${photoPools.size - downloaded} already there)`)

// ---------- Listings ----------
// Four at a time (each listing is several queries per language; one by one is slow on a remote database)
const pending = [...listings.entries()]
let saved = 0
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = pending.shift(); next; next = pending.shift()) {
      await saveListing(next[0], next[1])
      process.stdout.write(`\r  listings: ${++saved}/${listings.length}`)
    }
  }),
)
console.log(`\n✓ ${listings.length} listings\n\nDone.`)
process.exit(0)

async function saveListing(i: number, l: SampleListing) {
  await upsert('properties', { code: { equals: l.code } }, (locale) => ({
    code: l.code,
    status: 'published',
    deal: l.deal,
    type: l.type,
    tags: l.tags,
    title: l.title[locale],
    district: districtIds[l.district],
    street: l.street[locale],
    description: l.description[locale],
    priceUsd: l.priceUsd,
    oldPriceUsd: l.oldPriceUsd ?? null,
    area: l.area,
    landArea: l.landArea ?? null,
    ...(l.type === 'land'
      ? {}
      : {
          rooms: l.rooms,
          bedrooms: l.bedrooms,
          bathrooms: l.bathrooms,
          floor: l.floor,
          floors: l.floors,
          ceiling: l.ceiling,
          building: l.building,
          condition: l.condition,
        }),
    amenities: l.amenities,
    photos: l.photos.map((p) => mediaIds.get(p.id)!),
    agent: agentIds[i % agentIds.length],
  }))
}
