import "server-only";

import { createHmac } from "node:crypto";

export function createSessionToken() {
  const secret = process.env.AUTH_SESSION_SECRET;

  if (!secret) {
    throw new Error("AUTH_SESSION_SECRET belum dikonfigurasi.");
  }

  return createHmac("sha256", secret)
    .update("catat-kas-session")
    .digest("hex");
}