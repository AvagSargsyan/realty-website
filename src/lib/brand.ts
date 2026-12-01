/**
 * Brand assets and colours shared by server code (OG images, admin) and the browser.
 * Kept out of 'use client' modules: a server component importing a value from one gets a client
 * reference instead of the value (see src/lib/theme.ts).
 */

/**
 * PRO Realty logo in public/brand, from the company's vector logo (prorealty.am/images/logo.svg):
 * - onDark: the original, silver "PRO" and lettering with the gold buildings, for dark surfaces;
 * - onLight: the same shapes with the lettering in the site's ink, for light surfaces.
 */
export const LOGO_SRC = { onLight: '/brand/logo-on-light.svg', onDark: '/brand/logo-on-dark.svg' }

/** Width / height of the logo files (viewBox 0 0 359 216.3) */
export const LOGO_RATIO = 359 / 216.3

/** The logo's gold (decoration) and the site's petrol, for places that can't read the CSS tokens */
export const BRAND_COLORS = { gold: '#a29167', goldLight: '#ddd0b9', ink: '#0b1f27', petrol: '#0c4a60' }
