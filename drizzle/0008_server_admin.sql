CREATE TABLE "server_admin" (
	"user_id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "server_admin" ADD CONSTRAINT "server_admin_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- On servers that already have accounts, the first one becomes the server admin.
INSERT INTO "server_admin" ("user_id") SELECT "id" FROM "user" ORDER BY "created_at" LIMIT 1;
