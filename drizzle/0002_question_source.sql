ALTER TABLE "questions" ADD COLUMN "source" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "external_id" text;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_external_id_unique" UNIQUE("external_id");