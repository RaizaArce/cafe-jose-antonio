CREATE TYPE "public"."doc_type" AS ENUM('boleta', 'factura');--> statement-breakpoint
CREATE TYPE "public"."product_kind" AS ENUM('cafe', 'cacao', 'regalo');--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" "product_kind" NOT NULL,
	"name" text NOT NULL,
	"price_cents" integer NOT NULL,
	"image" text,
	"options" text[],
	"available" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipping_zones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"delivery" "delivery_method" NOT NULL,
	"name" text NOT NULL,
	"cents" integer NOT NULL,
	"eta" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "doc_type" "doc_type" DEFAULT 'boleta' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "doc_number" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "business_name" text;