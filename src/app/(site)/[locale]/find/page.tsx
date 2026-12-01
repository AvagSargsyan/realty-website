import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { FindView } from '@/components/pages/FindView'
import { isLocale } from '@/i18n/config'
import { DICTS } from '@/i18n/dictionaries'
import { getDistricts } from '@/lib/listings'
import { pageMetadata } from '@/lib/seo'

/** "Find me a property": the visitor's brief goes to Leads (kind "brief"). Texts come from the dictionaries. */
export async function generateMetadata({ params }: PageProps<'/[locale]/find'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, intro } = DICTS[locale].find
  return pageMetadata({ locale, path: '/find', title, description: intro })
}

export default async function Find({ params }: PageProps<'/[locale]/find'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <FindView districts={await getDistricts(locale)} />
}
