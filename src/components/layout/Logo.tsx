"use client"

import { Link } from "@/i18n/client"
import { cn } from "@/lib/utils"
import { config } from "@/config"
import { LOGO_SRC } from "@/lib/brand"

/**
 * PRO Realty logo (files and versions: src/lib/brand.ts).
 * Plain <img>: static SVG files, nothing to optimise, cached by the CDN.
 */
export function BrandLogo({
  className,
  tone = "auto",
  alt = config.brandFull,
}: {
  className?: string
  /** "dark" = dark lettering for light backgrounds, "light" = silver for dark backgrounds, "auto" follows the site theme */
  tone?: "dark" | "light" | "auto"
  alt?: string
}) {
  if (tone !== "auto") {
    return <img src={tone === "dark" ? LOGO_SRC.onLight : LOGO_SRC.onDark} alt={alt} className={cn("block w-auto", className)} />
  }
  // "auto": both are in the HTML and CSS (the `dark` class set before paint) shows one, so the logo is
  // right on the first paint and never flips after hydration. The hidden one is not loaded twice by
  // screen readers: it is aria-hidden with an empty alt.
  return (
    <>
      <img src={LOGO_SRC.onLight} alt={alt} className={cn("block w-auto dark:hidden", className)} />
      <img src={LOGO_SRC.onDark} alt="" aria-hidden="true" className={cn("hidden w-auto dark:block", className)} />
    </>
  )
}

/** Header/footer logo link. Static: no hover movement. */
export function Logo({ className, tone }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link href="/" className={cn("inline-flex shrink-0 items-center", className)} aria-label={`${config.brandFull}: home`}>
      <BrandLogo tone={tone ?? "auto"} className="h-14" alt="" />
    </Link>
  )
}
