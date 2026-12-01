import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { fetchCbaRates } from '@/lib/rates'

/**
 * Daily exchange-rate update (Vercel Cron, see vercel.json): the Central Bank of Armenia's rates go into
 * Site settings → Exchange rates, and saving the global refreshes the site's prices (revalidateSite).
 * If the bank can't be reached, the last rates stay.
 *
 * Vercel sends "Authorization: Bearer $CRON_SECRET" when CRON_SECRET is set; then only that is accepted.
 * Without it the route still works but runs at most once an hour, so calling it by hand does no harm
 * (it only copies public rates from the bank).
 */
export const dynamic = 'force-dynamic'

const HOUR = 60 * 60 * 1000

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  }

  const payload = await getPayload({ config })
  const current = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const last = current.rates?.updatedOn ? new Date(current.rates.updatedOn).getTime() : 0
  if (!secret && Date.now() - last < HOUR) {
    return NextResponse.json({ ok: true, skipped: 'updated less than an hour ago', rates: current.rates })
  }

  try {
    const r = await fetchCbaRates()
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { rates: { amd: r.amd, rub: r.rub, eur: r.eur, updatedOn: new Date().toISOString() } },
      overrideAccess: true,
    })
    return NextResponse.json({ ok: true, rates: r })
  } catch (err) {
    console.error('Exchange rates update failed; keeping the last rates', err)
    return NextResponse.json({ ok: false, error: 'fetch failed, last rates kept' }, { status: 502 })
  }
}
