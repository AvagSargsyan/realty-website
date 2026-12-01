"use client"

import { useSyncExternalStore } from "react"
import { Link2, MessageCircle, MoreHorizontal, Send, Share2 } from "lucide-react"
import { useT } from "@/i18n/client"
import { useToast } from "@/components/ui/toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
    <path d="M14 8h2.5V4.5H14c-2.2 0-4 1.8-4 4V11H7.5v3.5H10V20h3.5v-5.5H16l.5-3.5h-3V8.5c0-.3.2-.5.5-.5Z" />
  </svg>
)

// navigator.share exists only in the browser (and mostly on phones): read it after hydration
const noop = () => () => {}
const useCanNativeShare = () => useSyncExternalStore(noop, () => typeof navigator !== "undefined" && "share" in navigator, () => false)

/**
 * Share a listing: WhatsApp, Telegram, Facebook (the ways listings get passed around in Armenia),
 * copy the link, and the phone's own share sheet where there is one.
 */
export function ShareMenu({ title, className }: { title: string; className?: string }) {
  const { t } = useT()
  const toast = useToast()
  const canNativeShare = useCanNativeShare()

  const url = () => window.location.href
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer")
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url())
      toast.show(t.property.linkCopied)
    } catch {
      // Clipboard blocked (e.g. an old browser): nothing to do, the address bar still has the link
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={className}>
        <Share2 className="size-4" aria-hidden="true" />
        {t.property.share}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="min-w-52">
        <DropdownMenuItem className="py-2" onSelect={() => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url()}`)}`)}>
          <MessageCircle aria-hidden="true" /> WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem className="py-2" onSelect={() => open(`https://t.me/share/url?url=${encodeURIComponent(url())}&text=${encodeURIComponent(title)}`)}>
          <Send aria-hidden="true" /> Telegram
        </DropdownMenuItem>
        <DropdownMenuItem className="py-2" onSelect={() => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`)}>
          <FacebookIcon /> Facebook
        </DropdownMenuItem>
        <DropdownMenuItem className="py-2" onSelect={copy}>
          <Link2 aria-hidden="true" /> {t.property.copyLink}
        </DropdownMenuItem>
        {canNativeShare && (
          <DropdownMenuItem className="py-2" onSelect={() => navigator.share({ title, url: url() }).catch(() => {})}>
            <MoreHorizontal aria-hidden="true" /> {t.property.shareMore}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
