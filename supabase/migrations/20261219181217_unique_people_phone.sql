CREATE UNIQUE INDEX people_user_phone_unique
ON public.people (user_id, phone)
WHERE phone IS NOT NULL;