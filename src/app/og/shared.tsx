import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { BRAND_COLORS, LOGO_RATIO, LOGO_SRC } from '@/lib/brand'

/**
 * Shared parts of the generated share images (Open Graph, 1200×630).
 * Fonts: ImageResponse can't read woff2, so assets/og-fonts holds woff copies of the site's Manrope
 * (Latin + Cyrillic) and Noto Sans Armenian, bold weights only (SIL Open Font License, see the folder).
 * next.config.ts includes that folder in the /og functions.
 */

const font = (file: string) => readFile(join(process.cwd(), 'assets/og-fonts', file))

const [latin7, latin8, cyr7, cyr8, arm7, arm8] = await Promise.all([
  font('manrope-latin-700-normal.woff'),
  font('manrope-latin-800-normal.woff'),
  font('manrope-cyrillic-700-normal.woff'),
  font('manrope-cyrillic-800-normal.woff'),
  font('noto-sans-armenian-armenian-700-normal.woff'),
  font('noto-sans-armenian-armenian-800-normal.woff'),
])

/** Glyphs missing in one font are taken from the next, so all three scripts render. */
export const OG_FONTS = [
  { name: 'Manrope', data: latin7, weight: 700 as const, style: 'normal' as const },
  { name: 'Manrope', data: latin8, weight: 800 as const, style: 'normal' as const },
  { name: 'Manrope', data: cyr7, weight: 700 as const, style: 'normal' as const },
  { name: 'Manrope', data: cyr8, weight: 800 as const, style: 'normal' as const },
  { name: 'Noto Sans Armenian', data: arm7, weight: 700 as const, style: 'normal' as const },
  { name: 'Noto Sans Armenian', data: arm8, weight: 800 as const, style: 'normal' as const },
]

export const OG_SIZE = { width: 1200, height: 630 }

/** Served from the CDN for a day, refreshed in the background for a week (URLs change after edits anyway). */
export const OG_HEADERS = { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' }

export const COLORS = { ink: BRAND_COLORS.ink, iris: BRAND_COLORS.petrol, gold: BRAND_COLORS.goldLight, white: '#ffffff', mist: '#c8d7dc' }

// The logo version for dark backgrounds (silver and gold), as a data URL for <img>.
// next.config.ts includes the file in the /og functions.
const logoOnDark = `data:image/svg+xml;base64,${(await readFile(join(process.cwd(), 'public', LOGO_SRC.onDark))).toString('base64')}`

/** The PRO Realty logo (public/brand/logo-on-dark.svg) at the given width. */
export function LogoMark({ width = 300 }: { width?: number }) {
  // Plain <img>: ImageResponse doesn't render next/image
  return <img src={logoOnDark} width={width} height={Math.round(width / LOGO_RATIO)} alt="" />
}
