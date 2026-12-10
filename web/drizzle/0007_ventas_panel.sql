ALTER TYPE "public"."order_source" ADD VALUE 'tienda';--> statement-breakpoint
ALTER TYPE "public"."order_source" ADD VALUE 'whatsapp';--> statement-breakpoint
ALTER TYPE "public"."payment_method" ADD VALUE 'efectivo';--> statement-breakpoint
ALTER TYPE "public"."payment_method" ADD VALUE 'pos';--> statement-breakpoint
ALTER TYPE "public"."payment_method" ADD VALUE 'transferencia';--> statement-breakpoint
ALTER TABLE "order_items" ADD COLUMN "presentation_id" uuid;--> statement-breakpoint
ALTER TABLE "order_items" ADD COLUMN "presentation" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "discount_cents" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "staff_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "stock_applied" boolean DEFAULT false NOT NULL;