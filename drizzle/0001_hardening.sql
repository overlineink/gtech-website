CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"reset_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
DROP INDEX "status_sub_phone_zone";--> statement-breakpoint
CREATE UNIQUE INDEX "payments_one_pending_per_invoice" ON "payments" USING btree ("invoice_id") WHERE status = 'pending';--> statement-breakpoint
ALTER TABLE "status_subscribers" ADD CONSTRAINT "status_sub_phone_zone" UNIQUE NULLS NOT DISTINCT("phone","zone_id");