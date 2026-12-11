// /guojiadui/dl/get.php on www.gjdrb.com — port of jiba.cu.ma guojiadui/dl/get.php (2026-12-06) to a Pages Function.
//   GET get.php?t=<24 hex>        landing page (link scanners usually stop here)
//   GET get.php?t=<24 hex>&dl=1   the xlsx with the subscriber's email patched into the GJDWM1/GJDWM2 placeholders
//   GET get.php?health=1          {"ok":true,"xlsx_month":"YYYY-MM","tokens":true} (no personal data; used by newsletter/send.py)
// Data: encrypted blobs "tokens.json" {sha256(token): {e, r}} and "gjd-base.xlsx" (see cf/lib/gjd.js, tools/cf/cfdata.mjs).
// No storage: the 10/day limit is best-effort per isolate; the log goes to console (Pages → Functions → Real-time logs).
import { blob, sha256Hex, clientIp, bump, cst } from "../../_lib/gjd.js";

const MAX_PER_DAY = 10;
const WM_LEN = 200;
const SITE = "https://www.gjdrb.com";
const SUBSCRIBE = SITE + "/meigu/subscribe.html";
const HDR = { "X-Robots-Tag": "noindex, nofollow, noarchive", "Cache-Control": "no-store, private", "Referrer-Policy": "no-referrer" };
const te = new TextEncoder();

function log(request, row) {
  console.log(JSON.stringify({ ts: cst().ts, ip: clientIp(request), ua: (request.headers.get("User-Agent") || "").slice(0, 160), ...row }));
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function html(status, body) { return new Response(body, { status, headers: { ...HDR, "Content-Type": "text/html; charset=utf-8" } }); }
function notFound() {
  return html(404, '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>404</title>'
    + '<p style="font:16px sans-serif;margin:40px">链接无效或已失效。订阅者请使用最新一期邮件里的下载链接；还没订阅？<a href="' + SUBSCRIBE + '">订阅日报</a></p>');
}

// XML-escaped, exactly WM_LEN UTF-8 bytes (space padded, truncated on a character boundary)
function wmText(s) {
  const x = (v) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  let chars = [...s], b = te.encode(x(s));
  while (b.length > WM_LEN) { chars.pop(); b = te.encode(x(chars.join(""))); }
  const out = new Uint8Array(WM_LEN).fill(0x20); out.set(b); return out;
}

let CRC = null;
function crc32(u) {
  if (!CRC) { CRC = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
  let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function indexOf(hay, needle, from, to) {
  const n0 = needle[0], L = needle.length;
  outer: for (let i = from; i <= to - L; i++) { if (hay[i] !== n0) continue; for (let j = 1; j < L; j++) if (hay[i + j] !== needle[j]) continue outer; return i; }
  return -1;
}
// Patch fixed-width placeholders inside STORED zip entries and fix their CRCs (same as get.php patch_xlsx). Returns a new array or null.
function patchXlsx(src, repl) {
  const z = new Uint8Array(src); const dv = new DataView(z.buffer);
  let eocd = -1; for (let i = z.length - 22; i >= Math.max(0, z.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return null;
  const entries = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); let done = 0;
  for (let i = 0; i < entries; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) return null;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const n = dv.getUint16(p + 28, true), x = dv.getUint16(p + 30, true), k = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
    if (method === 0) {
      const doff = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true), end = doff + csize;
      let changed = false;
      for (const [from, to] of repl) { let at = doff; while ((at = indexOf(z, from, at, end)) >= 0) { z.set(to, at); at += from.length; changed = true; } }
      if (changed) { const c = crc32(z.subarray(doff, end)); dv.setUint32(lho + 14, c, true); dv.setUint32(p + 16, c, true); done++; }
    }
    p += 46 + n + x + k;
  }
  return done >= 1 ? z : null;
}

export async function onRequestGet(ctx) {
  const { request } = ctx; const u = new URL(request.url);
  if (u.searchParams.has("health")) {
    let meta = {}; try { const r = await ctx.env.ASSETS.fetch(new URL("/_d/meta.json", request.url)); if (r.ok) meta = await r.json(); } catch (e) {}
    let tokens = false; try { tokens = !!(await blob(ctx, "tokens.json")); } catch (e) {}
    return new Response(JSON.stringify({ ok: tokens && !!meta.xlsx_month, xlsx_month: meta.xlsx_month || null, tokens }),
      { headers: { ...HDR, "Content-Type": "application/json; charset=utf-8" } });
  }
  const t = u.searchParams.get("t") || "";
  if (!/^[a-f0-9]{24}$/.test(t)) { if (t) log(request, { st: "bad" }); return notFound(); }
  const h = await sha256Hex(t);
  let map = null;
  try { const b = await blob(ctx, "tokens.json"); map = b ? JSON.parse(new TextDecoder().decode(b)) : null; } catch (e) { log(request, { st: "tokens_err", err: String(e && e.message) }); }
  const ent = map && Object.prototype.hasOwnProperty.call(map, h) ? map[h] : null;
  if (!ent || ent.r || !ent.e) { log(request, { h: h.slice(0, 12), st: map ? (ent ? "revoked" : "unknown") : "no_map" }); return notFound(); }
  const email = String(ent.e);

  if (!u.searchParams.has("dl")) {
    log(request, { h: h.slice(0, 12), e: email, st: "page" });
    const masked = email.replace(/^(.{2}).*(@.*)$/u, "$1***$2");
    return html(200, '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta name="robots" content="noindex,nofollow"><title>订阅者福利 · 历史数据 Excel</title></head>'
      + '<body style="font:16px/1.7 -apple-system,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;max-width:560px;margin:40px auto;padding:0 16px;color:#222">'
      + '<h2 style="margin:0 0 8px">国家队历年逐日持仓 + 美股 CAPE 历史数据</h2>'
      + '<p style="margin:0 0 16px;color:#555">订阅者专属下载 · 每月初更新 · 约 2 MB</p>'
      + '<p><a href="' + esc("get.php?t=" + t + "&dl=1") + '" style="display:inline-block;background:#c0392b;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600">下载 Excel</a></p>'
      + '<p style="font-size:13px;color:#888">此链接与文件均与你的订阅邮箱 ' + esc(masked) + ' 绑定（文件内含水印），请勿公开转发；每天最多下载 ' + MAX_PER_DAY + ' 次。</p>'
      + '<p style="font-size:13px"><a href="' + SITE + '/guojiadui/">返回国家队持仓跟踪</a></p></body></html>');
  }

  const now = cst();
  if (!bump("dl:" + h + ":" + now.day, 86400e3, MAX_PER_DAY)) {
    log(request, { h: h.slice(0, 12), e: email, st: "rate_limited" });
    return new Response(`今天的下载次数已用完（每天 ${MAX_PER_DAY} 次），请明天再试。`, { status: 429, headers: { ...HDR, "Content-Type": "text/plain; charset=utf-8", "Retry-After": "3600" } });
  }
  const base = await blob(ctx, "gjd-base.xlsx");
  if (!base) { log(request, { h: h.slice(0, 12), e: email, st: "no_base" }); return new Response("temporarily unavailable", { status: 503, headers: HDR }); }
  const id = h.slice(0, 8);
  const ph = (n) => te.encode("GJDWM" + n + "_".repeat(WM_LEN - 6));
  const out = patchXlsx(base, [
    [ph(1), wmText(`${email}（订阅者专属，下载于 ${now.stamp} 北京时间，编号 ${id}，请勿转发）`)],
    [ph(2), wmText(`Licensed to ${email} | ${now.stamp} CST | id ${id} | gjdrb.com`)],
  ]);
  if (!out) { log(request, { h: h.slice(0, 12), e: email, st: "patch_failed" }); return new Response("temporarily unavailable", { status: 503, headers: HDR }); }
  log(request, { h: h.slice(0, 12), e: email, st: "ok", bytes: out.length });
  return new Response(out, { headers: { ...HDR, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": `attachment; filename="guojiadui-history-${now.ym}.xlsx"`, "Content-Length": String(out.length) } });
}
