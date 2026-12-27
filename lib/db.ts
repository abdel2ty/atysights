import { createClient } from "@supabase/supabase-js";
export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export const LINKEDIN = "https://www.linkedin.com/in/abdel2ty";
export const opt = (u?: string) => u?.replace(/\/(image|video)\/upload\/(?!f_auto)/, (m) => m + "f_auto,q_auto/") ?? "";
export const lines = (s?: string) => (s ?? "").split("\n").filter(Boolean).map((l) => {
  const [a, b] = l.split("|").map((x) => x.trim());
  return b ? { title: a, url: b } : { title: "", url: a };
}).filter((x) => x.url.startsWith("https://"));
