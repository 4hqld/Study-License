CREATE TABLE "attempts" (
	"id" serial PRIMARY KEY NOT NULL,
	"cert_id" integer NOT NULL,
	"client_id" text NOT NULL,
	"total" integer NOT NULL,
	"correct" integer NOT NULL,
	"score" integer NOT NULL,
	"duration_sec" integer DEFAULT 0 NOT NULL,
	"answers" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"short_name" text,
	"category" text NOT NULL,
	"field" text NOT NULL,
	"issuer" text NOT NULL,
	"description" text NOT NULL,
	"subjects" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"eligibility" text,
	"pass_criteria" text,
	"fee" text,
	"official_url" text,
	"difficulty" integer DEFAULT 3 NOT NULL,
	CONSTRAINT "certifications_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" serial PRIMARY KEY NOT NULL,
	"cert_id" integer NOT NULL,
	"subject" text NOT NULL,
	"question" text NOT NULL,
	"choices" jsonb NOT NULL,
	"answer" integer NOT NULL,
	"explanation" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "schedules" (
	"id" serial PRIMARY KEY NOT NULL,
	"cert_id" integer NOT NULL,
	"year" integer NOT NULL,
	"round" text NOT NULL,
	"stage" text NOT NULL,
	"reg_start" date,
	"reg_end" date,
	"exam_start" date,
	"exam_end" date,
	"result_date" date,
	"note" text
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_cert_id_certifications_id_fk" FOREIGN KEY ("cert_id") REFERENCES "public"."certifications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_cert_id_certifications_id_fk" FOREIGN KEY ("cert_id") REFERENCES "public"."certifications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_cert_id_certifications_id_fk" FOREIGN KEY ("cert_id") REFERENCES "public"."certifications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attempts_client_idx" ON "attempts" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "questions_cert_idx" ON "questions" USING btree ("cert_id");--> statement-breakpoint
CREATE INDEX "schedules_cert_idx" ON "schedules" USING btree ("cert_id");