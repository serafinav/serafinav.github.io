// /guojiadui/stock/d/g.php?f=<16 hex> — one data piece (deflate-raw + xorshift, decoded by stock/assets/jbd.js), stored
// AES-GCM-encrypted as blob "stockd/<id>". Needs: same-site Referer + valid token (X-JB-T header or jbt cookie) + not over limit.
// Decoy ids (never requested by the real front end) → 404 and a log line (the .ma honeypot ban has no equivalent here).
import { sameSite, rate, deny, headers, preflight, tokenOk, DECOYS } from "./_gate.js";
import { blob, clientIp } from "../../../_lib/gjd.js";

export const onRequestOptions = ({ request }) => preflight(request);
function cookie(request, name) {
  const m = new RegExp("(?:^|;\\s*)" + name + "=([^;]*)").exec(request.headers.get("Cookie") || ""); return m ? m[1] : "";
}
export async function onRequestGet(ctx) {
  const { request, env } = ctx; const ip = clientIp(request);
  const f = new URL(request.url).searchParams.get("f") || "";
  if (!/^[a-f0-9]{16}$/.test(f)) return deny(request, 404, "not found");
  if (DECOYS.includes(f)) { console.log(JSON.stringify({ stockd: "decoy", f, ip, ua: (request.headers.get("User-Agent") || "").slice(0, 160) })); return deny(request, 404, "not found"); }
  if (!sameSite(request)) return deny(request, 403, "forbidden");
  const t = request.headers.get("X-JB-T") || cookie(request, "jbt");
  if (!(await tokenOk(env, t, ip))) return deny(request, 401, "token");
  if (!rate(request, "g")) return deny(request, 429, "too many requests");
  const b = await blob(ctx, "stockd/" + f, 600000);
  if (!b) return deny(request, 404, "not found");
  return new Response(b, { headers: headers(request, { "Content-Type": "application/octet-stream", "Cache-Control": "private, max-age=3600", "Content-Length": String(b.length) }) });
}
