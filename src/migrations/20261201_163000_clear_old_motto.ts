import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Follow-up to 20261201_150000_new_motto, which cleared only the exact old defaults: staging held the
 * old motto in other wording (typed in the admin: "Գտեք ձեր երազանքի տունը Երևանում"). Any hero title
 * still about a "dream home" (hy/en/ru) is cleared, so the new dictionary motto shows. Pre-launch, so no
 * client wording is lost; other edited texts are kept.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "home_page_locales" SET "hero_title" = NULL
  WHERE "hero_title" ~* '(երազ|dream|мечт|you’ll love|you''ll love)';
  UPDATE "home_page_locales" SET "hero_intro" = NULL
  WHERE "hero_intro" ~* '^(Բնակարաններ, առանձնատներ և կոմերցիոն|Apartments, houses and commercial space for sale and rent|Квартиры, дома и коммерческие помещения на продажу)';`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Nothing to undo: cleared texts fall back to the dictionary
}
