-- about_pages exists in schema.ts and the 0016/0017 snapshots but no earlier
-- migration created it. IF NOT EXISTS keeps this safe for databases where the
-- table was already created (e.g. via drizzle-kit push).
CREATE TABLE IF NOT EXISTS "about_pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "about_pages_slug_unique" UNIQUE("slug")
);
