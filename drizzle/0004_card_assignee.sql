ALTER TABLE "card" ADD COLUMN "assignee_id" text;--> statement-breakpoint
ALTER TABLE "card" ADD CONSTRAINT "card_assignee_id_user_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "card_assignee_id_index" ON "card" USING btree ("assignee_id");