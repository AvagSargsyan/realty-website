import type { Lang, Region } from "@/types"

/** Yerevan first, then the provinces in alphabetical (English) order; the filter panel uses this order. */
export const REGION_NAMES: Record<Region, Record<Lang, string>> = {
  yerevan: { hy: "Երևան", en: "Yerevan", ru: "Ереван" },
  aragatsotn: { hy: "Արագածոտն", en: "Aragatsotn", ru: "Арагацотн" },
  ararat: { hy: "Արարատ", en: "Ararat", ru: "Арарат" },
  armavir: { hy: "Արմավիր", en: "Armavir", ru: "Армавир" },
  gegharkunik: { hy: "Գեղարքունիք", en: "Gegharkunik", ru: "Гегаркуник" },
  kotayk: { hy: "Կոտայք", en: "Kotayk", ru: "Котайк" },
  lori: { hy: "Լոռի", en: "Lori", ru: "Лори" },
  shirak: { hy: "Շիրակ", en: "Shirak", ru: "Ширак" },
  syunik: { hy: "Սյունիք", en: "Syunik", ru: "Сюник" },
  tavush: { hy: "Տավուշ", en: "Tavush", ru: "Тавуш" },
  vayotsDzor: { hy: "Վայոց ձոր", en: "Vayots Dzor", ru: "Вайоц Дзор" },
}

export const REGIONS = Object.keys(REGION_NAMES) as Region[]
