import { describe, expect, it } from 'vitest'

import { applyFilters, EMPTY, facetCount, matchesFilters, parseQuery, readFilters, writeFilters, type DistrictNames, type IndexRow } from '@/lib/filters'

/** Pure functions only: no database needed. */

const DISTRICTS: DistrictNames = {
  kentron: { hy: 'Կենտրոն', en: 'Kentron', ru: 'Кентрон' },
  gyumri: { hy: 'Գյումրի', en: 'Gyumri', ru: 'Гюмри' },
}
const RATES = { USD: 1, AMD: 400, RUB: 80, EUR: 0.8 }

const row = (over: Partial<IndexRow>): IndexRow => ({
  id: 1, deal: 'sale', type: 'apartment', region: 'yerevan', district: 'kentron', rooms: 2, priceUsd: 100_000, area: 60,
  landArea: 0, floor: 3, floors: 9, tags: [], updatedAt: '2026-12-01', street: 'abovyan street աբովյան улица абовяна', text: '', ...over,
})

describe('parseQuery', () => {
  const parse = (q: string) => parseQuery(q, DISTRICTS, RATES)

  it('understands daily rent before plain rent, in all three languages', () => {
    expect(parse('daily rent in Kentron')).toMatchObject({ deal: 'daily', district: ['kentron'] })
    expect(parse('квартира посуточно')).toMatchObject({ deal: 'daily', type: ['apartment'] })
    expect(parse('օրավարձով բնակարան')).toMatchObject({ deal: 'daily', type: ['apartment'] })
    expect(parse('apartment for rent')).toMatchObject({ deal: 'rent' })
  })

  it('finds a province when no district matches', () => {
    expect(parse('дом в Ширак')).toMatchObject({ region: ['shirak'], type: ['house'] })
    expect(parse('house in Gyumri')).toMatchObject({ district: ['gyumri'], type: ['house'] })
  })

  it('caps rooms at 7 ("7 or more")', () => {
    expect(parse('9 rooms')).toMatchObject({ rooms: [7] })
  })

  it('reads prices with a currency sign and converts them to USD', () => {
    expect(parse('2 rooms under €200k')).toMatchObject({ rooms: [2], priceMax: 250_000 })
    expect(parse('до 40 млн ֏')).toMatchObject({ priceMax: 100_000 })
  })
})

describe('filters', () => {
  it('round-trips the new URL keys', () => {
    const p = new URLSearchParams('deal=daily&region=shirak&street=Vard&landAreaMin=500&floorsMax=5&rooms=7&tag=hot&building=other')
    const f = readFilters(p, Object.keys(DISTRICTS))
    expect(f).toMatchObject({ deal: 'daily', region: ['shirak'], street: 'Vard', landAreaMin: 500, floorsMax: 5, rooms: [7], tag: ['hot'], building: ['other'] })
    expect(writeFilters(f, new URLSearchParams()).toString()).toBe(
      'deal=daily&region=shirak&rooms=7&landAreaMin=500&floorsMax=5&building=other&tag=hot&street=Vard',
    )
  })

  it('treats region and district as one "where": either matches', () => {
    const f = { ...EMPTY, region: ['shirak' as const], district: ['kentron'] }
    expect(matchesFilters(row({ region: 'shirak', district: 'gyumri' }), f)).toBe(true)
    expect(matchesFilters(row({ district: 'kentron' }), f)).toBe(true)
    expect(matchesFilters(row({ region: 'lori', district: 'vanadzor' }), f)).toBe(false)
  })

  it('drops listings without a plot or building height when those ranges are used', () => {
    expect(matchesFilters(row({ landArea: 0 }), { ...EMPTY, landAreaMin: 1 })).toBe(false)
    expect(matchesFilters(row({ type: 'house', landArea: 900 }), { ...EMPTY, landAreaMin: 500 })).toBe(true)
    expect(matchesFilters(row({ floors: 0 }), { ...EMPTY, floorsMax: 5 })).toBe(false)
  })

  it('matches part of a street name in any language', () => {
    expect(matchesFilters(row({}), { ...EMPTY, street: 'Абовяна' })).toBe(true)
    expect(matchesFilters(row({}), { ...EMPTY, street: 'teryan' })).toBe(false)
  })

  it('counts "7 rooms" as 7 or more', () => {
    const rows = [row({ id: 1, rooms: 6 }), row({ id: 2, rooms: 7 }), row({ id: 3, rooms: 9 })]
    expect(applyFilters(rows, { ...EMPTY, rooms: [7] }, 'newest').map((r) => r.id).sort()).toEqual([2, 3])
  })

  it('counts a region facet as if only that place were picked', () => {
    const rows = [row({ id: 1 }), row({ id: 2, region: 'shirak', district: 'gyumri' })]
    expect(facetCount(rows, { ...EMPTY, district: ['kentron'] }, 'region', 'shirak')).toBe(1)
  })
})
