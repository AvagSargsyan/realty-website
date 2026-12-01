import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Navigation, Phone, type LucideIcon } from "lucide-react"
import { ContactForm } from "@/components/forms/ContactForm"
import { config } from "@/config"
import type { Dict } from "@/i18n/dictionaries"
import type { IntroContent } from "@/lib/pages"
import type { SiteSettings } from "@/lib/settings"
import type { Lang } from "@/types"

const MAP_QUERY = encodeURIComponent(config.officeMapQuery)
/** Google Maps links that need no API key: the place, and a route to it from where the visitor is */
const MAP_HREF = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`
const DIRECTIONS_HREF = `https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`

/** Contact page: contacts and hours come from Site settings; the office map is a Google Maps embed. */
export function ContactPage({ t, settings, intro, locale }: { t: Dict; settings: SiteSettings; intro: IntroContent; locale: Lang }) {
  const rows: { icon: LucideIcon; label: string; value: string; href?: string; external?: boolean }[] = [
    { icon: Phone, label: t.contact.phone, value: settings.phone, href: settings.phoneHref },
    { icon: MessageCircle, label: t.contact.whatsapp, value: t.contact.writeWhatsapp, href: settings.whatsappHref, external: true },
    { icon: Mail, label: t.contact.email, value: settings.email, href: `mailto:${settings.email}` },
    { icon: MapPin, label: t.contact.office, value: settings.address, href: MAP_HREF, external: true },
    { icon: Clock, label: t.contact.hours, value: settings.hours || t.contact.hoursValue },
  ]

  return (
    <div className="container-page pt-8 pb-20 md:pt-12">
      <div className="max-w-2xl border-b border-line pb-8">
        <h1 className="text-3xl leading-tight font-extrabold text-ink md:text-5xl">{intro.title}</h1>
        <p className="mt-4 text-lg text-muted-ink">{intro.intro}</p>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
        <ul className="divide-y divide-line self-start">
          {rows.map((r) => {
            const body = (
              <>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-iris-tint text-iris-ink">
                  <r.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-muted-ink">{r.label}</span>
                  <span className="mt-0.5 block font-semibold text-ink transition-colors group-hover:text-iris-ink">{r.value}</span>
                </span>
              </>
            )
            return (
              <li key={r.label} className="py-4 first:pt-0">
                {r.href ? (
                  <a href={r.href} {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex items-center gap-4">
                    {body}
                  </a>
                ) : (
                  <div className="flex items-center gap-4">{body}</div>
                )}
              </li>
            )
          })}
        </ul>

        <section aria-labelledby="contact-form" className="rounded-lg border border-line bg-background p-6 md:p-8">
          <h2 id="contact-form" className="mb-6 text-2xl font-extrabold text-ink">{t.contact.formTitle}</h2>
          <ContactForm />
        </section>
      </div>

      {/* The office: the map fills the width. From lg the address card sits on it, top right (Google's own
          place card is top left); narrower, it goes under the map so it never hides the pin */}
      <section aria-labelledby="contact-map" className="mt-16 overflow-hidden rounded-lg border border-line bg-surface lg:relative">
        <iframe
          title={t.contact.mapLabel}
          src={`https://maps.google.com/maps?q=${MAP_QUERY}&z=17&hl=${locale}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-80 w-full border-0 md:h-[28rem]"
        />
        <div className="border-t border-line bg-background p-5 lg:absolute lg:top-5 lg:right-5 lg:w-[22rem] lg:rounded-md lg:border lg:shadow-[0_12px_32px_-12px_rgba(22,21,43,0.35)]">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-iris-ink uppercase">
            <span className="h-px w-6 bg-brand-bright" aria-hidden="true" />
            {config.brand}
          </p>
          <h2 id="contact-map" className="mt-2 text-xl font-extrabold text-ink">{t.contact.mapTitle}</h2>
          <p className="mt-2 flex gap-2 text-muted-ink">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand-bright" aria-hidden="true" />
            <span>{settings.address}</span>
          </p>
          <p className="mt-1 flex gap-2 text-sm text-muted-ink">
            <Clock className="mt-0.5 size-4 shrink-0 text-brand-bright" aria-hidden="true" />
            <span>{settings.hours || t.contact.hoursValue}</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={DIRECTIONS_HREF} target="_blank" rel="noopener noreferrer" className="btn-primary h-10 px-4 text-sm">
              <Navigation className="size-4" aria-hidden="true" />
              {t.contact.directions}
            </a>
            <a
              href={MAP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="btn h-10 border border-line px-4 text-sm text-ink hover:border-iris-ink/40 hover:bg-surface"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              {t.contact.openMap}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
