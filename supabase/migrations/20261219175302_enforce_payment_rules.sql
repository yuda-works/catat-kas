
-- ==========================================
-- CATATKAS: PAYMENT RULES
-- ==========================================

-- 1. Automatically update records.updated_at

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_records_updated_at
BEFORE UPDATE ON public.records
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- 2. Remove direct INSERT and UPDATE access
-- Payments must be created through the RPC.

DROP POLICY IF EXISTS "Users can insert own payments"
ON public.payments;

DROP POLICY IF EXISTS "Users can update own payments"
ON public.payments;

REVOKE INSERT, UPDATE
ON TABLE public.payments
FROM anon, authenticated;


-- 3. Create secure payment function

CREATE OR REPLACE FUNCTION public.create_payment(
  p_record_id uuid,
  p_amount numeric,
  p_payment_date date DEFAULT CURRENT_DATE,
  p_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid;
  v_record_id uuid;
  v_total_amount numeric(15,2);
  v_paid_amount numeric(15,2);
  v_payment_id uuid;
BEGIN
  -- Verify authenticated user
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Validate payment amount
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Payment amount must be greater than zero';
  END IF;

  -- Lock the user's record to prevent concurrent overpayment
  SELECT r.id, r.total_amount
  INTO v_record_id, v_total_amount
  FROM public.records AS r
  WHERE r.id = p_record_id
    AND r.user_id = v_user_id
  FOR UPDATE;

  IF v_record_id IS NULL THEN
    RAISE EXCEPTION 'Record not found';
  END IF;

  -- Calculate existing payments
  SELECT COALESCE(SUM(p.amount), 0)
  INTO v_paid_amount
  FROM public.payments AS p
  WHERE p.record_id = v_record_id
    AND p.user_id = v_user_id;

  -- Reject payment exceeding remaining balance
  IF p_amount > (v_total_amount - v_paid_amount) THEN
    RAISE EXCEPTION 'Payment exceeds remaining balance';
  END IF;

  -- Insert payment
  INSERT INTO public.payments (
    record_id,
    user_id,
    amount,
    payment_date,
    notes
  )
  VALUES (
    v_record_id,
    v_user_id,
    p_amount,
    COALESCE(p_payment_date, CURRENT_DATE),
    p_notes
  )
  RETURNING id INTO v_payment_id;

  RETURN v_payment_id;
END;
$$;


-- 4. Restrict RPC execution

REVOKE ALL
ON FUNCTION public.create_payment(uuid, numeric, date, text)
FROM PUBLIC, anon;

GRANT EXECUTE
ON FUNCTION public.create_payment(uuid, numeric, date, text)
TO authenticated;
