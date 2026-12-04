CREATE TYPE "public"."article_category" AS ENUM('cafe', 'cacao', 'metodos', 'recetas', 'mitos');--> statement-breakpoint
CREATE TYPE "public"."article_status" AS ENUM('borrador', 'publicado');--> statement-breakpoint
CREATE TABLE "articles" (
	"id" text PRIMARY KEY NOT NULL,
	"category" "article_category" NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"cover" text,
	"cover_is_ai" boolean DEFAULT false NOT NULL,
	"video" text,
	"body" text NOT NULL,
	"related_products" text[] DEFAULT '{}'::text[] NOT NULL,
	"sources" text[] DEFAULT '{}'::text[] NOT NULL,
	"status" "article_status" DEFAULT 'borrador' NOT NULL,
	"needs_review" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
