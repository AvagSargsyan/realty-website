"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { submitLead } from "@/app/actions/leads"
import { useT } from "@/i18n/client"
import { useBotCheck } from "@/components/forms/bot-check"
import { FormSuccess, leadErrorText } from "@/components/forms/ContactForm"
import { focusFirstError, isEmail, isPhone, SelectField, TextArea, TextField } from "@/components/forms/fields"
import { ROOMS, TYPES } from "@/lib/filters"
import { REGION_NAMES, REGIONS } from "@/lib/regions"
import { cn } from "@/lib/utils"
import type { Deal, ListingDistrict, PropertyType } from "@/types"

type Values = {
  deal: Deal
  type: PropertyType | ""
  /** "" = anywhere, "region:shirak" or "district:kentron" */
  where: string
  rooms: string
  budget: string
  notes: string
  name: string
  phone: string
  email: string
}
const INITIAL: Values = { deal: "sale", type: "", where: "", rooms: "", budget: "", notes: "", name: "", phone: "", email: "" }

/**
 * "Find me a property" (replaces prorealty.am's "Personal solutions" page): the visitor describes what
 * they want and an agent calls back with options. Saved as a Lead of kind "brief"; the wish is written
 * into the message as one readable line, in the visitor's language, followed by their notes.
 */
export function FindView({ districts }: { districts: ListingDistrict[] }) {
  const { t, lang } = useT()
  const formRef = useRef<HTMLFormElement>(null)
  const [v, setV] = useState<Values>(INITIAL)
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({})
  const [sent, setSent] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const [sending, startSending] = useTransition()
  const { widget, getToken } = useBotCheck(lang)

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setV((x) => ({ ...x, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const dealLabel = { sale: t.find.buy, rent: t.find.rent, daily: t.find.daily }
  const lastRooms = ROOMS[ROOMS.length - 1]

  /** "Looking for: Buy · Apartments · Kentron · 2 rooms · up to $150,000" */
  const summary = () => {
    const [kind, key] = v.where.split(":")
    const place = kind === "region" ? REGION_NAMES[key as keyof typeof REGION_NAMES]?.[lang] : districts.find((d) => d.key === key)?.name
    const rooms = v.rooms ? t.listings.roomsChip(Number(v.rooms)) : ""
    const parts = [dealLabel[v.deal], v.type && t.typePlural[v.type], place, rooms, v.budget.trim() && `${t.find.budget}: ${v.budget.trim()}`]
    return `${t.find.summary}: ${parts.filter(Boolean).join(" · ")}`
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const er: typeof errors = {}
    if (!v.name.trim()) er.name = t.form.required
    if (!v.phone.trim()) er.phone = t.form.required
    else if (!isPhone(v.phone)) er.phone = t.form.invalidPhone
    if (v.email.trim() && !isEmail(v.email)) er.email = t.form.invalidEmail
    setErrors(er)
    if (Object.keys(er).length) return focusFirstError(formRef.current)
    const website = new FormData(e.currentTarget as HTMLFormElement).get("website")
    setFailed(null)
    startSending(async () => {
      const res = await submitLead({
        kind: "brief",
        locale: lang,
        name: v.name,
        phone: v.phone,
        email: v.email || undefined,
        message: [summary(), v.notes.trim()].filter(Boolean).join("\n\n"),
        website: typeof website === "string" ? website : undefined,
        botToken: await getToken(),
      })
      if (!res.ok) return setFailed(leadErrorText(res.error, t))
      setSent(true)
      window.scrollTo({ top: 0, behavior: "smooth" })
    })
  }

  const legend = "mb-5 font-heading text-lg font-extrabold text-ink"

  return (
    <div className="container-page pt-8 pb-20 md:pt-12">
      <div className="mx-auto max-w-3xl">
        <div className="border-b border-line pb-8">
          <h1 className="text-3xl leading-tight font-extrabold text-ink md:text-5xl">{t.find.title}</h1>
          <p className="mt-4 text-lg text-muted-ink">{t.find.intro}</p>
        </div>

        {sent ? (
          <div className="mt-10 rounded-lg border border-line p-8">
            <FormSuccess
              title={t.find.successTitle}
              body={t.find.successBody}
              action={
                <button type="button" className="btn-secondary" onClick={() => { setV(INITIAL); setSent(false) }}>
                  {t.find.another}
                </button>
              }
            />
          </div>
        ) : (
          <form ref={formRef} onSubmit={onSubmit} noValidate className="relative mt-10 grid gap-10">
            <fieldset className="grid gap-5">
              <legend className={legend}>{t.find.wish}</legend>
              <div>
                <p className="mb-1.5 text-sm font-semibold text-ink" id="find-deal-label">{t.find.deal}</p>
                <div role="radiogroup" aria-labelledby="find-deal-label" className="inline-flex flex-wrap rounded-md bg-surface p-1">
                  {(["sale", "rent", "daily"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={v.deal === d}
                      onClick={() => setV((x) => ({ ...x, deal: d }))}
                      className={cn("h-10 rounded-sm px-5 text-sm font-semibold transition-colors", v.deal === d ? "bg-iris text-white shadow-sm" : "text-ink/75 hover:text-ink")}
                    >
                      {dealLabel[d]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField label={t.find.type} value={v.type} onChange={set("type")}>
                  <option value="">{t.find.anyType}</option>
                  {TYPES.map((k) => <option key={k} value={k}>{t.typePlural[k]}</option>)}
                </SelectField>
                <SelectField label={t.find.where} value={v.where} onChange={set("where")}>
                  <option value="">{t.find.anywhere}</option>
                  {/* A whole region first, then its districts and towns */}
                  {REGIONS.filter((region) => districts.some((d) => d.region === region)).map((region) => (
                    <optgroup key={region} label={REGION_NAMES[region][lang]}>
                      <option value={`region:${region}`}>{REGION_NAMES[region][lang]}</option>
                      {districts.filter((d) => d.region === region).map((d) => (
                        <option key={d.key} value={`district:${d.key}`}>{d.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </SelectField>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField label={t.find.rooms} value={v.rooms} onChange={set("rooms")}>
                  <option value="">{t.find.anyRooms}</option>
                  {ROOMS.map((n) => <option key={n} value={n}>{n === lastRooms ? `${n}+` : n}</option>)}
                </SelectField>
                <TextField label={t.find.budget} hint={t.form.optional} placeholder={t.find.budgetHint} value={v.budget} onChange={set("budget")} />
              </div>
              <TextArea label={t.find.notes} hint={t.form.optional} value={v.notes} onChange={set("notes")} />
            </fieldset>

            <fieldset className="grid gap-5 border-t border-line pt-8">
              <legend className={cn(legend, "float-left w-full")}>{t.find.contactDetails}</legend>
              <div className="clear-both grid gap-5 sm:grid-cols-2">
                <TextField label={t.form.name} autoComplete="name" value={v.name} onChange={set("name")} error={errors.name} />
                <TextField label={t.form.phone} type="tel" inputMode="tel" autoComplete="tel" placeholder="+374 ..." value={v.phone} onChange={set("phone")} error={errors.phone} />
              </div>
              <TextField label={t.form.email} hint={t.form.optional} type="email" autoComplete="email" value={v.email} onChange={set("email")} error={errors.email} />
            </fieldset>

            {/* Honeypot: hidden from people and screen readers; bots that fill it are ignored by the server */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="pointer-events-none absolute top-0 left-0 size-px overflow-hidden opacity-0" />
            {widget}
            {failed && (
              <p role="alert" className="text-sm text-destructive">
                {failed}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <p className="text-xs text-muted-ink">{t.form.demoNote}</p>
              <button type="submit" disabled={sending} aria-busy={sending} className="btn-accent">{t.find.send}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
