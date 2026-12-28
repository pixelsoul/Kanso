ALTER TABLE "card" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "card" ADD COLUMN "restored_at" timestamp with time zone;