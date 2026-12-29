CREATE TABLE "alert_subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"locale" text DEFAULT 'en' NOT NULL,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"frequency" text DEFAULT 'DAILY' NOT NULL,
	"sectors" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"incident_types" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"confirmed_only" boolean DEFAULT false NOT NULL,
	"confirm_token_hash" text,
	"confirmed_at" timestamp with time zone,
	"unsubscribed_at" timestamp with time zone,
	"last_sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"before" jsonb,
	"after" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "data_types" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"category" text NOT NULL,
	"label_en" text NOT NULL,
	"label_fr" text NOT NULL,
	"label_nl" text NOT NULL,
	"special" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "incident_data_types" (
	"incident_id" text NOT NULL,
	"data_type_id" text NOT NULL,
	CONSTRAINT "incident_data_types_incident_id_data_type_id_pk" PRIMARY KEY("incident_id","data_type_id")
);
--> statement-breakpoint
CREATE TABLE "incident_media" (
	"id" text PRIMARY KEY NOT NULL,
	"incident_id" text NOT NULL,
	"type" text DEFAULT 'image' NOT NULL,
	"url" text NOT NULL,
	"thumbnail_url" text,
	"caption" text,
	"credit" text,
	"source_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "incident_regulator_links" (
	"id" text PRIMARY KEY NOT NULL,
	"incident_id" text NOT NULL,
	"raw_feed_item_id" text NOT NULL,
	"relation" text DEFAULT 'SAME_ORGANISATION' NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "incident_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"incident_id" text NOT NULL,
	"raw_feed_item_id" text,
	"source_id" text,
	"url" text NOT NULL,
	"title" text NOT NULL,
	"published_at" timestamp with time zone,
	"source_type" text DEFAULT 'MEDIUM' NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "incident_tags" (
	"incident_id" text NOT NULL,
	"tag_id" text NOT NULL,
	CONSTRAINT "incident_tags_incident_id_tag_id_pk" PRIMARY KEY("incident_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "incident_updates" (
	"id" text PRIMARY KEY NOT NULL,
	"incident_id" text NOT NULL,
	"kind" text DEFAULT 'UPDATE' NOT NULL,
	"body" text NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "incidents" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"short_description" text NOT NULL,
	"description" text,
	"incident_type" text NOT NULL,
	"verification_status" text DEFAULT 'REPORTED' NOT NULL,
	"severity" text DEFAULT 'UNKNOWN' NOT NULL,
	"organization_id" text,
	"threat_actor_id" text,
	"country" text DEFAULT 'BE' NOT NULL,
	"city" text,
	"province" text,
	"latitude" real,
	"longitude" real,
	"attack_date" timestamp with time zone,
	"discovered_date" timestamp with time zone,
	"published_at" timestamp with time zone,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"hero_image_url" text,
	"data_claimed" boolean DEFAULT false NOT NULL,
	"data_volume" text,
	"services_impacted" text,
	"people_impacted" integer,
	"people_impacted_basis" text,
	"claim_confidence" text,
	"claim_signals" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"entity_scope" text,
	"is_fixture" boolean DEFAULT false NOT NULL,
	"redacted_at" timestamp with time zone,
	"redaction_reason" text,
	"redaction_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingestion_runs" (
	"id" text PRIMARY KEY NOT NULL,
	"source_id" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"status" text DEFAULT 'RUNNING' NOT NULL,
	"items_fetched" integer DEFAULT 0 NOT NULL,
	"items_created" integer DEFAULT 0 NOT NULL,
	"duplicates" integer DEFAULT 0 NOT NULL,
	"errors" integer DEFAULT 0 NOT NULL,
	"error_message" text,
	"duration_ms" integer
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"legal_name" text,
	"website" text,
	"domain" text,
	"logo_url" text,
	"sector" text,
	"parent_name" text,
	"parent_country" text,
	"parent_source_url" text,
	"country" text DEFAULT 'BE' NOT NULL,
	"city" text,
	"province" text,
	"latitude" real,
	"longitude" real,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "raw_feed_items" (
	"id" text PRIMARY KEY NOT NULL,
	"source_id" text NOT NULL,
	"external_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"content" text,
	"url" text NOT NULL,
	"canonical_url" text NOT NULL,
	"author" text,
	"published_at" timestamp with time zone,
	"discovered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"image_url" text,
	"domain" text,
	"language" text,
	"country_code" text,
	"raw_payload" jsonb,
	"normalized_title" text NOT NULL,
	"content_hash" text NOT NULL,
	"belgium_score" integer DEFAULT 0 NOT NULL,
	"score_reasons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"matched_keywords" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" text DEFAULT 'NEW' NOT NULL,
	"possible_duplicate" boolean DEFAULT false NOT NULL,
	"duplicate_of_id" text,
	"duplicate_reason" text,
	"incident_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "runtime_locks" (
	"key" text PRIMARY KEY NOT NULL,
	"lease_until" integer DEFAULT 0 NOT NULL,
	"owner" text,
	"last_run_at" integer,
	"last_result" text
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"type" text NOT NULL,
	"connector" text NOT NULL,
	"base_url" text,
	"feed_url" text,
	"enabled" boolean DEFAULT true NOT NULL,
	"poll_interval" integer DEFAULT 30 NOT NULL,
	"language" text,
	"country" text,
	"logo_url" text,
	"trust_level" text DEFAULT 'MEDIUM' NOT NULL,
	"config" jsonb,
	"description" text,
	"consecutive_errors" integer DEFAULT 0 NOT NULL,
	"last_run_at" timestamp with time zone,
	"last_success_at" timestamp with time zone,
	"last_error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "threat_actors" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"aliases" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"description" text,
	"website" text,
	"external_references" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"first_seen_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "incident_data_types" ADD CONSTRAINT "incident_data_types_incident_id_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_data_types" ADD CONSTRAINT "incident_data_types_data_type_id_data_types_id_fk" FOREIGN KEY ("data_type_id") REFERENCES "public"."data_types"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_media" ADD CONSTRAINT "incident_media_incident_id_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_regulator_links" ADD CONSTRAINT "incident_regulator_links_incident_id_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_regulator_links" ADD CONSTRAINT "incident_regulator_links_raw_feed_item_id_raw_feed_items_id_fk" FOREIGN KEY ("raw_feed_item_id") REFERENCES "public"."raw_feed_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_sources" ADD CONSTRAINT "incident_sources_incident_id_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_sources" ADD CONSTRAINT "incident_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_tags" ADD CONSTRAINT "incident_tags_incident_id_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_tags" ADD CONSTRAINT "incident_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incident_updates" ADD CONSTRAINT "incident_updates_incident_id_incidents_id_fk" FOREIGN KEY ("incident_id") REFERENCES "public"."incidents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_threat_actor_id_threat_actors_id_fk" FOREIGN KEY ("threat_actor_id") REFERENCES "public"."threat_actors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingestion_runs" ADD CONSTRAINT "ingestion_runs_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "raw_feed_items" ADD CONSTRAINT "raw_feed_items_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "alert_subscriptions_email_idx" ON "alert_subscriptions" USING btree ("email");--> statement-breakpoint
CREATE INDEX "alert_subscriptions_status_idx" ON "alert_subscriptions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "alert_subscriptions_confirm_idx" ON "alert_subscriptions" USING btree ("confirm_token_hash");--> statement-breakpoint
CREATE INDEX "audit_logs_created_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "data_types_slug_idx" ON "data_types" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "data_types_category_idx" ON "data_types" USING btree ("category");--> statement-breakpoint
CREATE INDEX "incident_media_incident_idx" ON "incident_media" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_regulator_links_incident_idx" ON "incident_regulator_links" USING btree ("incident_id");--> statement-breakpoint
CREATE UNIQUE INDEX "incident_regulator_links_pair_idx" ON "incident_regulator_links" USING btree ("incident_id","raw_feed_item_id");--> statement-breakpoint
CREATE INDEX "incident_sources_incident_idx" ON "incident_sources" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_updates_incident_idx" ON "incident_updates" USING btree ("incident_id");--> statement-breakpoint
CREATE INDEX "incident_updates_published_idx" ON "incident_updates" USING btree ("published_at");--> statement-breakpoint
CREATE UNIQUE INDEX "incidents_slug_idx" ON "incidents" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "incidents_status_idx" ON "incidents" USING btree ("status");--> statement-breakpoint
CREATE INDEX "incidents_type_idx" ON "incidents" USING btree ("incident_type");--> statement-breakpoint
CREATE INDEX "incidents_published_idx" ON "incidents" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "incidents_province_idx" ON "incidents" USING btree ("province");--> statement-breakpoint
CREATE INDEX "incidents_people_impacted_idx" ON "incidents" USING btree ("people_impacted");--> statement-breakpoint
CREATE INDEX "incidents_claim_confidence_idx" ON "incidents" USING btree ("claim_confidence");--> statement-breakpoint
CREATE INDEX "ingestion_runs_source_idx" ON "ingestion_runs" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "ingestion_runs_started_idx" ON "ingestion_runs" USING btree ("started_at");--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_slug_idx" ON "organizations" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "organizations_sector_idx" ON "organizations" USING btree ("sector");--> statement-breakpoint
CREATE INDEX "organizations_parent_country_idx" ON "organizations" USING btree ("parent_country");--> statement-breakpoint
CREATE UNIQUE INDEX "raw_items_source_external_idx" ON "raw_feed_items" USING btree ("source_id","external_id");--> statement-breakpoint
CREATE INDEX "raw_items_canonical_idx" ON "raw_feed_items" USING btree ("canonical_url");--> statement-breakpoint
CREATE INDEX "raw_items_hash_idx" ON "raw_feed_items" USING btree ("content_hash");--> statement-breakpoint
CREATE INDEX "raw_items_status_idx" ON "raw_feed_items" USING btree ("status");--> statement-breakpoint
CREATE INDEX "raw_items_discovered_idx" ON "raw_feed_items" USING btree ("discovered_at");--> statement-breakpoint
CREATE UNIQUE INDEX "sources_slug_idx" ON "sources" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "sources_enabled_idx" ON "sources" USING btree ("enabled");--> statement-breakpoint
CREATE UNIQUE INDEX "tags_slug_idx" ON "tags" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "threat_actors_slug_idx" ON "threat_actors" USING btree ("slug");