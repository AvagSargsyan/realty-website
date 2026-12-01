import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_properties_tags" ADD VALUE 'hot' BEFORE 'exclusive';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'permanentWater';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'drinkingWater';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'electricity';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'alarm';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'ironDoor';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'euroWindows';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'sunnySide';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'closeToRoad';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'playground';
  ALTER TYPE "public"."enum_properties_amenities" ADD VALUE 'park';
  ALTER TYPE "public"."enum_properties_deal" ADD VALUE 'daily';
  ALTER TYPE "public"."enum_properties_building" ADD VALUE 'other';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'aragatsotn' BEFORE 'kotayk';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'ararat' BEFORE 'kotayk';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'armavir' BEFORE 'kotayk';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'gegharkunik' BEFORE 'kotayk';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'lori';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'shirak';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'syunik';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'tavush';
  ALTER TYPE "public"."enum_districts_region" ADD VALUE 'vayotsDzor';
  ALTER TYPE "public"."enum_home_page_exclusive_source" ADD VALUE 'hot' BEFORE 'exclusive';
  ALTER TYPE "public"."enum_home_page_exclusive_source" ADD VALUE 'daily' BEFORE 'penthouse';
  ALTER TYPE "public"."enum_home_page_row1_source" ADD VALUE 'hot' BEFORE 'exclusive';
  ALTER TYPE "public"."enum_home_page_row1_source" ADD VALUE 'daily' BEFORE 'penthouse';
  ALTER TYPE "public"."enum_home_page_row2_source" ADD VALUE 'hot' BEFORE 'exclusive';
  ALTER TYPE "public"."enum_home_page_row2_source" ADD VALUE 'daily' BEFORE 'penthouse';
  ALTER TABLE "properties" ADD COLUMN "land_area" numeric;
  CREATE INDEX "properties_land_area_idx" ON "properties" USING btree ("land_area");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "properties_tags" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_properties_tags";
  CREATE TYPE "public"."enum_properties_tags" AS ENUM('exclusive', 'new', 'newConstruction', 'penthouse');
  ALTER TABLE "properties_tags" ALTER COLUMN "value" SET DATA TYPE "public"."enum_properties_tags" USING "value"::"public"."enum_properties_tags";
  ALTER TABLE "properties_amenities" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_properties_amenities";
  CREATE TYPE "public"."enum_properties_amenities" AS ENUM('heating', 'gas', 'hotWater', 'aircon', 'furniture', 'appliances', 'balcony', 'elevator', 'parking', 'internet', 'security', 'view', 'garden', 'pool', 'fireplace');
  ALTER TABLE "properties_amenities" ALTER COLUMN "value" SET DATA TYPE "public"."enum_properties_amenities" USING "value"::"public"."enum_properties_amenities";
  ALTER TABLE "properties" ALTER COLUMN "deal" SET DATA TYPE text;
  DROP TYPE "public"."enum_properties_deal";
  CREATE TYPE "public"."enum_properties_deal" AS ENUM('sale', 'rent');
  ALTER TABLE "properties" ALTER COLUMN "deal" SET DATA TYPE "public"."enum_properties_deal" USING "deal"::"public"."enum_properties_deal";
  ALTER TABLE "properties" ALTER COLUMN "building" SET DATA TYPE text;
  DROP TYPE "public"."enum_properties_building";
  CREATE TYPE "public"."enum_properties_building" AS ENUM('stone', 'panel', 'monolith');
  ALTER TABLE "properties" ALTER COLUMN "building" SET DATA TYPE "public"."enum_properties_building" USING "building"::"public"."enum_properties_building";
  ALTER TABLE "districts" ALTER COLUMN "region" SET DATA TYPE text;
  ALTER TABLE "districts" ALTER COLUMN "region" SET DEFAULT 'yerevan'::text;
  DROP TYPE "public"."enum_districts_region";
  CREATE TYPE "public"."enum_districts_region" AS ENUM('yerevan', 'kotayk');
  ALTER TABLE "districts" ALTER COLUMN "region" SET DEFAULT 'yerevan'::"public"."enum_districts_region";
  ALTER TABLE "districts" ALTER COLUMN "region" SET DATA TYPE "public"."enum_districts_region" USING "region"::"public"."enum_districts_region";
  ALTER TABLE "home_page" ALTER COLUMN "exclusive_source" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "exclusive_source" SET DEFAULT 'exclusive'::text;
  DROP TYPE "public"."enum_home_page_exclusive_source";
  CREATE TYPE "public"."enum_home_page_exclusive_source" AS ENUM('exclusive', 'new', 'rent', 'sale', 'penthouse', 'newConstruction', 'manual');
  ALTER TABLE "home_page" ALTER COLUMN "exclusive_source" SET DEFAULT 'exclusive'::"public"."enum_home_page_exclusive_source";
  ALTER TABLE "home_page" ALTER COLUMN "exclusive_source" SET DATA TYPE "public"."enum_home_page_exclusive_source" USING "exclusive_source"::"public"."enum_home_page_exclusive_source";
  ALTER TABLE "home_page" ALTER COLUMN "row1_source" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "row1_source" SET DEFAULT 'new'::text;
  DROP TYPE "public"."enum_home_page_row1_source";
  CREATE TYPE "public"."enum_home_page_row1_source" AS ENUM('exclusive', 'new', 'rent', 'sale', 'penthouse', 'newConstruction', 'manual');
  ALTER TABLE "home_page" ALTER COLUMN "row1_source" SET DEFAULT 'new'::"public"."enum_home_page_row1_source";
  ALTER TABLE "home_page" ALTER COLUMN "row1_source" SET DATA TYPE "public"."enum_home_page_row1_source" USING "row1_source"::"public"."enum_home_page_row1_source";
  ALTER TABLE "home_page" ALTER COLUMN "row2_source" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "row2_source" SET DEFAULT 'rent'::text;
  DROP TYPE "public"."enum_home_page_row2_source";
  CREATE TYPE "public"."enum_home_page_row2_source" AS ENUM('exclusive', 'new', 'rent', 'sale', 'penthouse', 'newConstruction', 'manual');
  ALTER TABLE "home_page" ALTER COLUMN "row2_source" SET DEFAULT 'rent'::"public"."enum_home_page_row2_source";
  ALTER TABLE "home_page" ALTER COLUMN "row2_source" SET DATA TYPE "public"."enum_home_page_row2_source" USING "row2_source"::"public"."enum_home_page_row2_source";
  DROP INDEX "properties_land_area_idx";
  ALTER TABLE "properties" DROP COLUMN "land_area";`)
}
