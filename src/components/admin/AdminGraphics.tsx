// Plain <img>: static SVG files from public/brand, nothing to optimise
import { config } from '@/config'
import { LOGO_SRC } from '@/lib/brand'

/**
 * Admin branding (payload.config.ts → admin.components.graphics).
 * Logo: the login and "create account" screens. Both versions are rendered and custom.scss shows the
 * one that matches the admin's theme (html[data-theme]).
 */
export function AdminLogo() {
  return (
    <div className="brand-admin-logo">
      <img src={LOGO_SRC.onLight} alt={config.brandFull} className="brand-admin-logo__light" />
      <img src={LOGO_SRC.onDark} alt="" aria-hidden="true" className="brand-admin-logo__dark" />
    </div>
  )
}

/** Icon: the small mark in the admin's top-left corner (the site favicon). */
export function AdminIcon() {
  return <img src="/favicon.svg" alt="" className="brand-admin-icon" />
}
