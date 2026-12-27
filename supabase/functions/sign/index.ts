import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: ok } = await db.rpc("is_admin");
  if (ok !== true) return new Response("forbidden", { status: 403, headers: cors });
  const timestamp = Math.floor(Date.now() / 1000);
  const text = `timestamp=${timestamp}${Deno.env.get("CLOUDINARY_API_SECRET")}`;
  const hash = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
  const signature = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return Response.json({ timestamp, signature, key: Deno.env.get("CLOUDINARY_API_KEY"),
    cloud: Deno.env.get("CLOUDINARY_CLOUD_NAME") }, { headers: cors });
});
