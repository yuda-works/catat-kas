ALTER TABLE public.records ADD COLUMN deleted_at timestamptz;
ALTER TABLE public.payments ADD COLUMN deleted_at timestamptz;

CREATE OR REPLACE FUNCTION public.check_record_lifecycle()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE paid numeric;
BEGIN
  IF OLD.deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Record is deleted';
  END IF;
  IF NEW.total_amount IS DISTINCT FROM OLD.total_amount THEN
    SELECT coalesce(sum(amount), 0) INTO paid FROM public.payments
      WHERE record_id = OLD.id AND user_id = OLD.user_id AND deleted_at IS NULL;
    IF paid >= OLD.total_amount THEN
      RAISE EXCEPTION 'Paid record amount is locked';
    END IF;
    IF NEW.total_amount < paid THEN
      RAISE EXCEPTION 'Amount is below paid amount';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER check_record_lifecycle BEFORE UPDATE ON public.records
FOR EACH ROW EXECUTE FUNCTION public.check_record_lifecycle();

CREATE OR REPLACE FUNCTION public.create_payment(
  p_record_id uuid, p_amount numeric, p_payment_date date DEFAULT CURRENT_DATE,
  p_notes text DEFAULT NULL
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  owner_id uuid := auth.uid();
  total numeric;
  paid numeric;
  payment_id uuid;
BEGIN
  IF owner_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount <> trunc(p_amount) THEN
    RAISE EXCEPTION 'Payment amount must be greater than zero';
  END IF;
  SELECT total_amount INTO total FROM public.records
    WHERE id = p_record_id AND user_id = owner_id AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Record not found'; END IF;
  SELECT coalesce(sum(amount), 0) INTO paid FROM public.payments
    WHERE record_id = p_record_id AND user_id = owner_id AND deleted_at IS NULL;
  IF p_amount > total - paid THEN RAISE EXCEPTION 'Payment exceeds remaining balance'; END IF;
  INSERT INTO public.payments(record_id, user_id, amount, payment_date, notes)
    VALUES (p_record_id, owner_id, p_amount, coalesce(p_payment_date, CURRENT_DATE), p_notes)
    RETURNING id INTO payment_id;
  RETURN payment_id;
END;
$$;

CREATE FUNCTION public.delete_payment(p_payment_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE owner_id uuid := auth.uid(); record_id_value uuid;
BEGIN
  IF owner_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT record_id INTO record_id_value FROM public.payments
    WHERE id = p_payment_id AND user_id = owner_id AND deleted_at IS NULL;
  IF NOT FOUND THEN RETURN false; END IF;
  PERFORM 1 FROM public.records WHERE id = record_id_value AND user_id = owner_id
    AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  UPDATE public.payments SET deleted_at = now()
    WHERE id = p_payment_id AND user_id = owner_id AND deleted_at IS NULL;
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.delete_payment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_payment(uuid) TO authenticated;

-- Application deletions use timestamps so the original rows remain available.
REVOKE DELETE ON public.records, public.payments FROM anon, authenticated;
