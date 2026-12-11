// /guojiadui/stock/d/t.php — issue a short-lived token (30 min, bound to the client's IP net). Same-site requests only.
import { sameSite, rate, deny, headers, preflight, tokenNew, TTL } from "./_gate.js";
import { clientIp } from "../../../_lib/gjd.js";

export const onRequestOptions = ({ request }) => preflight(request);
async function handle({ request, env }) {
  if (!sameSite(request)) return deny(request, 403, "forbidden");
  if (!rate(request, "t")) return deny(request, 429, "too many requests");
  const t = await tokenNew(env, clientIp(request));
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return new Response(JSON.stringify({ t }), { headers: headers(request, {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "Set-Cookie": `jbt=${t}; Max-Age=${TTL}; Path=/guojiadui/stock/d/; HttpOnly; SameSite=Strict${secure}` }) });
}
export const onRequestGet = handle;
export const onRequestPost = handle;
