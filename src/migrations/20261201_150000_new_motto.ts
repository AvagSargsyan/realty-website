import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * The home page motto changed in the dictionaries. A hero title or intro still holding the old
 * default (copied into the Home page global when it was saved in the admin) would hide the new one,
 * so those are cleared and the page falls back to the dictionary text. Edited texts are kept.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "home_page_locales" SET "hero_title" = NULL
  WHERE "hero_title" IN (
    'Գտեք ձեր երազած տունը Երևանում',
    'Find a home you’ll love in Yerevan',
    'Найдите дом своей мечты в Ереване'
  );
  UPDATE "home_page_locales" SET "hero_intro" = NULL
  WHERE "hero_intro" IN (
    'Բնակարաններ, առանձնատներ և կոմերցիոն տարածքներ վաճառքի և վարձակալության համար՝ ընտրված և ստուգված մեր գործակալների կողմից։',
    'Apartments, houses and commercial space for sale and rent, chosen and checked by our agents.',
    'Квартиры, дома и коммерческие помещения на продажу и в аренду — отобранные и проверенные нашими агентами.'
  );`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Nothing to undo: cleared texts fall back to the dictionary
}
