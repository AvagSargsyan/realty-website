"use client"

import { usePathname } from "next/navigation"
import { MessageCircle, MessagesSquare, Phone, PhoneCall, Send } from "lucide-react"
import { useT } from "@/i18n/client"
import { useSettings } from "@/components/providers/SettingsProvider"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

/**
 * Floating "Contact us" button (bottom right) with Call, WhatsApp, Viber and Telegram, like the contact
 * bar on prorealty.am. Not on property pages: they have their own contact panel and phone bar.
 */
export function ContactFab() {
  const { t } = useT()
  const settings = useSettings()
  const pathname = usePathname()
  if (pathname.includes("/property/")) return null

  const items = [
    { href: settings.phoneHref, icon: Phone, label: `${t.property.call} · ${settings.phone}` },
    { href: settings.whatsappHref, icon: MessageCircle, label: t.property.whatsapp, external: true },
    settings.viberHref && { href: settings.viberHref, icon: PhoneCall, label: t.property.viber },
    settings.socials.telegram && { href: settings.socials.telegram, icon: Send, label: "Telegram", external: true },
  ].filter(Boolean) as { href: string; icon: typeof Phone; label: string; external?: boolean }[]

  return (
    <div className="fixed right-4 bottom-4 z-40 md:right-6 md:bottom-6">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t.property.contactUs}
          title={t.property.contactUs}
          // The light ring keeps it visible over the dark footer
          className="grid size-12 place-items-center rounded-full bg-iris text-white shadow-[0_12px_30px_-10px_rgba(11,31,39,0.6)] ring-2 ring-white/25 transition-[background-color,translate] duration-200 hover:-translate-y-0.5 hover:bg-iris-soft data-[state=open]:bg-iris-soft md:size-14"
        >
          <MessagesSquare className="size-5 md:size-6" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" sideOffset={10} className="w-auto min-w-56">
          {items.map((i) => (
            <DropdownMenuItem key={i.href} asChild className="py-2.5">
              <a href={i.href} {...(i.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <i.icon className="text-iris-ink" aria-hidden="true" />
                {i.label}
              </a>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
