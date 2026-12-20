import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_section" AS ENUM('branding', 'digital-marketing', 'media-production', 'website-development');
  CREATE TYPE "public"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_version_section" AS ENUM('branding', 'digital-marketing', 'media-production', 'website-development');
  CREATE TYPE "public"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_posts_placement" AS ENUM('main', 'featured', 'latest');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_placement" AS ENUM('main', 'featured', 'latest');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_culture_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__culture_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_enquiries_status" AS ENUM('new', 'contacted', 'closed');
  CREATE TYPE "public"."enum_settings_menu_icon" AS ENUM('work', 'people', 'services', 'blogs', 'talk');
  CREATE TYPE "public"."enum_settings_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__settings_v_version_menu_icon" AS ENUM('work', 'people', 'services', 'blogs', 'talk');
  CREATE TYPE "public"."enum__settings_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_home_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_our_work_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__our_work_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_services_services_colours" AS ENUM('ink-lime', 'crimson-sun', 'sun-crimson', 'lime-forest', 'forest-lime', 'crimson-lime');
  CREATE TYPE "public"."enum_services_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__services_v_version_services_colours" AS ENUM('ink-lime', 'crimson-sun', 'sun-crimson', 'lime-forest', 'forest-lime', 'crimson-lime');
  CREATE TYPE "public"."enum__services_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_studios_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__studios_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_who_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__who_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_lets_talk_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__lets_talk_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_blog_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__blog_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_seo_landing_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__seo_landing_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar,
  	"section" "enum_projects_section",
  	"slug" varchar,
  	"filter_id" integer,
  	"category" varchar,
  	"industry" varchar,
  	"year" varchar,
  	"link" varchar,
  	"overview" jsonb,
  	"goals" jsonb,
  	"challenges" jsonb,
  	"hero_image_id" integer,
  	"mobile_image_id" integer,
  	"logo_id" integer,
  	"design_system_id" integer,
  	"typography_id" integer,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_projects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_title" varchar,
  	"version_section" "enum__projects_v_version_section",
  	"version_slug" varchar,
  	"version_filter_id" integer,
  	"version_category" varchar,
  	"version_industry" varchar,
  	"version_year" varchar,
  	"version_link" varchar,
  	"version_overview" jsonb,
  	"version_goals" jsonb,
  	"version_challenges" jsonb,
  	"version_hero_image_id" integer,
  	"version_mobile_image_id" integer,
  	"version_logo_id" integer,
  	"version_design_system_id" integer,
  	"version_typography_id" integer,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_projects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar,
  	"slug" varchar,
  	"placement" "enum_posts_placement" DEFAULT 'latest',
  	"date" timestamp(3) with time zone,
  	"author" varchar DEFAULT 'Vivid''s Desk',
  	"image_id" integer,
  	"description" varchar,
  	"content" jsonb,
  	"content2" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_placement" "enum__posts_v_version_placement" DEFAULT 'latest',
  	"version_date" timestamp(3) with time zone,
  	"version_author" varchar DEFAULT 'Vivid''s Desk',
  	"version_image_id" integer,
  	"version_description" varchar,
  	"version_content" jsonb,
  	"version_content2" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "culture" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"name" varchar,
  	"slug" varchar,
  	"content" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_culture_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "culture_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_culture_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_content" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__culture_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_culture_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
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
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar
  );
  
  CREATE TABLE "enquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_enquiries_status" DEFAULT 'new',
  	"name" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"city" varchar,
  	"company" varchar,
  	"budget" varchar,
  	"services" varchar,
  	"source" varchar,
  	"about" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "subscribers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "page_seo" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"path" varchar NOT NULL,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "filters" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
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
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer,
  	"posts_id" integer,
  	"culture_id" integer,
  	"media_id" integer,
  	"enquiries_id" integer,
  	"subscribers_id" integer,
  	"page_seo_id" integer,
  	"filters_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "settings_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"link" varchar,
  	"icon" "enum_settings_menu_icon",
  	"bar_only" boolean DEFAULT false
  );
  
  CREATE TABLE "settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"email" varchar,
  	"phone" varchar,
  	"whatsapp" varchar,
  	"address" varchar,
  	"maps_url" varchar,
  	"map_embed" varchar,
  	"instagram" varchar,
  	"facebook" varchar,
  	"linkedin" varchar,
  	"follow_label" varchar,
  	"footer_line1" varchar,
  	"footer_line2" varchar,
  	"cta_label" varchar,
  	"cta_link" varchar,
  	"newsletter_text" varchar,
  	"newsletter_button" varchar,
  	"newsletter_thanks" varchar,
  	"blogs_label" varchar,
  	"copyright" varchar,
  	"culture_title" varchar,
  	"not_found_title" varchar,
  	"not_found_text" varchar,
  	"not_found_button" varchar,
  	"_status" "enum_settings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_settings_v_version_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"link" varchar,
  	"icon" "enum__settings_v_version_menu_icon",
  	"bar_only" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_logo_id" integer,
  	"version_email" varchar,
  	"version_phone" varchar,
  	"version_whatsapp" varchar,
  	"version_address" varchar,
  	"version_maps_url" varchar,
  	"version_map_embed" varchar,
  	"version_instagram" varchar,
  	"version_facebook" varchar,
  	"version_linkedin" varchar,
  	"version_follow_label" varchar,
  	"version_footer_line1" varchar,
  	"version_footer_line2" varchar,
  	"version_cta_label" varchar,
  	"version_cta_link" varchar,
  	"version_newsletter_text" varchar,
  	"version_newsletter_button" varchar,
  	"version_newsletter_thanks" varchar,
  	"version_blogs_label" varchar,
  	"version_copyright" varchar,
  	"version_culture_title" varchar,
  	"version_not_found_title" varchar,
  	"version_not_found_text" varchar,
  	"version_not_found_button" varchar,
  	"version__status" "enum__settings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"top_words" varchar,
  	"bottom_words" varchar,
  	"headline_id" integer,
  	"video_id" integer,
  	"video_phone_id" integer,
  	"_status" "enum_home_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_home_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_top_words" varchar,
  	"version_bottom_words" varchar,
  	"version_headline_id" integer,
  	"version_video_id" integer,
  	"version_video_phone_id" integer,
  	"version__status" "enum__home_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "our_work_branding_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric
  );
  
  CREATE TABLE "our_work_digital_marketing_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric
  );
  
  CREATE TABLE "our_work_media_production_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric
  );
  
  CREATE TABLE "our_work_website_development_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric
  );
  
  CREATE TABLE "our_work" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"counter" numeric,
  	"counter_text" varchar,
  	"intro" varchar,
  	"completed_text" varchar,
  	"branding_card_title" varchar,
  	"branding_title" varchar,
  	"branding_count" varchar,
  	"branding_cover_id" integer,
  	"digital_marketing_card_title" varchar,
  	"digital_marketing_title" varchar,
  	"digital_marketing_count" varchar,
  	"digital_marketing_cover_id" integer,
  	"media_production_card_title" varchar,
  	"media_production_title" varchar,
  	"media_production_count" varchar,
  	"media_production_cover_id" integer,
  	"website_development_card_title" varchar,
  	"website_development_title" varchar,
  	"website_development_count" varchar,
  	"website_development_cover_id" integer,
  	"labels_category" varchar,
  	"labels_industry" varchar,
  	"labels_year" varchar,
  	"labels_overview" varchar,
  	"labels_goals" varchar,
  	"labels_challenges" varchar,
  	"labels_collateral" varchar,
  	"labels_results" varchar,
  	"labels_reels" varchar,
  	"labels_images" varchar,
  	"labels_view_website" varchar,
  	"labels_view_instagram" varchar,
  	"_status" "enum_our_work_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_our_work_v_version_branding_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_our_work_v_version_digital_marketing_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_our_work_v_version_media_production_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_our_work_v_version_website_development_tabs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"filter_id" integer,
  	"tablet_position" numeric,
  	"phone_position" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_our_work_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_counter" numeric,
  	"version_counter_text" varchar,
  	"version_intro" varchar,
  	"version_completed_text" varchar,
  	"version_branding_card_title" varchar,
  	"version_branding_title" varchar,
  	"version_branding_count" varchar,
  	"version_branding_cover_id" integer,
  	"version_digital_marketing_card_title" varchar,
  	"version_digital_marketing_title" varchar,
  	"version_digital_marketing_count" varchar,
  	"version_digital_marketing_cover_id" integer,
  	"version_media_production_card_title" varchar,
  	"version_media_production_title" varchar,
  	"version_media_production_count" varchar,
  	"version_media_production_cover_id" integer,
  	"version_website_development_card_title" varchar,
  	"version_website_development_title" varchar,
  	"version_website_development_count" varchar,
  	"version_website_development_cover_id" integer,
  	"version_labels_category" varchar,
  	"version_labels_industry" varchar,
  	"version_labels_year" varchar,
  	"version_labels_overview" varchar,
  	"version_labels_goals" varchar,
  	"version_labels_challenges" varchar,
  	"version_labels_collateral" varchar,
  	"version_labels_results" varchar,
  	"version_labels_reels" varchar,
  	"version_labels_images" varchar,
  	"version_labels_view_website" varchar,
  	"version_labels_view_instagram" varchar,
  	"version__status" "enum__our_work_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "services_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"colours" "enum_services_services_colours",
  	"video_id" integer,
  	"points" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "services" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"intro" varchar,
  	"image_id" integer,
  	"image_phone_id" integer,
  	"list_title" varchar,
  	"_status" "enum_services_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_services_v_version_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"colours" "enum__services_v_version_services_colours",
  	"video_id" integer,
  	"points" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_intro" varchar,
  	"version_image_id" integer,
  	"version_image_phone_id" integer,
  	"version_list_title" varchar,
  	"version__status" "enum__services_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "studios_showcase_phases" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer,
  	"list1" varchar,
  	"list2" varchar
  );
  
  CREATE TABLE "studios_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "studios_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer
  );
  
  CREATE TABLE "studios_work" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer,
  	"link" varchar
  );
  
  CREATE TABLE "studios" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"video_id" integer,
  	"vimeo_id" varchar,
  	"about_line1" varchar,
  	"about_line2" varchar,
  	"about_text" varchar,
  	"about_image_id" integer,
  	"showcase_title" varchar,
  	"showcase_text" varchar,
  	"showcase_background_id" integer,
  	"showcase_results_title" varchar,
  	"showcase_results_image_id" integer,
  	"types_title" varchar,
  	"types_text" varchar,
  	"lead_heading" varchar,
  	"lead_name" varchar,
  	"lead_role" varchar,
  	"lead_text" varchar,
  	"lead_photo_id" integer,
  	"team_title" varchar,
  	"bts_title" varchar,
  	"bts_media_id" integer,
  	"work_title" varchar,
  	"work_button" varchar,
  	"work_link" varchar,
  	"_status" "enum_studios_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_studios_v_version_showcase_phases" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer,
  	"list1" varchar,
  	"list2" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_studios_v_version_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_studios_v_version_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_studios_v_version_work" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer,
  	"link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_studios_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_video_id" integer,
  	"version_vimeo_id" varchar,
  	"version_about_line1" varchar,
  	"version_about_line2" varchar,
  	"version_about_text" varchar,
  	"version_about_image_id" integer,
  	"version_showcase_title" varchar,
  	"version_showcase_text" varchar,
  	"version_showcase_background_id" integer,
  	"version_showcase_results_title" varchar,
  	"version_showcase_results_image_id" integer,
  	"version_types_title" varchar,
  	"version_types_text" varchar,
  	"version_lead_heading" varchar,
  	"version_lead_name" varchar,
  	"version_lead_role" varchar,
  	"version_lead_text" varchar,
  	"version_lead_photo_id" integer,
  	"version_team_title" varchar,
  	"version_bts_title" varchar,
  	"version_bts_media_id" integer,
  	"version_work_title" varchar,
  	"version_work_button" varchar,
  	"version_work_link" varchar,
  	"version__status" "enum__studios_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "who_photo_sets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"speed" numeric
  );
  
  CREATE TABLE "who_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"media_id" integer,
  	"wide" boolean DEFAULT false
  );
  
  CREATE TABLE "who_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"icon_id" integer
  );
  
  CREATE TABLE "who_clients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer,
  	"bg" varchar DEFAULT '#080808',
  	"w" numeric DEFAULT 90,
  	"h" numeric DEFAULT 60,
  	"contain" boolean DEFAULT true
  );
  
  CREATE TABLE "who" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"story_title" varchar,
  	"story_image_id" integer,
  	"story_image_phone_id" integer,
  	"story_text1" varchar,
  	"story_text2" varchar,
  	"creators_title" varchar,
  	"creators_photo_id" integer,
  	"creator_left_name" varchar,
  	"creator_left_role" varchar,
  	"creator_left_photo_phone_id" integer,
  	"creator_right_name" varchar,
  	"creator_right_role" varchar,
  	"creator_right_photo_phone_id" integer,
  	"team_title" varchar,
  	"industries_title" varchar,
  	"industries_text" varchar,
  	"clients_title" varchar,
  	"clients_image_id" integer,
  	"_status" "enum_who_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "who_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_who_v_version_photo_sets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"speed" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_who_v_version_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"media_id" integer,
  	"wide" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_who_v_version_industries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"icon_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_who_v_version_clients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer,
  	"bg" varchar DEFAULT '#080808',
  	"w" numeric DEFAULT 90,
  	"h" numeric DEFAULT 60,
  	"contain" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_who_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_story_title" varchar,
  	"version_story_image_id" integer,
  	"version_story_image_phone_id" integer,
  	"version_story_text1" varchar,
  	"version_story_text2" varchar,
  	"version_creators_title" varchar,
  	"version_creators_photo_id" integer,
  	"version_creator_left_name" varchar,
  	"version_creator_left_role" varchar,
  	"version_creator_left_photo_phone_id" integer,
  	"version_creator_right_name" varchar,
  	"version_creator_right_role" varchar,
  	"version_creator_right_photo_phone_id" integer,
  	"version_team_title" varchar,
  	"version_industries_title" varchar,
  	"version_industries_text" varchar,
  	"version_clients_title" varchar,
  	"version_clients_image_id" integer,
  	"version__status" "enum__who_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_who_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "lets_talk" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"intro" varchar,
  	"form_title" varchar,
  	"form_name_label" varchar,
  	"form_name_placeholder" varchar,
  	"form_email_label" varchar,
  	"form_email_placeholder" varchar,
  	"form_city_label" varchar,
  	"form_city_placeholder" varchar,
  	"form_phone_label" varchar,
  	"form_phone_placeholder" varchar,
  	"form_company_label" varchar,
  	"form_company_placeholder" varchar,
  	"form_budget_label" varchar,
  	"form_budget_placeholder" varchar,
  	"form_services_label" varchar,
  	"form_services_placeholder" varchar,
  	"form_source_label" varchar,
  	"form_source_placeholder" varchar,
  	"form_about_label" varchar,
  	"form_about_placeholder" varchar,
  	"form_budgets" varchar,
  	"form_sources" varchar,
  	"form_button" varchar,
  	"form_thanks" varchar,
  	"_status" "enum_lets_talk_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_lets_talk_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_intro" varchar,
  	"version_form_title" varchar,
  	"version_form_name_label" varchar,
  	"version_form_name_placeholder" varchar,
  	"version_form_email_label" varchar,
  	"version_form_email_placeholder" varchar,
  	"version_form_city_label" varchar,
  	"version_form_city_placeholder" varchar,
  	"version_form_phone_label" varchar,
  	"version_form_phone_placeholder" varchar,
  	"version_form_company_label" varchar,
  	"version_form_company_placeholder" varchar,
  	"version_form_budget_label" varchar,
  	"version_form_budget_placeholder" varchar,
  	"version_form_services_label" varchar,
  	"version_form_services_placeholder" varchar,
  	"version_form_source_label" varchar,
  	"version_form_source_placeholder" varchar,
  	"version_form_about_label" varchar,
  	"version_form_about_placeholder" varchar,
  	"version_form_budgets" varchar,
  	"version_form_sources" varchar,
  	"version_form_button" varchar,
  	"version_form_thanks" varchar,
  	"version__status" "enum__lets_talk_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "blog_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"tagline" varchar,
  	"newsletter_text" varchar,
  	"featured_title" varchar,
  	"latest_title" varchar,
  	"post_newsletter_title" varchar,
  	"post_newsletter_text" varchar,
  	"post_newsletter_button" varchar,
  	"_status" "enum_blog_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_blog_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title" varchar,
  	"version_tagline" varchar,
  	"version_newsletter_text" varchar,
  	"version_featured_title" varchar,
  	"version_latest_title" varchar,
  	"version_post_newsletter_title" varchar,
  	"version_post_newsletter_text" varchar,
  	"version_post_newsletter_button" varchar,
  	"version__status" "enum__blog_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "seo_landing_sections_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" jsonb,
  	"even_lines" boolean DEFAULT false
  );
  
  CREATE TABLE "seo_landing_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "seo_landing" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title_line1" varchar,
  	"title_line2" varchar,
  	"_status" "enum_seo_landing_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_seo_landing_v_version_sections_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" jsonb,
  	"even_lines" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seo_landing_v_version_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_seo_landing_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_title_line1" varchar,
  	"version_title_line2" varchar,
  	"version__status" "enum__seo_landing_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "notifications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "notifications_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "projects" ADD CONSTRAINT "projects_filter_id_filters_id_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_design_system_id_media_id_fk" FOREIGN KEY ("design_system_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_typography_id_media_id_fk" FOREIGN KEY ("typography_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_filter_id_filters_id_fk" FOREIGN KEY ("version_filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_mobile_image_id_media_id_fk" FOREIGN KEY ("version_mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_design_system_id_media_id_fk" FOREIGN KEY ("version_design_system_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_typography_id_media_id_fk" FOREIGN KEY ("version_typography_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "culture" ADD CONSTRAINT "culture_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "culture_rels" ADD CONSTRAINT "culture_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."culture"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "culture_rels" ADD CONSTRAINT "culture_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_culture_v" ADD CONSTRAINT "_culture_v_parent_id_culture_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."culture"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_culture_v" ADD CONSTRAINT "_culture_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_culture_v_rels" ADD CONSTRAINT "_culture_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_culture_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_culture_v_rels" ADD CONSTRAINT "_culture_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_seo" ADD CONSTRAINT "page_seo_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_culture_fk" FOREIGN KEY ("culture_id") REFERENCES "public"."culture"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enquiries_fk" FOREIGN KEY ("enquiries_id") REFERENCES "public"."enquiries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_page_seo_fk" FOREIGN KEY ("page_seo_id") REFERENCES "public"."page_seo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_filters_fk" FOREIGN KEY ("filters_id") REFERENCES "public"."filters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_menu" ADD CONSTRAINT "settings_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings" ADD CONSTRAINT "settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_settings_v_version_menu" ADD CONSTRAINT "_settings_v_version_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_settings_v" ADD CONSTRAINT "_settings_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_headline_id_media_id_fk" FOREIGN KEY ("headline_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_video_phone_id_media_id_fk" FOREIGN KEY ("video_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_headline_id_media_id_fk" FOREIGN KEY ("version_headline_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_video_phone_id_media_id_fk" FOREIGN KEY ("version_video_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work_branding_tabs" ADD CONSTRAINT "our_work_branding_tabs_filter_id_filters_id_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work_branding_tabs" ADD CONSTRAINT "our_work_branding_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."our_work"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "our_work_digital_marketing_tabs" ADD CONSTRAINT "our_work_digital_marketing_tabs_filter_id_filters_id_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work_digital_marketing_tabs" ADD CONSTRAINT "our_work_digital_marketing_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."our_work"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "our_work_media_production_tabs" ADD CONSTRAINT "our_work_media_production_tabs_filter_id_filters_id_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work_media_production_tabs" ADD CONSTRAINT "our_work_media_production_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."our_work"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "our_work_website_development_tabs" ADD CONSTRAINT "our_work_website_development_tabs_filter_id_filters_id_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work_website_development_tabs" ADD CONSTRAINT "our_work_website_development_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."our_work"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "our_work" ADD CONSTRAINT "our_work_branding_cover_id_media_id_fk" FOREIGN KEY ("branding_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work" ADD CONSTRAINT "our_work_digital_marketing_cover_id_media_id_fk" FOREIGN KEY ("digital_marketing_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work" ADD CONSTRAINT "our_work_media_production_cover_id_media_id_fk" FOREIGN KEY ("media_production_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "our_work" ADD CONSTRAINT "our_work_website_development_cover_id_media_id_fk" FOREIGN KEY ("website_development_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_branding_tabs" ADD CONSTRAINT "_our_work_v_version_branding_tabs_filter_id_filters_id_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_branding_tabs" ADD CONSTRAINT "_our_work_v_version_branding_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_our_work_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_digital_marketing_tabs" ADD CONSTRAINT "_our_work_v_version_digital_marketing_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_our_work_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_digital_marketing_tabs" ADD CONSTRAINT "_our_work_v_version_digital_marketing_tabs_filter_i_f9c50d88_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_media_production_tabs" ADD CONSTRAINT "_our_work_v_version_media_production_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_our_work_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_media_production_tabs" ADD CONSTRAINT "_our_work_v_version_media_production_tabs_filter_id_a812ed6d_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_website_development_tabs" ADD CONSTRAINT "_our_work_v_version_website_development_tabs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_our_work_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_our_work_v_version_website_development_tabs" ADD CONSTRAINT "_our_work_v_version_website_development_tabs_filter_6af0cd14_fk" FOREIGN KEY ("filter_id") REFERENCES "public"."filters"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v" ADD CONSTRAINT "_our_work_v_version_branding_cover_id_media_id_fk" FOREIGN KEY ("version_branding_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v" ADD CONSTRAINT "_our_work_v_version_digital_marketing_cover_id_media_id_fk" FOREIGN KEY ("version_digital_marketing_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v" ADD CONSTRAINT "_our_work_v_version_media_production_cover_id_media_id_fk" FOREIGN KEY ("version_media_production_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_our_work_v" ADD CONSTRAINT "_our_work_v_version_website_development_cover_id_media_id_fk" FOREIGN KEY ("version_website_development_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services_services" ADD CONSTRAINT "services_services_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services_services" ADD CONSTRAINT "services_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services" ADD CONSTRAINT "services_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services" ADD CONSTRAINT "services_image_phone_id_media_id_fk" FOREIGN KEY ("image_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_v_version_services" ADD CONSTRAINT "_services_v_version_services_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_v_version_services" ADD CONSTRAINT "_services_v_version_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v" ADD CONSTRAINT "_services_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_v" ADD CONSTRAINT "_services_v_version_image_phone_id_media_id_fk" FOREIGN KEY ("version_image_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios_showcase_phases" ADD CONSTRAINT "studios_showcase_phases_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios_showcase_phases" ADD CONSTRAINT "studios_showcase_phases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studios_types" ADD CONSTRAINT "studios_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studios_team" ADD CONSTRAINT "studios_team_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios_team" ADD CONSTRAINT "studios_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studios_work" ADD CONSTRAINT "studios_work_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios_work" ADD CONSTRAINT "studios_work_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studios" ADD CONSTRAINT "studios_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios" ADD CONSTRAINT "studios_about_image_id_media_id_fk" FOREIGN KEY ("about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios" ADD CONSTRAINT "studios_showcase_background_id_media_id_fk" FOREIGN KEY ("showcase_background_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios" ADD CONSTRAINT "studios_showcase_results_image_id_media_id_fk" FOREIGN KEY ("showcase_results_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios" ADD CONSTRAINT "studios_lead_photo_id_media_id_fk" FOREIGN KEY ("lead_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studios" ADD CONSTRAINT "studios_bts_media_id_media_id_fk" FOREIGN KEY ("bts_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v_version_showcase_phases" ADD CONSTRAINT "_studios_v_version_showcase_phases_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v_version_showcase_phases" ADD CONSTRAINT "_studios_v_version_showcase_phases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studios_v_version_types" ADD CONSTRAINT "_studios_v_version_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studios_v_version_team" ADD CONSTRAINT "_studios_v_version_team_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v_version_team" ADD CONSTRAINT "_studios_v_version_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studios_v_version_work" ADD CONSTRAINT "_studios_v_version_work_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v_version_work" ADD CONSTRAINT "_studios_v_version_work_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studios_v" ADD CONSTRAINT "_studios_v_version_video_id_media_id_fk" FOREIGN KEY ("version_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v" ADD CONSTRAINT "_studios_v_version_about_image_id_media_id_fk" FOREIGN KEY ("version_about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v" ADD CONSTRAINT "_studios_v_version_showcase_background_id_media_id_fk" FOREIGN KEY ("version_showcase_background_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v" ADD CONSTRAINT "_studios_v_version_showcase_results_image_id_media_id_fk" FOREIGN KEY ("version_showcase_results_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v" ADD CONSTRAINT "_studios_v_version_lead_photo_id_media_id_fk" FOREIGN KEY ("version_lead_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studios_v" ADD CONSTRAINT "_studios_v_version_bts_media_id_media_id_fk" FOREIGN KEY ("version_bts_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who_photo_sets" ADD CONSTRAINT "who_photo_sets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."who"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "who_team" ADD CONSTRAINT "who_team_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who_team" ADD CONSTRAINT "who_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."who"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "who_industries" ADD CONSTRAINT "who_industries_icon_id_media_id_fk" FOREIGN KEY ("icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who_industries" ADD CONSTRAINT "who_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."who"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "who_clients" ADD CONSTRAINT "who_clients_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who_clients" ADD CONSTRAINT "who_clients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."who"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "who" ADD CONSTRAINT "who_story_image_id_media_id_fk" FOREIGN KEY ("story_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who" ADD CONSTRAINT "who_story_image_phone_id_media_id_fk" FOREIGN KEY ("story_image_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who" ADD CONSTRAINT "who_creators_photo_id_media_id_fk" FOREIGN KEY ("creators_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who" ADD CONSTRAINT "who_creator_left_photo_phone_id_media_id_fk" FOREIGN KEY ("creator_left_photo_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who" ADD CONSTRAINT "who_creator_right_photo_phone_id_media_id_fk" FOREIGN KEY ("creator_right_photo_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who" ADD CONSTRAINT "who_clients_image_id_media_id_fk" FOREIGN KEY ("clients_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "who_rels" ADD CONSTRAINT "who_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."who"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "who_rels" ADD CONSTRAINT "who_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_who_v_version_photo_sets" ADD CONSTRAINT "_who_v_version_photo_sets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_who_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_who_v_version_team" ADD CONSTRAINT "_who_v_version_team_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v_version_team" ADD CONSTRAINT "_who_v_version_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_who_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_who_v_version_industries" ADD CONSTRAINT "_who_v_version_industries_icon_id_media_id_fk" FOREIGN KEY ("icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v_version_industries" ADD CONSTRAINT "_who_v_version_industries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_who_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_who_v_version_clients" ADD CONSTRAINT "_who_v_version_clients_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v_version_clients" ADD CONSTRAINT "_who_v_version_clients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_who_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_who_v" ADD CONSTRAINT "_who_v_version_story_image_id_media_id_fk" FOREIGN KEY ("version_story_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v" ADD CONSTRAINT "_who_v_version_story_image_phone_id_media_id_fk" FOREIGN KEY ("version_story_image_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v" ADD CONSTRAINT "_who_v_version_creators_photo_id_media_id_fk" FOREIGN KEY ("version_creators_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v" ADD CONSTRAINT "_who_v_version_creator_left_photo_phone_id_media_id_fk" FOREIGN KEY ("version_creator_left_photo_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v" ADD CONSTRAINT "_who_v_version_creator_right_photo_phone_id_media_id_fk" FOREIGN KEY ("version_creator_right_photo_phone_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v" ADD CONSTRAINT "_who_v_version_clients_image_id_media_id_fk" FOREIGN KEY ("version_clients_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_who_v_rels" ADD CONSTRAINT "_who_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_who_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_who_v_rels" ADD CONSTRAINT "_who_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seo_landing_sections_parts" ADD CONSTRAINT "seo_landing_sections_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seo_landing_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seo_landing_sections" ADD CONSTRAINT "seo_landing_sections_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seo_landing_sections" ADD CONSTRAINT "seo_landing_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."seo_landing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seo_landing_v_version_sections_parts" ADD CONSTRAINT "_seo_landing_v_version_sections_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seo_landing_v_version_sections"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_seo_landing_v_version_sections" ADD CONSTRAINT "_seo_landing_v_version_sections_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_seo_landing_v_version_sections" ADD CONSTRAINT "_seo_landing_v_version_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_seo_landing_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notifications_texts" ADD CONSTRAINT "notifications_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notifications"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects__order_idx" ON "projects" USING btree ("_order");
  CREATE INDEX "projects_section_idx" ON "projects" USING btree ("section");
  CREATE INDEX "projects_slug_idx" ON "projects" USING btree ("slug");
  CREATE INDEX "projects_filter_idx" ON "projects" USING btree ("filter_id");
  CREATE INDEX "projects_hero_image_idx" ON "projects" USING btree ("hero_image_id");
  CREATE INDEX "projects_mobile_image_idx" ON "projects" USING btree ("mobile_image_id");
  CREATE INDEX "projects_logo_idx" ON "projects" USING btree ("logo_id");
  CREATE INDEX "projects_design_system_idx" ON "projects" USING btree ("design_system_id");
  CREATE INDEX "projects_typography_idx" ON "projects" USING btree ("typography_id");
  CREATE INDEX "projects_seo_seo_image_idx" ON "projects" USING btree ("seo_image_id");
  CREATE INDEX "projects_updated_at_idx" ON "projects" USING btree ("updated_at");
  CREATE INDEX "projects_created_at_idx" ON "projects" USING btree ("created_at");
  CREATE INDEX "projects__status_idx" ON "projects" USING btree ("_status");
  CREATE UNIQUE INDEX "section_slug_idx" ON "projects" USING btree ("section","slug");
  CREATE INDEX "projects_rels_order_idx" ON "projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_media_id_idx" ON "projects_rels" USING btree ("media_id");
  CREATE INDEX "_projects_v_parent_idx" ON "_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version__order_idx" ON "_projects_v" USING btree ("version__order");
  CREATE INDEX "_projects_v_version_version_section_idx" ON "_projects_v" USING btree ("version_section");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v" USING btree ("version_slug");
  CREATE INDEX "_projects_v_version_version_filter_idx" ON "_projects_v" USING btree ("version_filter_id");
  CREATE INDEX "_projects_v_version_version_hero_image_idx" ON "_projects_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_projects_v_version_version_mobile_image_idx" ON "_projects_v" USING btree ("version_mobile_image_id");
  CREATE INDEX "_projects_v_version_version_logo_idx" ON "_projects_v" USING btree ("version_logo_id");
  CREATE INDEX "_projects_v_version_version_design_system_idx" ON "_projects_v" USING btree ("version_design_system_id");
  CREATE INDEX "_projects_v_version_version_typography_idx" ON "_projects_v" USING btree ("version_typography_id");
  CREATE INDEX "_projects_v_version_seo_version_seo_image_idx" ON "_projects_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_latest_idx" ON "_projects_v" USING btree ("latest");
  CREATE INDEX "version_section_version_slug_idx" ON "_projects_v" USING btree ("version_section","version_slug");
  CREATE INDEX "_projects_v_rels_order_idx" ON "_projects_v_rels" USING btree ("order");
  CREATE INDEX "_projects_v_rels_parent_idx" ON "_projects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_v_rels_path_idx" ON "_projects_v_rels" USING btree ("path");
  CREATE INDEX "_projects_v_rels_media_id_idx" ON "_projects_v_rels" USING btree ("media_id");
  CREATE INDEX "posts__order_idx" ON "posts" USING btree ("_order");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_image_idx" ON "posts" USING btree ("image_id");
  CREATE INDEX "posts_seo_seo_image_idx" ON "posts" USING btree ("seo_image_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version__order_idx" ON "_posts_v" USING btree ("version__order");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_image_idx" ON "_posts_v" USING btree ("version_image_id");
  CREATE INDEX "_posts_v_version_seo_version_seo_image_idx" ON "_posts_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "culture__order_idx" ON "culture" USING btree ("_order");
  CREATE UNIQUE INDEX "culture_slug_idx" ON "culture" USING btree ("slug");
  CREATE INDEX "culture_seo_seo_image_idx" ON "culture" USING btree ("seo_image_id");
  CREATE INDEX "culture_updated_at_idx" ON "culture" USING btree ("updated_at");
  CREATE INDEX "culture_created_at_idx" ON "culture" USING btree ("created_at");
  CREATE INDEX "culture__status_idx" ON "culture" USING btree ("_status");
  CREATE INDEX "culture_rels_order_idx" ON "culture_rels" USING btree ("order");
  CREATE INDEX "culture_rels_parent_idx" ON "culture_rels" USING btree ("parent_id");
  CREATE INDEX "culture_rels_path_idx" ON "culture_rels" USING btree ("path");
  CREATE INDEX "culture_rels_media_id_idx" ON "culture_rels" USING btree ("media_id");
  CREATE INDEX "_culture_v_parent_idx" ON "_culture_v" USING btree ("parent_id");
  CREATE INDEX "_culture_v_version_version__order_idx" ON "_culture_v" USING btree ("version__order");
  CREATE INDEX "_culture_v_version_version_slug_idx" ON "_culture_v" USING btree ("version_slug");
  CREATE INDEX "_culture_v_version_seo_version_seo_image_idx" ON "_culture_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_culture_v_version_version_updated_at_idx" ON "_culture_v" USING btree ("version_updated_at");
  CREATE INDEX "_culture_v_version_version_created_at_idx" ON "_culture_v" USING btree ("version_created_at");
  CREATE INDEX "_culture_v_version_version__status_idx" ON "_culture_v" USING btree ("version__status");
  CREATE INDEX "_culture_v_created_at_idx" ON "_culture_v" USING btree ("created_at");
  CREATE INDEX "_culture_v_updated_at_idx" ON "_culture_v" USING btree ("updated_at");
  CREATE INDEX "_culture_v_latest_idx" ON "_culture_v" USING btree ("latest");
  CREATE INDEX "_culture_v_rels_order_idx" ON "_culture_v_rels" USING btree ("order");
  CREATE INDEX "_culture_v_rels_parent_idx" ON "_culture_v_rels" USING btree ("parent_id");
  CREATE INDEX "_culture_v_rels_path_idx" ON "_culture_v_rels" USING btree ("path");
  CREATE INDEX "_culture_v_rels_media_id_idx" ON "_culture_v_rels" USING btree ("media_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "enquiries_updated_at_idx" ON "enquiries" USING btree ("updated_at");
  CREATE INDEX "enquiries_created_at_idx" ON "enquiries" USING btree ("created_at");
  CREATE UNIQUE INDEX "subscribers_email_idx" ON "subscribers" USING btree ("email");
  CREATE INDEX "subscribers_updated_at_idx" ON "subscribers" USING btree ("updated_at");
  CREATE INDEX "subscribers_created_at_idx" ON "subscribers" USING btree ("created_at");
  CREATE UNIQUE INDEX "page_seo_path_idx" ON "page_seo" USING btree ("path");
  CREATE INDEX "page_seo_seo_seo_image_idx" ON "page_seo" USING btree ("seo_image_id");
  CREATE INDEX "page_seo_updated_at_idx" ON "page_seo" USING btree ("updated_at");
  CREATE INDEX "page_seo_created_at_idx" ON "page_seo" USING btree ("created_at");
  CREATE UNIQUE INDEX "filters_name_idx" ON "filters" USING btree ("name");
  CREATE INDEX "filters_updated_at_idx" ON "filters" USING btree ("updated_at");
  CREATE INDEX "filters_created_at_idx" ON "filters" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("projects_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_culture_id_idx" ON "payload_locked_documents_rels" USING btree ("culture_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_enquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("enquiries_id");
  CREATE INDEX "payload_locked_documents_rels_subscribers_id_idx" ON "payload_locked_documents_rels" USING btree ("subscribers_id");
  CREATE INDEX "payload_locked_documents_rels_page_seo_id_idx" ON "payload_locked_documents_rels" USING btree ("page_seo_id");
  CREATE INDEX "payload_locked_documents_rels_filters_id_idx" ON "payload_locked_documents_rels" USING btree ("filters_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "settings_menu_order_idx" ON "settings_menu" USING btree ("_order");
  CREATE INDEX "settings_menu_parent_id_idx" ON "settings_menu" USING btree ("_parent_id");
  CREATE INDEX "settings_logo_idx" ON "settings" USING btree ("logo_id");
  CREATE INDEX "settings__status_idx" ON "settings" USING btree ("_status");
  CREATE INDEX "_settings_v_version_menu_order_idx" ON "_settings_v_version_menu" USING btree ("_order");
  CREATE INDEX "_settings_v_version_menu_parent_id_idx" ON "_settings_v_version_menu" USING btree ("_parent_id");
  CREATE INDEX "_settings_v_version_version_logo_idx" ON "_settings_v" USING btree ("version_logo_id");
  CREATE INDEX "_settings_v_version_version__status_idx" ON "_settings_v" USING btree ("version__status");
  CREATE INDEX "_settings_v_created_at_idx" ON "_settings_v" USING btree ("created_at");
  CREATE INDEX "_settings_v_updated_at_idx" ON "_settings_v" USING btree ("updated_at");
  CREATE INDEX "_settings_v_latest_idx" ON "_settings_v" USING btree ("latest");
  CREATE INDEX "home_headline_idx" ON "home" USING btree ("headline_id");
  CREATE INDEX "home_video_idx" ON "home" USING btree ("video_id");
  CREATE INDEX "home_video_phone_idx" ON "home" USING btree ("video_phone_id");
  CREATE INDEX "home__status_idx" ON "home" USING btree ("_status");
  CREATE INDEX "_home_v_version_version_headline_idx" ON "_home_v" USING btree ("version_headline_id");
  CREATE INDEX "_home_v_version_version_video_idx" ON "_home_v" USING btree ("version_video_id");
  CREATE INDEX "_home_v_version_version_video_phone_idx" ON "_home_v" USING btree ("version_video_phone_id");
  CREATE INDEX "_home_v_version_version__status_idx" ON "_home_v" USING btree ("version__status");
  CREATE INDEX "_home_v_created_at_idx" ON "_home_v" USING btree ("created_at");
  CREATE INDEX "_home_v_updated_at_idx" ON "_home_v" USING btree ("updated_at");
  CREATE INDEX "_home_v_latest_idx" ON "_home_v" USING btree ("latest");
  CREATE INDEX "our_work_branding_tabs_order_idx" ON "our_work_branding_tabs" USING btree ("_order");
  CREATE INDEX "our_work_branding_tabs_parent_id_idx" ON "our_work_branding_tabs" USING btree ("_parent_id");
  CREATE INDEX "our_work_branding_tabs_filter_idx" ON "our_work_branding_tabs" USING btree ("filter_id");
  CREATE INDEX "our_work_digital_marketing_tabs_order_idx" ON "our_work_digital_marketing_tabs" USING btree ("_order");
  CREATE INDEX "our_work_digital_marketing_tabs_parent_id_idx" ON "our_work_digital_marketing_tabs" USING btree ("_parent_id");
  CREATE INDEX "our_work_digital_marketing_tabs_filter_idx" ON "our_work_digital_marketing_tabs" USING btree ("filter_id");
  CREATE INDEX "our_work_media_production_tabs_order_idx" ON "our_work_media_production_tabs" USING btree ("_order");
  CREATE INDEX "our_work_media_production_tabs_parent_id_idx" ON "our_work_media_production_tabs" USING btree ("_parent_id");
  CREATE INDEX "our_work_media_production_tabs_filter_idx" ON "our_work_media_production_tabs" USING btree ("filter_id");
  CREATE INDEX "our_work_website_development_tabs_order_idx" ON "our_work_website_development_tabs" USING btree ("_order");
  CREATE INDEX "our_work_website_development_tabs_parent_id_idx" ON "our_work_website_development_tabs" USING btree ("_parent_id");
  CREATE INDEX "our_work_website_development_tabs_filter_idx" ON "our_work_website_development_tabs" USING btree ("filter_id");
  CREATE INDEX "our_work_branding_branding_cover_idx" ON "our_work" USING btree ("branding_cover_id");
  CREATE INDEX "our_work_digital_marketing_digital_marketing_cover_idx" ON "our_work" USING btree ("digital_marketing_cover_id");
  CREATE INDEX "our_work_media_production_media_production_cover_idx" ON "our_work" USING btree ("media_production_cover_id");
  CREATE INDEX "our_work_website_development_website_development_cover_idx" ON "our_work" USING btree ("website_development_cover_id");
  CREATE INDEX "our_work__status_idx" ON "our_work" USING btree ("_status");
  CREATE INDEX "_our_work_v_version_branding_tabs_order_idx" ON "_our_work_v_version_branding_tabs" USING btree ("_order");
  CREATE INDEX "_our_work_v_version_branding_tabs_parent_id_idx" ON "_our_work_v_version_branding_tabs" USING btree ("_parent_id");
  CREATE INDEX "_our_work_v_version_branding_tabs_filter_idx" ON "_our_work_v_version_branding_tabs" USING btree ("filter_id");
  CREATE INDEX "_our_work_v_version_digital_marketing_tabs_order_idx" ON "_our_work_v_version_digital_marketing_tabs" USING btree ("_order");
  CREATE INDEX "_our_work_v_version_digital_marketing_tabs_parent_id_idx" ON "_our_work_v_version_digital_marketing_tabs" USING btree ("_parent_id");
  CREATE INDEX "_our_work_v_version_digital_marketing_tabs_filter_idx" ON "_our_work_v_version_digital_marketing_tabs" USING btree ("filter_id");
  CREATE INDEX "_our_work_v_version_media_production_tabs_order_idx" ON "_our_work_v_version_media_production_tabs" USING btree ("_order");
  CREATE INDEX "_our_work_v_version_media_production_tabs_parent_id_idx" ON "_our_work_v_version_media_production_tabs" USING btree ("_parent_id");
  CREATE INDEX "_our_work_v_version_media_production_tabs_filter_idx" ON "_our_work_v_version_media_production_tabs" USING btree ("filter_id");
  CREATE INDEX "_our_work_v_version_website_development_tabs_order_idx" ON "_our_work_v_version_website_development_tabs" USING btree ("_order");
  CREATE INDEX "_our_work_v_version_website_development_tabs_parent_id_idx" ON "_our_work_v_version_website_development_tabs" USING btree ("_parent_id");
  CREATE INDEX "_our_work_v_version_website_development_tabs_filter_idx" ON "_our_work_v_version_website_development_tabs" USING btree ("filter_id");
  CREATE INDEX "_our_work_v_version_branding_version_branding_cover_idx" ON "_our_work_v" USING btree ("version_branding_cover_id");
  CREATE INDEX "_our_work_v_version_digital_marketing_version_digital_ma_idx" ON "_our_work_v" USING btree ("version_digital_marketing_cover_id");
  CREATE INDEX "_our_work_v_version_media_production_version_media_produ_idx" ON "_our_work_v" USING btree ("version_media_production_cover_id");
  CREATE INDEX "_our_work_v_version_website_development_version_website__idx" ON "_our_work_v" USING btree ("version_website_development_cover_id");
  CREATE INDEX "_our_work_v_version_version__status_idx" ON "_our_work_v" USING btree ("version__status");
  CREATE INDEX "_our_work_v_created_at_idx" ON "_our_work_v" USING btree ("created_at");
  CREATE INDEX "_our_work_v_updated_at_idx" ON "_our_work_v" USING btree ("updated_at");
  CREATE INDEX "_our_work_v_latest_idx" ON "_our_work_v" USING btree ("latest");
  CREATE INDEX "services_services_order_idx" ON "services_services" USING btree ("_order");
  CREATE INDEX "services_services_parent_id_idx" ON "services_services" USING btree ("_parent_id");
  CREATE INDEX "services_services_video_idx" ON "services_services" USING btree ("video_id");
  CREATE INDEX "services_image_idx" ON "services" USING btree ("image_id");
  CREATE INDEX "services_image_phone_idx" ON "services" USING btree ("image_phone_id");
  CREATE INDEX "services__status_idx" ON "services" USING btree ("_status");
  CREATE INDEX "_services_v_version_services_order_idx" ON "_services_v_version_services" USING btree ("_order");
  CREATE INDEX "_services_v_version_services_parent_id_idx" ON "_services_v_version_services" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_services_video_idx" ON "_services_v_version_services" USING btree ("video_id");
  CREATE INDEX "_services_v_version_version_image_idx" ON "_services_v" USING btree ("version_image_id");
  CREATE INDEX "_services_v_version_version_image_phone_idx" ON "_services_v" USING btree ("version_image_phone_id");
  CREATE INDEX "_services_v_version_version__status_idx" ON "_services_v" USING btree ("version__status");
  CREATE INDEX "_services_v_created_at_idx" ON "_services_v" USING btree ("created_at");
  CREATE INDEX "_services_v_updated_at_idx" ON "_services_v" USING btree ("updated_at");
  CREATE INDEX "_services_v_latest_idx" ON "_services_v" USING btree ("latest");
  CREATE INDEX "studios_showcase_phases_order_idx" ON "studios_showcase_phases" USING btree ("_order");
  CREATE INDEX "studios_showcase_phases_parent_id_idx" ON "studios_showcase_phases" USING btree ("_parent_id");
  CREATE INDEX "studios_showcase_phases_image_idx" ON "studios_showcase_phases" USING btree ("image_id");
  CREATE INDEX "studios_types_order_idx" ON "studios_types" USING btree ("_order");
  CREATE INDEX "studios_types_parent_id_idx" ON "studios_types" USING btree ("_parent_id");
  CREATE INDEX "studios_team_order_idx" ON "studios_team" USING btree ("_order");
  CREATE INDEX "studios_team_parent_id_idx" ON "studios_team" USING btree ("_parent_id");
  CREATE INDEX "studios_team_photo_idx" ON "studios_team" USING btree ("photo_id");
  CREATE INDEX "studios_work_order_idx" ON "studios_work" USING btree ("_order");
  CREATE INDEX "studios_work_parent_id_idx" ON "studios_work" USING btree ("_parent_id");
  CREATE INDEX "studios_work_image_idx" ON "studios_work" USING btree ("image_id");
  CREATE INDEX "studios_video_idx" ON "studios" USING btree ("video_id");
  CREATE INDEX "studios_about_image_idx" ON "studios" USING btree ("about_image_id");
  CREATE INDEX "studios_showcase_showcase_background_idx" ON "studios" USING btree ("showcase_background_id");
  CREATE INDEX "studios_showcase_showcase_results_image_idx" ON "studios" USING btree ("showcase_results_image_id");
  CREATE INDEX "studios_lead_lead_photo_idx" ON "studios" USING btree ("lead_photo_id");
  CREATE INDEX "studios_bts_media_idx" ON "studios" USING btree ("bts_media_id");
  CREATE INDEX "studios__status_idx" ON "studios" USING btree ("_status");
  CREATE INDEX "_studios_v_version_showcase_phases_order_idx" ON "_studios_v_version_showcase_phases" USING btree ("_order");
  CREATE INDEX "_studios_v_version_showcase_phases_parent_id_idx" ON "_studios_v_version_showcase_phases" USING btree ("_parent_id");
  CREATE INDEX "_studios_v_version_showcase_phases_image_idx" ON "_studios_v_version_showcase_phases" USING btree ("image_id");
  CREATE INDEX "_studios_v_version_types_order_idx" ON "_studios_v_version_types" USING btree ("_order");
  CREATE INDEX "_studios_v_version_types_parent_id_idx" ON "_studios_v_version_types" USING btree ("_parent_id");
  CREATE INDEX "_studios_v_version_team_order_idx" ON "_studios_v_version_team" USING btree ("_order");
  CREATE INDEX "_studios_v_version_team_parent_id_idx" ON "_studios_v_version_team" USING btree ("_parent_id");
  CREATE INDEX "_studios_v_version_team_photo_idx" ON "_studios_v_version_team" USING btree ("photo_id");
  CREATE INDEX "_studios_v_version_work_order_idx" ON "_studios_v_version_work" USING btree ("_order");
  CREATE INDEX "_studios_v_version_work_parent_id_idx" ON "_studios_v_version_work" USING btree ("_parent_id");
  CREATE INDEX "_studios_v_version_work_image_idx" ON "_studios_v_version_work" USING btree ("image_id");
  CREATE INDEX "_studios_v_version_version_video_idx" ON "_studios_v" USING btree ("version_video_id");
  CREATE INDEX "_studios_v_version_version_about_image_idx" ON "_studios_v" USING btree ("version_about_image_id");
  CREATE INDEX "_studios_v_version_showcase_version_showcase_background_idx" ON "_studios_v" USING btree ("version_showcase_background_id");
  CREATE INDEX "_studios_v_version_showcase_version_showcase_results_ima_idx" ON "_studios_v" USING btree ("version_showcase_results_image_id");
  CREATE INDEX "_studios_v_version_lead_version_lead_photo_idx" ON "_studios_v" USING btree ("version_lead_photo_id");
  CREATE INDEX "_studios_v_version_version_bts_media_idx" ON "_studios_v" USING btree ("version_bts_media_id");
  CREATE INDEX "_studios_v_version_version__status_idx" ON "_studios_v" USING btree ("version__status");
  CREATE INDEX "_studios_v_created_at_idx" ON "_studios_v" USING btree ("created_at");
  CREATE INDEX "_studios_v_updated_at_idx" ON "_studios_v" USING btree ("updated_at");
  CREATE INDEX "_studios_v_latest_idx" ON "_studios_v" USING btree ("latest");
  CREATE INDEX "who_photo_sets_order_idx" ON "who_photo_sets" USING btree ("_order");
  CREATE INDEX "who_photo_sets_parent_id_idx" ON "who_photo_sets" USING btree ("_parent_id");
  CREATE INDEX "who_team_order_idx" ON "who_team" USING btree ("_order");
  CREATE INDEX "who_team_parent_id_idx" ON "who_team" USING btree ("_parent_id");
  CREATE INDEX "who_team_media_idx" ON "who_team" USING btree ("media_id");
  CREATE INDEX "who_industries_order_idx" ON "who_industries" USING btree ("_order");
  CREATE INDEX "who_industries_parent_id_idx" ON "who_industries" USING btree ("_parent_id");
  CREATE INDEX "who_industries_icon_idx" ON "who_industries" USING btree ("icon_id");
  CREATE INDEX "who_clients_order_idx" ON "who_clients" USING btree ("_order");
  CREATE INDEX "who_clients_parent_id_idx" ON "who_clients" USING btree ("_parent_id");
  CREATE INDEX "who_clients_logo_idx" ON "who_clients" USING btree ("logo_id");
  CREATE INDEX "who_story_image_idx" ON "who" USING btree ("story_image_id");
  CREATE INDEX "who_story_image_phone_idx" ON "who" USING btree ("story_image_phone_id");
  CREATE INDEX "who_creators_photo_idx" ON "who" USING btree ("creators_photo_id");
  CREATE INDEX "who_creator_left_creator_left_photo_phone_idx" ON "who" USING btree ("creator_left_photo_phone_id");
  CREATE INDEX "who_creator_right_creator_right_photo_phone_idx" ON "who" USING btree ("creator_right_photo_phone_id");
  CREATE INDEX "who_clients_image_idx" ON "who" USING btree ("clients_image_id");
  CREATE INDEX "who__status_idx" ON "who" USING btree ("_status");
  CREATE INDEX "who_rels_order_idx" ON "who_rels" USING btree ("order");
  CREATE INDEX "who_rels_parent_idx" ON "who_rels" USING btree ("parent_id");
  CREATE INDEX "who_rels_path_idx" ON "who_rels" USING btree ("path");
  CREATE INDEX "who_rels_media_id_idx" ON "who_rels" USING btree ("media_id");
  CREATE INDEX "_who_v_version_photo_sets_order_idx" ON "_who_v_version_photo_sets" USING btree ("_order");
  CREATE INDEX "_who_v_version_photo_sets_parent_id_idx" ON "_who_v_version_photo_sets" USING btree ("_parent_id");
  CREATE INDEX "_who_v_version_team_order_idx" ON "_who_v_version_team" USING btree ("_order");
  CREATE INDEX "_who_v_version_team_parent_id_idx" ON "_who_v_version_team" USING btree ("_parent_id");
  CREATE INDEX "_who_v_version_team_media_idx" ON "_who_v_version_team" USING btree ("media_id");
  CREATE INDEX "_who_v_version_industries_order_idx" ON "_who_v_version_industries" USING btree ("_order");
  CREATE INDEX "_who_v_version_industries_parent_id_idx" ON "_who_v_version_industries" USING btree ("_parent_id");
  CREATE INDEX "_who_v_version_industries_icon_idx" ON "_who_v_version_industries" USING btree ("icon_id");
  CREATE INDEX "_who_v_version_clients_order_idx" ON "_who_v_version_clients" USING btree ("_order");
  CREATE INDEX "_who_v_version_clients_parent_id_idx" ON "_who_v_version_clients" USING btree ("_parent_id");
  CREATE INDEX "_who_v_version_clients_logo_idx" ON "_who_v_version_clients" USING btree ("logo_id");
  CREATE INDEX "_who_v_version_version_story_image_idx" ON "_who_v" USING btree ("version_story_image_id");
  CREATE INDEX "_who_v_version_version_story_image_phone_idx" ON "_who_v" USING btree ("version_story_image_phone_id");
  CREATE INDEX "_who_v_version_version_creators_photo_idx" ON "_who_v" USING btree ("version_creators_photo_id");
  CREATE INDEX "_who_v_version_creator_left_version_creator_left_photo_p_idx" ON "_who_v" USING btree ("version_creator_left_photo_phone_id");
  CREATE INDEX "_who_v_version_creator_right_version_creator_right_photo_idx" ON "_who_v" USING btree ("version_creator_right_photo_phone_id");
  CREATE INDEX "_who_v_version_version_clients_image_idx" ON "_who_v" USING btree ("version_clients_image_id");
  CREATE INDEX "_who_v_version_version__status_idx" ON "_who_v" USING btree ("version__status");
  CREATE INDEX "_who_v_created_at_idx" ON "_who_v" USING btree ("created_at");
  CREATE INDEX "_who_v_updated_at_idx" ON "_who_v" USING btree ("updated_at");
  CREATE INDEX "_who_v_latest_idx" ON "_who_v" USING btree ("latest");
  CREATE INDEX "_who_v_rels_order_idx" ON "_who_v_rels" USING btree ("order");
  CREATE INDEX "_who_v_rels_parent_idx" ON "_who_v_rels" USING btree ("parent_id");
  CREATE INDEX "_who_v_rels_path_idx" ON "_who_v_rels" USING btree ("path");
  CREATE INDEX "_who_v_rels_media_id_idx" ON "_who_v_rels" USING btree ("media_id");
  CREATE INDEX "lets_talk__status_idx" ON "lets_talk" USING btree ("_status");
  CREATE INDEX "_lets_talk_v_version_version__status_idx" ON "_lets_talk_v" USING btree ("version__status");
  CREATE INDEX "_lets_talk_v_created_at_idx" ON "_lets_talk_v" USING btree ("created_at");
  CREATE INDEX "_lets_talk_v_updated_at_idx" ON "_lets_talk_v" USING btree ("updated_at");
  CREATE INDEX "_lets_talk_v_latest_idx" ON "_lets_talk_v" USING btree ("latest");
  CREATE INDEX "blog_page__status_idx" ON "blog_page" USING btree ("_status");
  CREATE INDEX "_blog_page_v_version_version__status_idx" ON "_blog_page_v" USING btree ("version__status");
  CREATE INDEX "_blog_page_v_created_at_idx" ON "_blog_page_v" USING btree ("created_at");
  CREATE INDEX "_blog_page_v_updated_at_idx" ON "_blog_page_v" USING btree ("updated_at");
  CREATE INDEX "_blog_page_v_latest_idx" ON "_blog_page_v" USING btree ("latest");
  CREATE INDEX "seo_landing_sections_parts_order_idx" ON "seo_landing_sections_parts" USING btree ("_order");
  CREATE INDEX "seo_landing_sections_parts_parent_id_idx" ON "seo_landing_sections_parts" USING btree ("_parent_id");
  CREATE INDEX "seo_landing_sections_order_idx" ON "seo_landing_sections" USING btree ("_order");
  CREATE INDEX "seo_landing_sections_parent_id_idx" ON "seo_landing_sections" USING btree ("_parent_id");
  CREATE INDEX "seo_landing_sections_image_idx" ON "seo_landing_sections" USING btree ("image_id");
  CREATE INDEX "seo_landing__status_idx" ON "seo_landing" USING btree ("_status");
  CREATE INDEX "_seo_landing_v_version_sections_parts_order_idx" ON "_seo_landing_v_version_sections_parts" USING btree ("_order");
  CREATE INDEX "_seo_landing_v_version_sections_parts_parent_id_idx" ON "_seo_landing_v_version_sections_parts" USING btree ("_parent_id");
  CREATE INDEX "_seo_landing_v_version_sections_order_idx" ON "_seo_landing_v_version_sections" USING btree ("_order");
  CREATE INDEX "_seo_landing_v_version_sections_parent_id_idx" ON "_seo_landing_v_version_sections" USING btree ("_parent_id");
  CREATE INDEX "_seo_landing_v_version_sections_image_idx" ON "_seo_landing_v_version_sections" USING btree ("image_id");
  CREATE INDEX "_seo_landing_v_version_version__status_idx" ON "_seo_landing_v" USING btree ("version__status");
  CREATE INDEX "_seo_landing_v_created_at_idx" ON "_seo_landing_v" USING btree ("created_at");
  CREATE INDEX "_seo_landing_v_updated_at_idx" ON "_seo_landing_v" USING btree ("updated_at");
  CREATE INDEX "_seo_landing_v_latest_idx" ON "_seo_landing_v" USING btree ("latest");
  CREATE INDEX "notifications_texts_order_parent" ON "notifications_texts" USING btree ("order","parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects" CASCADE;
  DROP TABLE "projects_rels" CASCADE;
  DROP TABLE "_projects_v" CASCADE;
  DROP TABLE "_projects_v_rels" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "culture" CASCADE;
  DROP TABLE "culture_rels" CASCADE;
  DROP TABLE "_culture_v" CASCADE;
  DROP TABLE "_culture_v_rels" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "enquiries" CASCADE;
  DROP TABLE "subscribers" CASCADE;
  DROP TABLE "page_seo" CASCADE;
  DROP TABLE "filters" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "settings_menu" CASCADE;
  DROP TABLE "settings" CASCADE;
  DROP TABLE "_settings_v_version_menu" CASCADE;
  DROP TABLE "_settings_v" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "_home_v" CASCADE;
  DROP TABLE "our_work_branding_tabs" CASCADE;
  DROP TABLE "our_work_digital_marketing_tabs" CASCADE;
  DROP TABLE "our_work_media_production_tabs" CASCADE;
  DROP TABLE "our_work_website_development_tabs" CASCADE;
  DROP TABLE "our_work" CASCADE;
  DROP TABLE "_our_work_v_version_branding_tabs" CASCADE;
  DROP TABLE "_our_work_v_version_digital_marketing_tabs" CASCADE;
  DROP TABLE "_our_work_v_version_media_production_tabs" CASCADE;
  DROP TABLE "_our_work_v_version_website_development_tabs" CASCADE;
  DROP TABLE "_our_work_v" CASCADE;
  DROP TABLE "services_services" CASCADE;
  DROP TABLE "services" CASCADE;
  DROP TABLE "_services_v_version_services" CASCADE;
  DROP TABLE "_services_v" CASCADE;
  DROP TABLE "studios_showcase_phases" CASCADE;
  DROP TABLE "studios_types" CASCADE;
  DROP TABLE "studios_team" CASCADE;
  DROP TABLE "studios_work" CASCADE;
  DROP TABLE "studios" CASCADE;
  DROP TABLE "_studios_v_version_showcase_phases" CASCADE;
  DROP TABLE "_studios_v_version_types" CASCADE;
  DROP TABLE "_studios_v_version_team" CASCADE;
  DROP TABLE "_studios_v_version_work" CASCADE;
  DROP TABLE "_studios_v" CASCADE;
  DROP TABLE "who_photo_sets" CASCADE;
  DROP TABLE "who_team" CASCADE;
  DROP TABLE "who_industries" CASCADE;
  DROP TABLE "who_clients" CASCADE;
  DROP TABLE "who" CASCADE;
  DROP TABLE "who_rels" CASCADE;
  DROP TABLE "_who_v_version_photo_sets" CASCADE;
  DROP TABLE "_who_v_version_team" CASCADE;
  DROP TABLE "_who_v_version_industries" CASCADE;
  DROP TABLE "_who_v_version_clients" CASCADE;
  DROP TABLE "_who_v" CASCADE;
  DROP TABLE "_who_v_rels" CASCADE;
  DROP TABLE "lets_talk" CASCADE;
  DROP TABLE "_lets_talk_v" CASCADE;
  DROP TABLE "blog_page" CASCADE;
  DROP TABLE "_blog_page_v" CASCADE;
  DROP TABLE "seo_landing_sections_parts" CASCADE;
  DROP TABLE "seo_landing_sections" CASCADE;
  DROP TABLE "seo_landing" CASCADE;
  DROP TABLE "_seo_landing_v_version_sections_parts" CASCADE;
  DROP TABLE "_seo_landing_v_version_sections" CASCADE;
  DROP TABLE "_seo_landing_v" CASCADE;
  DROP TABLE "notifications" CASCADE;
  DROP TABLE "notifications_texts" CASCADE;
  DROP TYPE "public"."enum_projects_section";
  DROP TYPE "public"."enum_projects_status";
  DROP TYPE "public"."enum__projects_v_version_section";
  DROP TYPE "public"."enum__projects_v_version_status";
  DROP TYPE "public"."enum_posts_placement";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_placement";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum_culture_status";
  DROP TYPE "public"."enum__culture_v_version_status";
  DROP TYPE "public"."enum_enquiries_status";
  DROP TYPE "public"."enum_settings_menu_icon";
  DROP TYPE "public"."enum_settings_status";
  DROP TYPE "public"."enum__settings_v_version_menu_icon";
  DROP TYPE "public"."enum__settings_v_version_status";
  DROP TYPE "public"."enum_home_status";
  DROP TYPE "public"."enum__home_v_version_status";
  DROP TYPE "public"."enum_our_work_status";
  DROP TYPE "public"."enum__our_work_v_version_status";
  DROP TYPE "public"."enum_services_services_colours";
  DROP TYPE "public"."enum_services_status";
  DROP TYPE "public"."enum__services_v_version_services_colours";
  DROP TYPE "public"."enum__services_v_version_status";
  DROP TYPE "public"."enum_studios_status";
  DROP TYPE "public"."enum__studios_v_version_status";
  DROP TYPE "public"."enum_who_status";
  DROP TYPE "public"."enum__who_v_version_status";
  DROP TYPE "public"."enum_lets_talk_status";
  DROP TYPE "public"."enum__lets_talk_v_version_status";
  DROP TYPE "public"."enum_blog_page_status";
  DROP TYPE "public"."enum__blog_page_v_version_status";
  DROP TYPE "public"."enum_seo_landing_status";
  DROP TYPE "public"."enum__seo_landing_v_version_status";`)
}
