ALTER TABLE "project_member" ADD COLUMN "position" text COLLATE "C";--> statement-breakpoint
ALTER TABLE "project_member" ADD COLUMN "is_favorite" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Everyone starts with the order they had: by name. These are the keys that the fractional-indexing
-- library makes for a new list: a0 to az, then b00 to bzz.
WITH "digits" AS (
	SELECT '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' AS "d"
), "ordered" AS (
	SELECT "m"."project_id", "m"."user_id",
		(row_number() OVER (PARTITION BY "m"."user_id" ORDER BY lower("p"."name"), "p"."id") - 1)::int AS "n"
	FROM "project_member" "m" JOIN "project" "p" ON "p"."id" = "m"."project_id"
)
UPDATE "project_member" SET "position" = CASE
	WHEN "n" < 62 THEN 'a' || substr("d", "n" + 1, 1)
	ELSE 'b' || substr("d", ("n" - 62) / 62 + 1, 1) || substr("d", ("n" - 62) % 62 + 1, 1)
END
FROM "ordered", "digits"
WHERE "project_member"."project_id" = "ordered"."project_id" AND "project_member"."user_id" = "ordered"."user_id";--> statement-breakpoint
ALTER TABLE "project_member" ALTER COLUMN "position" SET NOT NULL;
