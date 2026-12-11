// 国家队股票持仓 v2 · 历史数据门卫 — port of jiba.cu.ma guojiadui/stock/d/_lib.php to Pages Functions (2026-12-11).
// Token = "<exp>.<hmac32(exp|ip-net)>" (30 min, bound to the /24 (IPv4) or /48 (IPv6) of the client), signed with HKDF(GJD_DATA_KEY,"tok").
// Same-site: Referer host must be this host / gjdrb.com / www.gjdrb.com / gjdrb.pages.dev (+ preview subdomains);
// Sec-Fetch-Site "cross-site" is rejected outright. Rate limit: per-isolate counters (no storage) — see cf/README.md.
import { keys, hmacHex, safeEq, clientIp, bump } from "../../../_lib/gjd.js";

export const TTL = 1800, WIN = 600, LIM_G = 240, LIM_T = 60;
export const DECOYS = ["7dcb55e4bc2db5d6", "322f200eebe8c9b8", "b85bde472af327c6", "eaf915507226965a", "aa74969a60a94334", "baaa74c98eed3319"];
const ORIGINS = ["https://gjdrb.com", "https://www.gjdrb.com"];

export function ipNet(ip) { return ip.includes(":") ? ip.split(":").slice(0, 3).join(":") : ip.split(".").slice(0, 3).join("."); }
async function sign(env, exp, ip) { return (await hmacHex((await keys(env)).tok, exp + "|" + ipNet(ip))).slice(0, 32); }
export async function tokenNew(env, ip) { const exp = Math.floor(Date.now() / 1000) + TTL; return exp + "." + (await sign(env, exp, ip)); }
export async function tokenOk(env, t, ip) {
  const m = /^(\d{10})\.([a-f0-9]{32})$/.exec(t || ""); if (!m) return false;
  if (+m[1] < Date.now() / 1000) return false;
  return safeEq(await sign(env, m[1], ip), m[2]);
}
function okHost(h, self) {
  h = (h || "").toLowerCase();
  return h === self || h === "www." + self || "www." + h === self || h === "gjdrb.com" || h === "www.gjdrb.com"
    || h === "gjdrb.pages.dev" || h.endsWith(".gjdrb.pages.dev");
}
export function sameSite(request) {
  if ((request.headers.get("Sec-Fetch-Site") || "") === "cross-site") return false;
  const ref = request.headers.get("Referer") || ""; if (!ref) return false;
  let rh; try { rh = new URL(ref).hostname; } catch (e) { return false; }
  return okHost(rh, new URL(request.url).hostname.toLowerCase());
}
export function headers(request, extra = {}) {
  const h = { "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin", ...extra };
  const o = request.headers.get("Origin") || "";
  if (ORIGINS.includes(o)) Object.assign(h, { "Access-Control-Allow-Origin": o, "Vary": "Origin", "Access-Control-Allow-Headers": "X-JB-T, Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "86400", "Access-Control-Allow-Credentials": "true" });
  return h;
}
export function deny(request, code, msg) {
  const h = headers(request, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
  if (code === 429) h["Retry-After"] = String(WIN);
  return new Response(msg, { status: code, headers: h });
}
export function rate(request, kind) {
  const ip = clientIp(request); if (!ip) return true;
  const ok = bump(kind + ":" + ip, WIN * 1000, kind === "t" ? LIM_T : LIM_G);
  if (!ok) console.log(JSON.stringify({ stockd: "over-limit", kind, ip }));
  return ok;
}
export function preflight(request) { return new Response(null, { status: 204, headers: headers(request) }); }
