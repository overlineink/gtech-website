import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`CREATE SCHEMA IF NOT EXISTS "cms";

   CREATE TYPE "cms"."enum_pages_blocks_help_items_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum_pages_blocks_offerings_cards_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum_pages_blocks_icon_grid_items_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum_pages_blocks_icon_grid_style" AS ENUM('cards', 'plain');
  CREATE TYPE "cms"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__pages_v_blocks_help_items_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum__pages_v_blocks_offerings_cards_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum__pages_v_blocks_icon_grid_items_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum__pages_v_blocks_icon_grid_style" AS ENUM('cards', 'plain');
  CREATE TYPE "cms"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_posts_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum__posts_v_version_icon" AS ENUM('wifi', 'gift', 'phone', 'headset', 'help', 'devices', 'wrench', 'file', 'laptop', 'pin', 'tag', 'eye', 'zap', 'card', 'shield', 'chat', 'user', 'clock', 'check');
  CREATE TYPE "cms"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "cms"."enum_plans_segment" AS ENUM('residential', 'business');
  CREATE TYPE "cms"."enum_zones_status" AS ENUM('available', 'expanding', 'soon');
  CREATE TYPE "cms"."enum_users_role" AS ENUM('admin', 'editor', 'news', 'sales');
  CREATE TYPE "cms"."enum_redirects_to_type" AS ENUM('reference', 'custom');
  CREATE TYPE "cms"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "cms"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "cms"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "cms"."enum_header_quick_actions_icon" AS ENUM('wifi', 'chat', 'user', 'help', 'phone');
  CREATE TABLE "cms"."pages_blocks_hero_campaign_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_hero_campaign" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"show_lead_form" boolean DEFAULT true,
  	"button_label" varchar DEFAULT 'Reservar agora',
  	"image_id" integer,
  	"offer_kicker" varchar,
  	"offer_title" varchar,
  	"offer_text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_quick_links_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_quick_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_diagnostic_pay" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Diagnóstico rápido',
  	"title" varchar,
  	"pay_title" varchar,
  	"pay_text" varchar,
  	"pay_label" varchar DEFAULT 'Pagar fatura →',
  	"pay_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Planos de internet',
  	"show_recommender" boolean DEFAULT true,
  	"note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_offer_banner_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"big" varchar,
  	"small" varchar,
  	"kicker" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_offer_banner_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_offer_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"image_id" integer,
  	"note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_help_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "cms"."enum_pages_blocks_help_items_icon" DEFAULT 'wifi',
  	"title" varchar,
  	"text" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_help" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"callback_enabled" boolean DEFAULT true,
  	"callback_title" varchar,
  	"callback_button" varchar,
  	"callback_note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_coverage_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"button_label" varchar DEFAULT 'Verificar a minha rua',
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_coverage_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"zone_id" integer,
  	"cta_label" varchar DEFAULT 'Pedir instalação',
  	"install_note" varchar DEFAULT 'Grátis com fidelização de 6 meses',
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_waitlist" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"button" varchar DEFAULT 'Avisem-me',
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_cta_band_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_cta_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_about_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_facts_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_offerings_cards_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_offerings_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "cms"."enum_pages_blocks_offerings_cards_icon" DEFAULT 'wifi',
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_offerings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_icon_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "cms"."enum_pages_blocks_icon_grid_items_icon" DEFAULT 'wifi',
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_icon_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"style" "cms"."enum_pages_blocks_icon_grid_style" DEFAULT 'cards',
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_trust_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_trust" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_news_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"channel_enabled" boolean DEFAULT true,
  	"channel_title" varchar,
  	"channel_text" varchar,
  	"channel_url" varchar,
  	"channel_button" varchar DEFAULT 'Seguir canal',
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages_blocks_news_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Últimas notícias',
  	"show_featured" boolean DEFAULT true,
  	"limit" numeric DEFAULT 9,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_canonical" varchar,
  	"meta_noindex" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_hero_campaign_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_hero_campaign" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"show_lead_form" boolean DEFAULT true,
  	"button_label" varchar DEFAULT 'Reservar agora',
  	"image_id" integer,
  	"offer_kicker" varchar,
  	"offer_title" varchar,
  	"offer_text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_quick_links_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_quick_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_diagnostic_pay" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar DEFAULT 'Diagnóstico rápido',
  	"title" varchar,
  	"pay_title" varchar,
  	"pay_text" varchar,
  	"pay_label" varchar DEFAULT 'Pagar fatura →',
  	"pay_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Planos de internet',
  	"show_recommender" boolean DEFAULT true,
  	"note" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_offer_banner_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"big" varchar,
  	"small" varchar,
  	"kicker" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_offer_banner_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_offer_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"image_id" integer,
  	"note" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_help_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "cms"."enum__pages_v_blocks_help_items_icon" DEFAULT 'wifi',
  	"title" varchar,
  	"text" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_help" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"callback_enabled" boolean DEFAULT true,
  	"callback_title" varchar,
  	"callback_button" varchar,
  	"callback_note" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_coverage_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"button_label" varchar DEFAULT 'Verificar a minha rua',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_coverage_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"zone_id" integer,
  	"cta_label" varchar DEFAULT 'Pedir instalação',
  	"install_note" varchar DEFAULT 'Grátis com fidelização de 6 meses',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_waitlist" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"button" varchar DEFAULT 'Avisem-me',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_cta_band_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_cta_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_about_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_facts_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_offerings_cards_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_offerings_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "cms"."enum__pages_v_blocks_offerings_cards_icon" DEFAULT 'wifi',
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_offerings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_icon_grid_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "cms"."enum__pages_v_blocks_icon_grid_items_icon" DEFAULT 'wifi',
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_icon_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"subtitle" varchar,
  	"style" "cms"."enum__pages_v_blocks_icon_grid_style" DEFAULT 'cards',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_trust_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_trust" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_news_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"channel_enabled" boolean DEFAULT true,
  	"channel_title" varchar,
  	"channel_text" varchar,
  	"channel_url" varchar,
  	"channel_button" varchar DEFAULT 'Seguir canal',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v_blocks_news_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Últimas notícias',
  	"show_featured" boolean DEFAULT true,
  	"limit" numeric DEFAULT 9,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cms"."_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_canonical" varchar,
  	"version_meta_noindex" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"published_at" timestamp(3) with time zone,
  	"category_id" integer,
  	"featured" boolean,
  	"reading_minutes" numeric,
  	"excerpt" varchar,
  	"cover_id" integer,
  	"icon" "cms"."enum_posts_icon" DEFAULT 'wifi',
  	"content" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_canonical" varchar,
  	"meta_noindex" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "cms"."enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cms"."_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_category_id" integer,
  	"version_featured" boolean,
  	"version_reading_minutes" numeric,
  	"version_excerpt" varchar,
  	"version_cover_id" integer,
  	"version_icon" "cms"."enum__posts_v_version_icon" DEFAULT 'wifi',
  	"version_content" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_canonical" varchar,
  	"version_meta_noindex" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "cms"."enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "cms"."categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."plans_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."plans" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"tagline" varchar,
  	"download_mbps" numeric,
  	"price_kz" numeric,
  	"price_prefix" varchar,
  	"audience" varchar,
  	"bonus" varchar,
  	"cta_label" varchar,
  	"highlighted" boolean,
  	"segment" "cms"."enum_plans_segment" DEFAULT 'residential',
  	"active" boolean DEFAULT true,
  	"sort_order" numeric DEFAULT 0,
  	"upload_mbps" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."zones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"status" "cms"."enum_zones_status" DEFAULT 'soon' NOT NULL,
  	"technology" varchar DEFAULT 'Antena Ubiquiti',
  	"max_speed" varchar,
  	"install_eta" varchar DEFAULT '24–48 h',
  	"forecast" varchar,
  	"free_install" boolean,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "cms"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "cms"."users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "cms"."enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to_type" "cms"."enum_redirects_to_type" DEFAULT 'reference',
  	"to_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."redirects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"posts_id" integer
  );
  
  CREATE TABLE "cms"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "cms"."payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "cms"."enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "cms"."enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "cms"."payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "cms"."enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"posts_id" integer,
  	"categories_id" integer,
  	"plans_id" integer,
  	"zones_id" integer,
  	"media_id" integer,
  	"users_id" integer,
  	"redirects_id" integer
  );
  
  CREATE TABLE "cms"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "cms"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."header_top_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."header_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."header_quick_actions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"icon" "cms"."enum_header_quick_actions_icon" DEFAULT 'wifi'
  );
  
  CREATE TABLE "cms"."header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"secondary_label" varchar DEFAULT 'Área de Cliente' NOT NULL,
  	"secondary_href" varchar NOT NULL,
  	"primary_label" varchar DEFAULT 'Pedir instalação' NOT NULL,
  	"primary_href" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."footer_legal_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"description" varchar,
  	"payment_note" varchar DEFAULT 'Pagamentos: Multicaixa Express',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."campaign" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"title" varchar,
  	"text" varchar,
  	"cta_label" varchar DEFAULT 'Aderir agora →' NOT NULL,
  	"cta_href" varchar NOT NULL,
  	"ends_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"logo_light_id" integer,
  	"favicon_id" integer,
  	"theme_color" varchar DEFAULT '#1F4FD8',
  	"name" varchar DEFAULT 'G Tecnologia' NOT NULL,
  	"legal_name" varchar,
  	"nif" varchar,
  	"inacom_license" varchar,
  	"address" varchar,
  	"hours" varchar,
  	"phone" varchar,
  	"whatsapp" varchar,
  	"email" varchar,
  	"facebook" varchar,
  	"whatsapp_channel" varchar,
  	"support_sla" varchar DEFAULT '2 h',
  	"seo_title" varchar,
  	"seo_title_suffix" varchar DEFAULT ' · G Tecnologia',
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"keywords" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "cms"."pages_blocks_hero_campaign_bullets" ADD CONSTRAINT "pages_blocks_hero_campaign_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_hero_campaign"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_hero_campaign" ADD CONSTRAINT "pages_blocks_hero_campaign_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_hero_campaign" ADD CONSTRAINT "pages_blocks_hero_campaign_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_quick_links_links" ADD CONSTRAINT "pages_blocks_quick_links_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_quick_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_quick_links" ADD CONSTRAINT "pages_blocks_quick_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_diagnostic_pay" ADD CONSTRAINT "pages_blocks_diagnostic_pay_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_plans" ADD CONSTRAINT "pages_blocks_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_offer_banner_cards" ADD CONSTRAINT "pages_blocks_offer_banner_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_offer_banner"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_offer_banner_buttons" ADD CONSTRAINT "pages_blocks_offer_banner_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_offer_banner"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_offer_banner" ADD CONSTRAINT "pages_blocks_offer_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_offer_banner" ADD CONSTRAINT "pages_blocks_offer_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_help_items" ADD CONSTRAINT "pages_blocks_help_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_help"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_help" ADD CONSTRAINT "pages_blocks_help_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_coverage_hero" ADD CONSTRAINT "pages_blocks_coverage_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_coverage_map" ADD CONSTRAINT "pages_blocks_coverage_map_zone_id_zones_id_fk" FOREIGN KEY ("zone_id") REFERENCES "cms"."zones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_coverage_map" ADD CONSTRAINT "pages_blocks_coverage_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_waitlist" ADD CONSTRAINT "pages_blocks_waitlist_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_cta_band_buttons" ADD CONSTRAINT "pages_blocks_cta_band_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_cta_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_cta_band" ADD CONSTRAINT "pages_blocks_cta_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_about_hero" ADD CONSTRAINT "pages_blocks_about_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_about_hero" ADD CONSTRAINT "pages_blocks_about_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_facts_items" ADD CONSTRAINT "pages_blocks_facts_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_facts" ADD CONSTRAINT "pages_blocks_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_offerings_cards_bullets" ADD CONSTRAINT "pages_blocks_offerings_cards_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_offerings_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_offerings_cards" ADD CONSTRAINT "pages_blocks_offerings_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_offerings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_offerings" ADD CONSTRAINT "pages_blocks_offerings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_icon_grid_items" ADD CONSTRAINT "pages_blocks_icon_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_icon_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_icon_grid" ADD CONSTRAINT "pages_blocks_icon_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_trust_items" ADD CONSTRAINT "pages_blocks_trust_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages_blocks_trust"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_trust" ADD CONSTRAINT "pages_blocks_trust_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_news_hero" ADD CONSTRAINT "pages_blocks_news_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages_blocks_news_list" ADD CONSTRAINT "pages_blocks_news_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."pages" ADD CONSTRAINT "pages_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_hero_campaign_bullets" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_hero_campaign"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_hero_campaign" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_hero_campaign" ADD CONSTRAINT "_pages_v_blocks_hero_campaign_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_quick_links_links" ADD CONSTRAINT "_pages_v_blocks_quick_links_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_quick_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_quick_links" ADD CONSTRAINT "_pages_v_blocks_quick_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_diagnostic_pay" ADD CONSTRAINT "_pages_v_blocks_diagnostic_pay_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_plans" ADD CONSTRAINT "_pages_v_blocks_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_offer_banner_cards" ADD CONSTRAINT "_pages_v_blocks_offer_banner_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_offer_banner"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_offer_banner_buttons" ADD CONSTRAINT "_pages_v_blocks_offer_banner_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_offer_banner"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_offer_banner" ADD CONSTRAINT "_pages_v_blocks_offer_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_offer_banner" ADD CONSTRAINT "_pages_v_blocks_offer_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_help_items" ADD CONSTRAINT "_pages_v_blocks_help_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_help"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_help" ADD CONSTRAINT "_pages_v_blocks_help_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_coverage_hero" ADD CONSTRAINT "_pages_v_blocks_coverage_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_coverage_map" ADD CONSTRAINT "_pages_v_blocks_coverage_map_zone_id_zones_id_fk" FOREIGN KEY ("zone_id") REFERENCES "cms"."zones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_coverage_map" ADD CONSTRAINT "_pages_v_blocks_coverage_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_waitlist" ADD CONSTRAINT "_pages_v_blocks_waitlist_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_cta_band_buttons" ADD CONSTRAINT "_pages_v_blocks_cta_band_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_cta_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_cta_band" ADD CONSTRAINT "_pages_v_blocks_cta_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_about_hero" ADD CONSTRAINT "_pages_v_blocks_about_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_about_hero" ADD CONSTRAINT "_pages_v_blocks_about_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_facts_items" ADD CONSTRAINT "_pages_v_blocks_facts_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_facts" ADD CONSTRAINT "_pages_v_blocks_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_offerings_cards_bullets" ADD CONSTRAINT "_pages_v_blocks_offerings_cards_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_offerings_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_offerings_cards" ADD CONSTRAINT "_pages_v_blocks_offerings_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_offerings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_offerings" ADD CONSTRAINT "_pages_v_blocks_offerings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_icon_grid_items" ADD CONSTRAINT "_pages_v_blocks_icon_grid_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_icon_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_icon_grid" ADD CONSTRAINT "_pages_v_blocks_icon_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_trust_items" ADD CONSTRAINT "_pages_v_blocks_trust_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v_blocks_trust"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_trust" ADD CONSTRAINT "_pages_v_blocks_trust_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_news_hero" ADD CONSTRAINT "_pages_v_blocks_news_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v_blocks_news_list" ADD CONSTRAINT "_pages_v_blocks_news_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_pages_v" ADD CONSTRAINT "_pages_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."posts" ADD CONSTRAINT "posts_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "cms"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."posts" ADD CONSTRAINT "posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."posts" ADD CONSTRAINT "posts_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_posts_v" ADD CONSTRAINT "_posts_v_version_category_id_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "cms"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_posts_v" ADD CONSTRAINT "_posts_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_posts_v" ADD CONSTRAINT "_posts_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."plans_features" ADD CONSTRAINT "plans_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."redirects_rels" ADD CONSTRAINT "redirects_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."redirects_rels" ADD CONSTRAINT "redirects_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "cms"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "cms"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "cms"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "cms"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "cms"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_zones_fk" FOREIGN KEY ("zones_id") REFERENCES "cms"."zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "cms"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "cms"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "cms"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."header_top_links" ADD CONSTRAINT "header_top_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."header_nav" ADD CONSTRAINT "header_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."header_quick_actions" ADD CONSTRAINT "header_quick_actions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."footer_legal_links" ADD CONSTRAINT "footer_legal_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_logo_light_id_media_id_fk" FOREIGN KEY ("logo_light_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."site_settings" ADD CONSTRAINT "site_settings_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_campaign_bullets_order_idx" ON "cms"."pages_blocks_hero_campaign_bullets" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_campaign_bullets_parent_id_idx" ON "cms"."pages_blocks_hero_campaign_bullets" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_campaign_order_idx" ON "cms"."pages_blocks_hero_campaign" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_campaign_parent_id_idx" ON "cms"."pages_blocks_hero_campaign" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_campaign_path_idx" ON "cms"."pages_blocks_hero_campaign" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_campaign_image_idx" ON "cms"."pages_blocks_hero_campaign" USING btree ("image_id");
  CREATE INDEX "pages_blocks_quick_links_links_order_idx" ON "cms"."pages_blocks_quick_links_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_quick_links_links_parent_id_idx" ON "cms"."pages_blocks_quick_links_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quick_links_order_idx" ON "cms"."pages_blocks_quick_links" USING btree ("_order");
  CREATE INDEX "pages_blocks_quick_links_parent_id_idx" ON "cms"."pages_blocks_quick_links" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quick_links_path_idx" ON "cms"."pages_blocks_quick_links" USING btree ("_path");
  CREATE INDEX "pages_blocks_diagnostic_pay_order_idx" ON "cms"."pages_blocks_diagnostic_pay" USING btree ("_order");
  CREATE INDEX "pages_blocks_diagnostic_pay_parent_id_idx" ON "cms"."pages_blocks_diagnostic_pay" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_diagnostic_pay_path_idx" ON "cms"."pages_blocks_diagnostic_pay" USING btree ("_path");
  CREATE INDEX "pages_blocks_plans_order_idx" ON "cms"."pages_blocks_plans" USING btree ("_order");
  CREATE INDEX "pages_blocks_plans_parent_id_idx" ON "cms"."pages_blocks_plans" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_plans_path_idx" ON "cms"."pages_blocks_plans" USING btree ("_path");
  CREATE INDEX "pages_blocks_offer_banner_cards_order_idx" ON "cms"."pages_blocks_offer_banner_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_offer_banner_cards_parent_id_idx" ON "cms"."pages_blocks_offer_banner_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offer_banner_buttons_order_idx" ON "cms"."pages_blocks_offer_banner_buttons" USING btree ("_order");
  CREATE INDEX "pages_blocks_offer_banner_buttons_parent_id_idx" ON "cms"."pages_blocks_offer_banner_buttons" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offer_banner_order_idx" ON "cms"."pages_blocks_offer_banner" USING btree ("_order");
  CREATE INDEX "pages_blocks_offer_banner_parent_id_idx" ON "cms"."pages_blocks_offer_banner" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offer_banner_path_idx" ON "cms"."pages_blocks_offer_banner" USING btree ("_path");
  CREATE INDEX "pages_blocks_offer_banner_image_idx" ON "cms"."pages_blocks_offer_banner" USING btree ("image_id");
  CREATE INDEX "pages_blocks_help_items_order_idx" ON "cms"."pages_blocks_help_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_help_items_parent_id_idx" ON "cms"."pages_blocks_help_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_help_order_idx" ON "cms"."pages_blocks_help" USING btree ("_order");
  CREATE INDEX "pages_blocks_help_parent_id_idx" ON "cms"."pages_blocks_help" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_help_path_idx" ON "cms"."pages_blocks_help" USING btree ("_path");
  CREATE INDEX "pages_blocks_coverage_hero_order_idx" ON "cms"."pages_blocks_coverage_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_coverage_hero_parent_id_idx" ON "cms"."pages_blocks_coverage_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_coverage_hero_path_idx" ON "cms"."pages_blocks_coverage_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_coverage_map_order_idx" ON "cms"."pages_blocks_coverage_map" USING btree ("_order");
  CREATE INDEX "pages_blocks_coverage_map_parent_id_idx" ON "cms"."pages_blocks_coverage_map" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_coverage_map_path_idx" ON "cms"."pages_blocks_coverage_map" USING btree ("_path");
  CREATE INDEX "pages_blocks_coverage_map_zone_idx" ON "cms"."pages_blocks_coverage_map" USING btree ("zone_id");
  CREATE INDEX "pages_blocks_waitlist_order_idx" ON "cms"."pages_blocks_waitlist" USING btree ("_order");
  CREATE INDEX "pages_blocks_waitlist_parent_id_idx" ON "cms"."pages_blocks_waitlist" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_waitlist_path_idx" ON "cms"."pages_blocks_waitlist" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_band_buttons_order_idx" ON "cms"."pages_blocks_cta_band_buttons" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_band_buttons_parent_id_idx" ON "cms"."pages_blocks_cta_band_buttons" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_band_order_idx" ON "cms"."pages_blocks_cta_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_band_parent_id_idx" ON "cms"."pages_blocks_cta_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_band_path_idx" ON "cms"."pages_blocks_cta_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_hero_order_idx" ON "cms"."pages_blocks_about_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_hero_parent_id_idx" ON "cms"."pages_blocks_about_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_hero_path_idx" ON "cms"."pages_blocks_about_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_hero_image_idx" ON "cms"."pages_blocks_about_hero" USING btree ("image_id");
  CREATE INDEX "pages_blocks_facts_items_order_idx" ON "cms"."pages_blocks_facts_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_facts_items_parent_id_idx" ON "cms"."pages_blocks_facts_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_facts_order_idx" ON "cms"."pages_blocks_facts" USING btree ("_order");
  CREATE INDEX "pages_blocks_facts_parent_id_idx" ON "cms"."pages_blocks_facts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_facts_path_idx" ON "cms"."pages_blocks_facts" USING btree ("_path");
  CREATE INDEX "pages_blocks_offerings_cards_bullets_order_idx" ON "cms"."pages_blocks_offerings_cards_bullets" USING btree ("_order");
  CREATE INDEX "pages_blocks_offerings_cards_bullets_parent_id_idx" ON "cms"."pages_blocks_offerings_cards_bullets" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offerings_cards_order_idx" ON "cms"."pages_blocks_offerings_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_offerings_cards_parent_id_idx" ON "cms"."pages_blocks_offerings_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offerings_order_idx" ON "cms"."pages_blocks_offerings" USING btree ("_order");
  CREATE INDEX "pages_blocks_offerings_parent_id_idx" ON "cms"."pages_blocks_offerings" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offerings_path_idx" ON "cms"."pages_blocks_offerings" USING btree ("_path");
  CREATE INDEX "pages_blocks_icon_grid_items_order_idx" ON "cms"."pages_blocks_icon_grid_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_icon_grid_items_parent_id_idx" ON "cms"."pages_blocks_icon_grid_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_icon_grid_order_idx" ON "cms"."pages_blocks_icon_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_icon_grid_parent_id_idx" ON "cms"."pages_blocks_icon_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_icon_grid_path_idx" ON "cms"."pages_blocks_icon_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_trust_items_order_idx" ON "cms"."pages_blocks_trust_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_trust_items_parent_id_idx" ON "cms"."pages_blocks_trust_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_trust_order_idx" ON "cms"."pages_blocks_trust" USING btree ("_order");
  CREATE INDEX "pages_blocks_trust_parent_id_idx" ON "cms"."pages_blocks_trust" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_trust_path_idx" ON "cms"."pages_blocks_trust" USING btree ("_path");
  CREATE INDEX "pages_blocks_news_hero_order_idx" ON "cms"."pages_blocks_news_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_news_hero_parent_id_idx" ON "cms"."pages_blocks_news_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_news_hero_path_idx" ON "cms"."pages_blocks_news_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_news_list_order_idx" ON "cms"."pages_blocks_news_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_news_list_parent_id_idx" ON "cms"."pages_blocks_news_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_news_list_path_idx" ON "cms"."pages_blocks_news_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "cms"."pages" USING btree ("slug");
  CREATE INDEX "pages_meta_meta_image_idx" ON "cms"."pages" USING btree ("meta_image_id");
  CREATE INDEX "pages_updated_at_idx" ON "cms"."pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "cms"."pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "cms"."pages" USING btree ("_status");
  CREATE INDEX "_pages_v_blocks_hero_campaign_bullets_order_idx" ON "cms"."_pages_v_blocks_hero_campaign_bullets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_campaign_bullets_parent_id_idx" ON "cms"."_pages_v_blocks_hero_campaign_bullets" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_campaign_order_idx" ON "cms"."_pages_v_blocks_hero_campaign" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_campaign_parent_id_idx" ON "cms"."_pages_v_blocks_hero_campaign" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_campaign_path_idx" ON "cms"."_pages_v_blocks_hero_campaign" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_campaign_image_idx" ON "cms"."_pages_v_blocks_hero_campaign" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_quick_links_links_order_idx" ON "cms"."_pages_v_blocks_quick_links_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quick_links_links_parent_id_idx" ON "cms"."_pages_v_blocks_quick_links_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quick_links_order_idx" ON "cms"."_pages_v_blocks_quick_links" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quick_links_parent_id_idx" ON "cms"."_pages_v_blocks_quick_links" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quick_links_path_idx" ON "cms"."_pages_v_blocks_quick_links" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_diagnostic_pay_order_idx" ON "cms"."_pages_v_blocks_diagnostic_pay" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_diagnostic_pay_parent_id_idx" ON "cms"."_pages_v_blocks_diagnostic_pay" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_diagnostic_pay_path_idx" ON "cms"."_pages_v_blocks_diagnostic_pay" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_plans_order_idx" ON "cms"."_pages_v_blocks_plans" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_plans_parent_id_idx" ON "cms"."_pages_v_blocks_plans" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_plans_path_idx" ON "cms"."_pages_v_blocks_plans" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_offer_banner_cards_order_idx" ON "cms"."_pages_v_blocks_offer_banner_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_offer_banner_cards_parent_id_idx" ON "cms"."_pages_v_blocks_offer_banner_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offer_banner_buttons_order_idx" ON "cms"."_pages_v_blocks_offer_banner_buttons" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_offer_banner_buttons_parent_id_idx" ON "cms"."_pages_v_blocks_offer_banner_buttons" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offer_banner_order_idx" ON "cms"."_pages_v_blocks_offer_banner" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_offer_banner_parent_id_idx" ON "cms"."_pages_v_blocks_offer_banner" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offer_banner_path_idx" ON "cms"."_pages_v_blocks_offer_banner" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_offer_banner_image_idx" ON "cms"."_pages_v_blocks_offer_banner" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_help_items_order_idx" ON "cms"."_pages_v_blocks_help_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_help_items_parent_id_idx" ON "cms"."_pages_v_blocks_help_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_help_order_idx" ON "cms"."_pages_v_blocks_help" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_help_parent_id_idx" ON "cms"."_pages_v_blocks_help" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_help_path_idx" ON "cms"."_pages_v_blocks_help" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_coverage_hero_order_idx" ON "cms"."_pages_v_blocks_coverage_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_coverage_hero_parent_id_idx" ON "cms"."_pages_v_blocks_coverage_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_coverage_hero_path_idx" ON "cms"."_pages_v_blocks_coverage_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_coverage_map_order_idx" ON "cms"."_pages_v_blocks_coverage_map" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_coverage_map_parent_id_idx" ON "cms"."_pages_v_blocks_coverage_map" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_coverage_map_path_idx" ON "cms"."_pages_v_blocks_coverage_map" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_coverage_map_zone_idx" ON "cms"."_pages_v_blocks_coverage_map" USING btree ("zone_id");
  CREATE INDEX "_pages_v_blocks_waitlist_order_idx" ON "cms"."_pages_v_blocks_waitlist" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_waitlist_parent_id_idx" ON "cms"."_pages_v_blocks_waitlist" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_waitlist_path_idx" ON "cms"."_pages_v_blocks_waitlist" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_cta_band_buttons_order_idx" ON "cms"."_pages_v_blocks_cta_band_buttons" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_band_buttons_parent_id_idx" ON "cms"."_pages_v_blocks_cta_band_buttons" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_order_idx" ON "cms"."_pages_v_blocks_cta_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_band_parent_id_idx" ON "cms"."_pages_v_blocks_cta_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_band_path_idx" ON "cms"."_pages_v_blocks_cta_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_hero_order_idx" ON "cms"."_pages_v_blocks_about_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_hero_parent_id_idx" ON "cms"."_pages_v_blocks_about_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_hero_path_idx" ON "cms"."_pages_v_blocks_about_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_hero_image_idx" ON "cms"."_pages_v_blocks_about_hero" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_facts_items_order_idx" ON "cms"."_pages_v_blocks_facts_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_facts_items_parent_id_idx" ON "cms"."_pages_v_blocks_facts_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_facts_order_idx" ON "cms"."_pages_v_blocks_facts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_facts_parent_id_idx" ON "cms"."_pages_v_blocks_facts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_facts_path_idx" ON "cms"."_pages_v_blocks_facts" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_offerings_cards_bullets_order_idx" ON "cms"."_pages_v_blocks_offerings_cards_bullets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_offerings_cards_bullets_parent_id_idx" ON "cms"."_pages_v_blocks_offerings_cards_bullets" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offerings_cards_order_idx" ON "cms"."_pages_v_blocks_offerings_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_offerings_cards_parent_id_idx" ON "cms"."_pages_v_blocks_offerings_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offerings_order_idx" ON "cms"."_pages_v_blocks_offerings" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_offerings_parent_id_idx" ON "cms"."_pages_v_blocks_offerings" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offerings_path_idx" ON "cms"."_pages_v_blocks_offerings" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_icon_grid_items_order_idx" ON "cms"."_pages_v_blocks_icon_grid_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_icon_grid_items_parent_id_idx" ON "cms"."_pages_v_blocks_icon_grid_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_icon_grid_order_idx" ON "cms"."_pages_v_blocks_icon_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_icon_grid_parent_id_idx" ON "cms"."_pages_v_blocks_icon_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_icon_grid_path_idx" ON "cms"."_pages_v_blocks_icon_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_trust_items_order_idx" ON "cms"."_pages_v_blocks_trust_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_trust_items_parent_id_idx" ON "cms"."_pages_v_blocks_trust_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_trust_order_idx" ON "cms"."_pages_v_blocks_trust" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_trust_parent_id_idx" ON "cms"."_pages_v_blocks_trust" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_trust_path_idx" ON "cms"."_pages_v_blocks_trust" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_news_hero_order_idx" ON "cms"."_pages_v_blocks_news_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_news_hero_parent_id_idx" ON "cms"."_pages_v_blocks_news_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_news_hero_path_idx" ON "cms"."_pages_v_blocks_news_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_news_list_order_idx" ON "cms"."_pages_v_blocks_news_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_news_list_parent_id_idx" ON "cms"."_pages_v_blocks_news_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_news_list_path_idx" ON "cms"."_pages_v_blocks_news_list" USING btree ("_path");
  CREATE INDEX "_pages_v_parent_idx" ON "cms"."_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "cms"."_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_meta_version_meta_image_idx" ON "cms"."_pages_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "cms"."_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "cms"."_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "cms"."_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "cms"."_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "cms"."_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "cms"."_pages_v" USING btree ("latest");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "cms"."posts" USING btree ("slug");
  CREATE INDEX "posts_category_idx" ON "cms"."posts" USING btree ("category_id");
  CREATE INDEX "posts_cover_idx" ON "cms"."posts" USING btree ("cover_id");
  CREATE INDEX "posts_meta_meta_image_idx" ON "cms"."posts" USING btree ("meta_image_id");
  CREATE INDEX "posts_updated_at_idx" ON "cms"."posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "cms"."posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "cms"."posts" USING btree ("_status");
  CREATE INDEX "_posts_v_parent_idx" ON "cms"."_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "cms"."_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_category_idx" ON "cms"."_posts_v" USING btree ("version_category_id");
  CREATE INDEX "_posts_v_version_version_cover_idx" ON "cms"."_posts_v" USING btree ("version_cover_id");
  CREATE INDEX "_posts_v_version_meta_version_meta_image_idx" ON "cms"."_posts_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "cms"."_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "cms"."_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "cms"."_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "cms"."_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "cms"."_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "cms"."_posts_v" USING btree ("latest");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "cms"."categories" USING btree ("slug");
  CREATE INDEX "categories_updated_at_idx" ON "cms"."categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "cms"."categories" USING btree ("created_at");
  CREATE INDEX "plans_features_order_idx" ON "cms"."plans_features" USING btree ("_order");
  CREATE INDEX "plans_features_parent_id_idx" ON "cms"."plans_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "plans_slug_idx" ON "cms"."plans" USING btree ("slug");
  CREATE INDEX "plans_updated_at_idx" ON "cms"."plans" USING btree ("updated_at");
  CREATE INDEX "plans_created_at_idx" ON "cms"."plans" USING btree ("created_at");
  CREATE UNIQUE INDEX "zones_slug_idx" ON "cms"."zones" USING btree ("slug");
  CREATE INDEX "zones_updated_at_idx" ON "cms"."zones" USING btree ("updated_at");
  CREATE INDEX "zones_created_at_idx" ON "cms"."zones" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "cms"."media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "cms"."media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "cms"."media" USING btree ("filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "cms"."media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "cms"."media" USING btree ("sizes_large_filename");
  CREATE INDEX "users_sessions_order_idx" ON "cms"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "cms"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "cms"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "cms"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "cms"."users" USING btree ("email");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "cms"."redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "cms"."redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "cms"."redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "cms"."redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "cms"."redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "cms"."redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_pages_id_idx" ON "cms"."redirects_rels" USING btree ("pages_id");
  CREATE INDEX "redirects_rels_posts_id_idx" ON "cms"."redirects_rels" USING btree ("posts_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "cms"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "cms"."payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "cms"."payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "cms"."payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "cms"."payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "cms"."payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "cms"."payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "cms"."payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "cms"."payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "cms"."payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "cms"."payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "cms"."payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "cms"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "cms"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "cms"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "cms"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "cms"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "cms"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_plans_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("plans_id");
  CREATE INDEX "payload_locked_documents_rels_zones_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("zones_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "cms"."payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_preferences_key_idx" ON "cms"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "cms"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "cms"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "cms"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "cms"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "cms"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "cms"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "cms"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "cms"."payload_migrations" USING btree ("created_at");
  CREATE INDEX "header_top_links_order_idx" ON "cms"."header_top_links" USING btree ("_order");
  CREATE INDEX "header_top_links_parent_id_idx" ON "cms"."header_top_links" USING btree ("_parent_id");
  CREATE INDEX "header_nav_order_idx" ON "cms"."header_nav" USING btree ("_order");
  CREATE INDEX "header_nav_parent_id_idx" ON "cms"."header_nav" USING btree ("_parent_id");
  CREATE INDEX "header_quick_actions_order_idx" ON "cms"."header_quick_actions" USING btree ("_order");
  CREATE INDEX "header_quick_actions_parent_id_idx" ON "cms"."header_quick_actions" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "cms"."footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "cms"."footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "cms"."footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "cms"."footer_columns" USING btree ("_parent_id");
  CREATE INDEX "footer_legal_links_order_idx" ON "cms"."footer_legal_links" USING btree ("_order");
  CREATE INDEX "footer_legal_links_parent_id_idx" ON "cms"."footer_legal_links" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "cms"."site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_logo_light_idx" ON "cms"."site_settings" USING btree ("logo_light_id");
  CREATE INDEX "site_settings_favicon_idx" ON "cms"."site_settings" USING btree ("favicon_id");
  CREATE INDEX "site_settings_seo_image_idx" ON "cms"."site_settings" USING btree ("seo_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cms"."pages_blocks_hero_campaign_bullets" CASCADE;
  DROP TABLE "cms"."pages_blocks_hero_campaign" CASCADE;
  DROP TABLE "cms"."pages_blocks_quick_links_links" CASCADE;
  DROP TABLE "cms"."pages_blocks_quick_links" CASCADE;
  DROP TABLE "cms"."pages_blocks_diagnostic_pay" CASCADE;
  DROP TABLE "cms"."pages_blocks_plans" CASCADE;
  DROP TABLE "cms"."pages_blocks_offer_banner_cards" CASCADE;
  DROP TABLE "cms"."pages_blocks_offer_banner_buttons" CASCADE;
  DROP TABLE "cms"."pages_blocks_offer_banner" CASCADE;
  DROP TABLE "cms"."pages_blocks_help_items" CASCADE;
  DROP TABLE "cms"."pages_blocks_help" CASCADE;
  DROP TABLE "cms"."pages_blocks_coverage_hero" CASCADE;
  DROP TABLE "cms"."pages_blocks_coverage_map" CASCADE;
  DROP TABLE "cms"."pages_blocks_waitlist" CASCADE;
  DROP TABLE "cms"."pages_blocks_cta_band_buttons" CASCADE;
  DROP TABLE "cms"."pages_blocks_cta_band" CASCADE;
  DROP TABLE "cms"."pages_blocks_about_hero" CASCADE;
  DROP TABLE "cms"."pages_blocks_facts_items" CASCADE;
  DROP TABLE "cms"."pages_blocks_facts" CASCADE;
  DROP TABLE "cms"."pages_blocks_offerings_cards_bullets" CASCADE;
  DROP TABLE "cms"."pages_blocks_offerings_cards" CASCADE;
  DROP TABLE "cms"."pages_blocks_offerings" CASCADE;
  DROP TABLE "cms"."pages_blocks_icon_grid_items" CASCADE;
  DROP TABLE "cms"."pages_blocks_icon_grid" CASCADE;
  DROP TABLE "cms"."pages_blocks_trust_items" CASCADE;
  DROP TABLE "cms"."pages_blocks_trust" CASCADE;
  DROP TABLE "cms"."pages_blocks_news_hero" CASCADE;
  DROP TABLE "cms"."pages_blocks_news_list" CASCADE;
  DROP TABLE "cms"."pages" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_hero_campaign_bullets" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_hero_campaign" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_quick_links_links" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_quick_links" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_diagnostic_pay" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_plans" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_offer_banner_cards" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_offer_banner_buttons" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_offer_banner" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_help_items" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_help" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_coverage_hero" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_coverage_map" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_waitlist" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_cta_band_buttons" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_cta_band" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_about_hero" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_facts_items" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_facts" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_offerings_cards_bullets" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_offerings_cards" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_offerings" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_icon_grid_items" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_icon_grid" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_trust_items" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_trust" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_news_hero" CASCADE;
  DROP TABLE "cms"."_pages_v_blocks_news_list" CASCADE;
  DROP TABLE "cms"."_pages_v" CASCADE;
  DROP TABLE "cms"."posts" CASCADE;
  DROP TABLE "cms"."_posts_v" CASCADE;
  DROP TABLE "cms"."categories" CASCADE;
  DROP TABLE "cms"."plans_features" CASCADE;
  DROP TABLE "cms"."plans" CASCADE;
  DROP TABLE "cms"."zones" CASCADE;
  DROP TABLE "cms"."media" CASCADE;
  DROP TABLE "cms"."users_sessions" CASCADE;
  DROP TABLE "cms"."users" CASCADE;
  DROP TABLE "cms"."redirects" CASCADE;
  DROP TABLE "cms"."redirects_rels" CASCADE;
  DROP TABLE "cms"."payload_kv" CASCADE;
  DROP TABLE "cms"."payload_jobs_log" CASCADE;
  DROP TABLE "cms"."payload_jobs" CASCADE;
  DROP TABLE "cms"."payload_locked_documents" CASCADE;
  DROP TABLE "cms"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "cms"."payload_preferences" CASCADE;
  DROP TABLE "cms"."payload_preferences_rels" CASCADE;
  DROP TABLE "cms"."payload_migrations" CASCADE;
  DROP TABLE "cms"."header_top_links" CASCADE;
  DROP TABLE "cms"."header_nav" CASCADE;
  DROP TABLE "cms"."header_quick_actions" CASCADE;
  DROP TABLE "cms"."header" CASCADE;
  DROP TABLE "cms"."footer_columns_links" CASCADE;
  DROP TABLE "cms"."footer_columns" CASCADE;
  DROP TABLE "cms"."footer_legal_links" CASCADE;
  DROP TABLE "cms"."footer" CASCADE;
  DROP TABLE "cms"."campaign" CASCADE;
  DROP TABLE "cms"."site_settings" CASCADE;
  DROP TYPE "cms"."enum_pages_blocks_help_items_icon";
  DROP TYPE "cms"."enum_pages_blocks_offerings_cards_icon";
  DROP TYPE "cms"."enum_pages_blocks_icon_grid_items_icon";
  DROP TYPE "cms"."enum_pages_blocks_icon_grid_style";
  DROP TYPE "cms"."enum_pages_status";
  DROP TYPE "cms"."enum__pages_v_blocks_help_items_icon";
  DROP TYPE "cms"."enum__pages_v_blocks_offerings_cards_icon";
  DROP TYPE "cms"."enum__pages_v_blocks_icon_grid_items_icon";
  DROP TYPE "cms"."enum__pages_v_blocks_icon_grid_style";
  DROP TYPE "cms"."enum__pages_v_version_status";
  DROP TYPE "cms"."enum_posts_icon";
  DROP TYPE "cms"."enum_posts_status";
  DROP TYPE "cms"."enum__posts_v_version_icon";
  DROP TYPE "cms"."enum__posts_v_version_status";
  DROP TYPE "cms"."enum_plans_segment";
  DROP TYPE "cms"."enum_zones_status";
  DROP TYPE "cms"."enum_users_role";
  DROP TYPE "cms"."enum_redirects_to_type";
  DROP TYPE "cms"."enum_payload_jobs_log_task_slug";
  DROP TYPE "cms"."enum_payload_jobs_log_state";
  DROP TYPE "cms"."enum_payload_jobs_task_slug";
  DROP TYPE "cms"."enum_header_quick_actions_icon";`)
}
