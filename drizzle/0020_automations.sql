CREATE TABLE "automation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"board_id" uuid NOT NULL,
	"trigger" jsonb NOT NULL,
	"actions" jsonb NOT NULL,
	"is_on" boolean DEFAULT true NOT NULL,
	"active_from" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "automation_run" (
	"automation_id" uuid NOT NULL,
	"card_id" uuid NOT NULL,
	"due_date" date NOT NULL,
	CONSTRAINT "automation_run_automation_id_card_id_due_date_pk" PRIMARY KEY("automation_id","card_id","due_date")
);
--> statement-breakpoint
ALTER TABLE "activity" ADD COLUMN "is_automatic" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "server_settings" ADD COLUMN "time_zone" text;--> statement-breakpoint
ALTER TABLE "automation" ADD CONSTRAINT "automation_board_id_board_id_fk" FOREIGN KEY ("board_id") REFERENCES "public"."board"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_run" ADD CONSTRAINT "automation_run_automation_id_automation_id_fk" FOREIGN KEY ("automation_id") REFERENCES "public"."automation"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_run" ADD CONSTRAINT "automation_run_card_id_card_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."card"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "automation_board_id_index" ON "automation" USING btree ("board_id");--> statement-breakpoint
CREATE INDEX "automation_run_card_id_index" ON "automation_run" USING btree ("card_id");