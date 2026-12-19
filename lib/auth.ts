
import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function isAuthenticated() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  return !error && !!data?.claims;
}
