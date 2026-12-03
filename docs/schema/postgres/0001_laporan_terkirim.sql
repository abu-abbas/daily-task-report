CREATE TABLE "laporan_terkirim" (
	"user_id" integer NOT NULL,
	"bulan" text NOT NULL,
	"file_path" text NOT NULL,
	"dikirim_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "laporan_terkirim_user_id_bulan_pk" PRIMARY KEY("user_id","bulan")
);
--> statement-breakpoint
ALTER TABLE "laporan_terkirim" ADD CONSTRAINT "laporan_terkirim_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;