ALTER TABLE "board_column" ADD COLUMN "color" "label_color" DEFAULT 'gray' NOT NULL;--> statement-breakpoint
UPDATE "board_column" SET "color" = 'green' WHERE "is_done";
--> statement-breakpoint
UPDATE "board_column" SET "color" = (ARRAY['blue', 'amber', 'purple', 'pink', 'teal', 'orange', 'indigo', 'red'])[("place" - 1) % 8 + 1]::"label_color"
FROM (
	SELECT "id", row_number() OVER (PARTITION BY "board_id" ORDER BY "position") AS "place"
	FROM "board_column" WHERE NOT "is_done"
) AS "ordered"
WHERE "board_column"."id" = "ordered"."id";
