import { createClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { bindOwner } from "./record-owner";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://iofkxyljwemnnbwzcrke.supabase.co";

export async function requireRecordOwner(req: NextRequest, claimed: unknown) {
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!anon) return { ok: false as const, status: 503, error: "Auth is not configured." };
  const header = req.headers.get("authorization") || "";
  const token = /^Bearer\s+/i.test(header) ? header.replace(/^Bearer\s+/i, "").trim() : "";
  if (!token) return { ok: false as const, status: 401, error: "Sign in is required." };
  const authClient = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user?.id) return { ok: false as const, status: 401, error: "Sign in is required." };
  return bindOwner(data.user.id, claimed);
}
