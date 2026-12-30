ALTER TABLE "classes" ALTER COLUMN "starts_at" SET DATA TYPE timestamp (3) with time zone;--> statement-breakpoint
ALTER TABLE "classes" ALTER COLUMN "ends_at" SET DATA TYPE timestamp (3) with time zone;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_starts_at_finite" CHECK (isfinite("classes"."starts_at"));--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_ends_at_finite" CHECK (isfinite("classes"."ends_at"));--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_created_at_finite" CHECK (isfinite("classes"."created_at"));--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_updated_at_finite" CHECK (isfinite("classes"."updated_at"));