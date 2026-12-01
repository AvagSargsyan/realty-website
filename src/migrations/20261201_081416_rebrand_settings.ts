import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "phone" SET DEFAULT '+374 41 30 40 00';
  ALTER TABLE "site_settings" ALTER COLUMN "whatsapp" SET DEFAULT '37441304000';
  ALTER TABLE "site_settings" ALTER COLUMN "email" SET DEFAULT 'info@prorealty.am';
  ALTER TABLE "site_settings" ALTER COLUMN "socials_facebook" SET DEFAULT 'https://www.facebook.com/profile.php?id=61554657894866';
  ALTER TABLE "site_settings" ALTER COLUMN "socials_instagram" SET DEFAULT 'https://www.instagram.com/pro_real_estate_agency';
  ALTER TABLE "site_settings" ALTER COLUMN "socials_telegram" SET DEFAULT 'https://t.me/+37441304000';
  ALTER TABLE "site_settings" ADD COLUMN "viber" varchar DEFAULT '37441304000';
  ALTER TABLE "site_settings" ADD COLUMN "socials_tiktok" varchar DEFAULT 'https://www.tiktok.com/@pro_realty_yerevan';
  ALTER TABLE "site_settings" ADD COLUMN "socials_youtube" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "rates_eur" numeric DEFAULT 0.86 NOT NULL;`)

  // ---- Rebrand Avenue → PRO Realty in data saved before (staging; production is empty) ----
  // Contacts that still hold the old Avenue placeholders get PRO Realty's public details.
  await db.execute(sql`
  UPDATE "site_settings" SET "phone" = '+374 41 30 40 00' WHERE "phone" = '+374 93 77 22 71';
  UPDATE "site_settings" SET "whatsapp" = '37441304000' WHERE "whatsapp" = '37493772271';
  UPDATE "site_settings" SET "email" = 'info@prorealty.am' WHERE "email" = 'info@avenuerealty.am';
  UPDATE "site_settings" SET "socials_facebook" = 'https://www.facebook.com/profile.php?id=61554657894866'
    WHERE "socials_facebook" IS NULL OR "socials_facebook" IN ('', 'https://www.facebook.com/');
  UPDATE "site_settings" SET "socials_instagram" = 'https://www.instagram.com/pro_real_estate_agency'
    WHERE "socials_instagram" IS NULL OR "socials_instagram" IN ('', 'https://www.instagram.com/avenuerealty.am/');
  UPDATE "site_settings" SET "socials_telegram" = 'https://t.me/+37441304000'
    WHERE "socials_telegram" IS NULL OR "socials_telegram" IN ('', 'https://t.me/');
  UPDATE "site_settings_locales" SET "address" = CASE "_locale"
      WHEN 'hy' THEN 'Երևան, Բաբայան փ. 14' WHEN 'ru' THEN 'Ереван, ул. Бабаяна, 14' ELSE '14 Babayan St, Yerevan' END
    WHERE "address" IN ('Երևան, Հայաստան', 'Yerevan, Armenia', 'Ереван, Армения');
  -- English and Russian rows were never saved (they showed the Armenian address); add them
  INSERT INTO "site_settings_locales" ("address", "hours", "_locale", "_parent_id")
    SELECT v.address, v.hours, v.locale::"_locales", s.id
    FROM "site_settings" s
    CROSS JOIN (VALUES
      ('en', '14 Babayan St, Yerevan', 'Every day, 10:00–19:00'),
      ('ru', 'Ереван, ул. Бабаяна, 14', 'Ежедневно, 10:00–19:00')
    ) AS v(locale, address, hours)
    WHERE NOT EXISTS (SELECT 1 FROM "site_settings_locales" l WHERE l."_parent_id" = s.id AND l."_locale"::text = v.locale);
  UPDATE "agents" SET "email" = replace("email", '@avenue.test', '@prorealty.test') WHERE "email" LIKE '%@avenue.test';`)

  // Page and home texts saved from the old defaults (they mention Avenue or the learning project):
  // emptied, so the site shows the new dictionary texts and the admin offers them as defaults again.
  await db.execute(sql`
  DO $$
  DECLARE c record;
  BEGIN
    FOR c IN
      SELECT table_name, column_name FROM information_schema.columns
      WHERE table_schema = current_schema() AND table_name IN ('home_page_locales', 'pages_locales')
        AND data_type IN ('character varying', 'text', 'jsonb')
    LOOP
      EXECUTE format(
        'UPDATE %I SET %I = NULL WHERE %I::text ~ %L',
        c.table_name, c.column_name, c.column_name, 'Avenue|learning project|ուսումնական|учебный'
      );
    END LOOP;
  END $$;
  DELETE FROM "pages_faq_items" WHERE "_locale" IN (
    SELECT DISTINCT "_locale" FROM "pages_faq_items" WHERE "question" ~ 'Avenue' OR "answer" ~ 'Avenue'
  );`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "phone" SET DEFAULT '+374 93 77 22 71';
  ALTER TABLE "site_settings" ALTER COLUMN "whatsapp" SET DEFAULT '37493772271';
  ALTER TABLE "site_settings" ALTER COLUMN "email" SET DEFAULT 'info@avenuerealty.am';
  ALTER TABLE "site_settings" ALTER COLUMN "socials_facebook" SET DEFAULT 'https://www.facebook.com/';
  ALTER TABLE "site_settings" ALTER COLUMN "socials_instagram" SET DEFAULT 'https://www.instagram.com/avenuerealty.am/';
  ALTER TABLE "site_settings" ALTER COLUMN "socials_telegram" SET DEFAULT 'https://t.me/';
  ALTER TABLE "site_settings" DROP COLUMN "viber";
  ALTER TABLE "site_settings" DROP COLUMN "socials_tiktok";
  ALTER TABLE "site_settings" DROP COLUMN "socials_youtube";
  ALTER TABLE "site_settings" DROP COLUMN "rates_eur";`)
}
