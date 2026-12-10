ALTER TABLE "payments" ADD COLUMN "ai_amount_cents" integer;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "ai_paid_at" text;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "ai_payee" text;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "ai_bank" text;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "ai_note" text;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "reviewed_by" uuid;--> statement-breakpoint
ALTER TABLE "staff_users" ADD COLUMN "can_verify_payments" boolean DEFAULT false NOT NULL;