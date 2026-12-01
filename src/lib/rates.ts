import 'server-only'

/**
 * Official exchange rates from the Central Bank of Armenia (api.cba.am, SOAP "ExchangeRatesLatest").
 * The bank gives AMD per unit of each currency; the site needs 1 USD in AMD, RUB and EUR.
 */
export type UsdRates = { amd: number; rub: number; eur: number; date: string }

const ENVELOPE =
  '<?xml version="1.0" encoding="utf-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">' +
  '<soap:Body><ExchangeRatesLatest xmlns="http://www.cba.am/" /></soap:Body></soap:Envelope>'

/** AMD for one unit of `iso`, from the response XML (rates are quoted per `Amount` units, e.g. 100 IRR) */
function amdPer(xml: string, iso: string): number | undefined {
  const block = xml.match(new RegExp(`<ExchangeRate><ISO>${iso}</ISO>([\\s\\S]*?)</ExchangeRate>`))?.[1]
  if (!block) return undefined
  const amount = Number(block.match(/<Amount>([\d.]+)<\/Amount>/)?.[1])
  const rate = Number(block.match(/<Rate>([\d.]+)<\/Rate>/)?.[1])
  return amount > 0 && rate > 0 ? rate / amount : undefined
}

export async function fetchCbaRates(): Promise<UsdRates> {
  const res = await fetch('https://api.cba.am/exchangerates.asmx', {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: '"http://www.cba.am/ExchangeRatesLatest"' },
    body: ENVELOPE,
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Error(`CBA rates: HTTP ${res.status}`)
  const xml = await res.text()
  const usd = amdPer(xml, 'USD')
  const rub = amdPer(xml, 'RUB')
  const eur = amdPer(xml, 'EUR')
  if (!usd || !rub || !eur) throw new Error('CBA rates: USD, RUB or EUR missing in the response')
  const date = xml.match(/<CurrentDate>([\d-]+)T/)?.[1] ?? new Date().toISOString().slice(0, 10)
  // Rounded like the values typed in Site settings: whole drams, 2 decimals for RUB, 4 for EUR
  return { amd: Math.round(usd * 100) / 100, rub: Math.round((usd / rub) * 100) / 100, eur: Math.round((usd / eur) * 10_000) / 10_000, date }
}
