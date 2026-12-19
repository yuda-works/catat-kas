SET local check_function_bodies = off;

CREATE TABLE "public"."payments" (
  "id"           uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "record_id"    uuid                     NOT NULL,
  "amount"       numeric(15,2)            NOT NULL,
  "payment_date" date                     NOT NULL DEFAULT CURRENT_DATE,
  "notes"        text,
  "created_at"   timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "payments_amount_check" CHECK ((amount > (0)::numeric)),
  CONSTRAINT "payments_pkey" PRIMARY KEY (id),
  "user_id"      uuid                     NOT NULL DEFAULT auth.uid()
);

ALTER TABLE "public"."payments"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."people" (
  "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "name"       text                     NOT NULL,
  "phone"      text,
  "notes"      text,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "people_pkey" PRIMARY KEY (id),
  "user_id"    uuid                     NOT NULL DEFAULT auth.uid(),
  CONSTRAINT "people_id_user_id_key" UNIQUE (id, user_id)
);

ALTER TABLE "public"."people"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."records" (
  "id"               uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "person_id"        uuid                     NOT NULL,
  "type"             text                     NOT NULL,
  "title"            text                     NOT NULL,
  "total_amount"     numeric(15,2)            NOT NULL,
  "transaction_date" date                     NOT NULL DEFAULT CURRENT_DATE,
  "due_date"         date,
  "notes"            text,
  "created_at"       timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at"       timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "records_pkey" PRIMARY KEY (id),
  CONSTRAINT "records_total_amount_check" CHECK ((total_amount > (0)::numeric)),
  CONSTRAINT "records_type_check" CHECK ((type = ANY (ARRAY['debt'::text, 'receivable'::text]))),
  "user_id"          uuid                     NOT NULL DEFAULT auth.uid(),
  CONSTRAINT "records_id_user_id_key" UNIQUE (id, user_id)
);

ALTER TABLE "public"."records"
  ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.rls_auto_enable()
  RETURNS event_trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'pg_catalog'
  AS $function$
DECLARE
  cmd record;
  tbl name;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        SELECT c.relname INTO tbl FROM pg_catalog.pg_class c WHERE c.oid = cmd.objid;
        EXECUTE format('alter table if exists %I.%I enable row level security', cmd.schema_name, tbl);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$;

CREATE INDEX payments_record_id_idx ON public.payments USING btree (record_id);

CREATE INDEX records_due_date_idx ON public.records USING btree (due_date);

CREATE INDEX records_person_id_idx ON public.records USING btree (person_id);

CREATE EVENT TRIGGER "ensure_rls"
  ON ddl_command_end
  WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  EXECUTE FUNCTION "public"."rls_auto_enable"();

GRANT EXECUTE ON FUNCTION "public"."rls_auto_enable"() TO PUBLIC, "anon", "authenticated";

REVOKE ALL ON FUNCTION "public"."rls_auto_enable"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."rls_auto_enable"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."rls_auto_enable"() TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."payments" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."payments" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."payments" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."payments" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."people" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."people" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."people" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."people" TO "service_role";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."records" TO "anon", "authenticated";

REVOKE ALL ON TABLE "public"."records" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."records" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."records" TO "service_role";

ALTER TABLE "public"."payments"
  ADD CONSTRAINT "payments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX payments_user_id_idx ON public.payments USING btree (user_id);

CREATE POLICY "Users can delete own payments" ON "public"."payments"
  FOR DELETE
  TO "authenticated"
  USING ((auth.uid() = user_id));

CREATE POLICY "Users can insert own payments" ON "public"."payments"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can update own payments" ON "public"."payments"
  FOR UPDATE
  TO "authenticated"
  USING ((auth.uid() = user_id))
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can view own payments" ON "public"."payments"
  FOR SELECT
  TO "authenticated"
  USING ((auth.uid() = user_id));

ALTER TABLE "public"."people"
  ADD CONSTRAINT "people_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX people_user_id_idx ON public.people USING btree (user_id);

CREATE POLICY "Users can delete own people" ON "public"."people"
  FOR DELETE
  TO "authenticated"
  USING ((auth.uid() = user_id));

CREATE POLICY "Users can insert own people" ON "public"."people"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can update own people" ON "public"."people"
  FOR UPDATE
  TO "authenticated"
  USING ((auth.uid() = user_id))
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can view own people" ON "public"."people"
  FOR SELECT
  TO "authenticated"
  USING ((auth.uid() = user_id));

ALTER TABLE "public"."payments"
  ADD CONSTRAINT "payments_record_owner_fk" FOREIGN KEY (record_id, user_id) REFERENCES public.records(id, user_id);

ALTER TABLE "public"."records"
  ADD CONSTRAINT "records_person_owner_fk" FOREIGN KEY (person_id, user_id) REFERENCES public.people(id, user_id);

ALTER TABLE "public"."records"
  ADD CONSTRAINT "records_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX records_user_id_idx ON public.records USING btree (user_id);

CREATE POLICY "Users can delete own records" ON "public"."records"
  FOR DELETE
  TO "authenticated"
  USING ((auth.uid() = user_id));

CREATE POLICY "Users can insert own records" ON "public"."records"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can update own records" ON "public"."records"
  FOR UPDATE
  TO "authenticated"
  USING ((auth.uid() = user_id))
  WITH CHECK ((auth.uid() = user_id));

CREATE POLICY "Users can view own records" ON "public"."records"
  FOR SELECT
  TO "authenticated"
  USING ((auth.uid() = user_id));

