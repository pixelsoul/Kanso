ALTER TABLE "automation" ADD COLUMN "conditions" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "comment" ADD COLUMN "is_automatic" boolean DEFAULT false NOT NULL;