// Shared helpers for the www.gjdrb.com Pages Functions (2026-12-11, replaces jiba.cu.ma PHP: dl/get.php, stock/d/t.php+g.php).
// One secret env var GJD_DATA_KEY (Pages project → Settings → Variables and Secrets, type Secret). Everything is derived from it:
//   enc  = HKDF(key, "enc")   AES-256-GCM key for the private blobs in /_d/
//   name = HKDF(key, "name")  HMAC key → unguessable blob paths  /_d/<hex32>.bin = HMAC(name, logical)[:32]
//   tok  = HKDF(key, "tok")   HMAC key for the stock-query short-lived tokens
// Blob format: nonce(12) | AES-GCM ciphertext+tag, AAD = logical name. Written by tools/cf/cfdata.mjs (same derivation).
const te = new TextEncoder();
const SALT = te.encode("gjdrb-cf-v1");
let K = null, Kraw = null;

export async function keys(env) {
  const raw = env && env.GJD_DATA_KEY;
  if (!raw || raw.length < 16) throw new Error("GJD_DATA_KEY missing");
  if (K && Kraw === raw) return K;
  const ikm = await crypto.subtle.importKey("raw", te.encode(raw), "HKDF", false, ["deriveKey"]);
  const d = (info, alg, use) => crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: SALT, info: te.encode(info) }, ikm, alg, false, use);
  K = {
    enc: await d("enc", { name: "AES-GCM", length: 256 }, ["decrypt"]),
    name: await d("name", { name: "HMAC", hash: "SHA-256", length: 256 }, ["sign"]),
    tok: await d("tok", { name: "HMAC", hash: "SHA-256", length: 256 }, ["sign"]),
  };
  Kraw = raw;
  return K;
}

export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
export async function hmacHex(key, s) { return hex(await crypto.subtle.sign("HMAC", key, te.encode(s))); }
export async function sha256Hex(s) { return hex(await crypto.subtle.digest("SHA-256", te.encode(s))); }

// Equal-length string compare without early exit.
export function safeEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const cache = new Map(); // logical -> {t, v}  (per isolate; blobs only change with a deploy)
// Read + decrypt one private blob. Returns Uint8Array or null (missing / wrong key / tampered).
export async function blob(ctx, logical, ttlMs = 300000) {
  const c = cache.get(logical);
  if (c && Date.now() - c.t < ttlMs) return c.v;
  const k = await keys(ctx.env);
  const path = "/_d/" + (await hmacHex(k.name, logical)).slice(0, 32) + ".bin";
  const r = await ctx.env.ASSETS.fetch(new URL(path, ctx.request.url));
  let v = null;
  if (r.ok) {
    const b = new Uint8Array(await r.arrayBuffer());
    if (b.length > 28) {
      try {
        v = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12), additionalData: te.encode(logical) }, k.enc, b.subarray(12)));
      } catch (e) { v = null; }
    }
  }
  if (v && v.length < 4e6) cache.set(logical, { t: Date.now(), v });   // don't pin the 2 MB xlsx forever across logical names
  return v;
}

export function clientIp(request) { return (request.headers.get("CF-Connecting-IP") || "").slice(0, 64); }

// Best-effort counters (per isolate, no storage): a Cloudflare isolate serves many requests from one data centre, so this
// catches bursts from one client, but it is not a global count. See README in cf/.
const ctr = new Map();
export function bump(key, windowMs, limit) {
  const now = Date.now();
  let e = ctr.get(key);
  if (!e || now - e.t0 > windowMs) { e = { t0: now, n: 0 }; ctr.set(key, e); }
  e.n++;
  if (ctr.size > 5000) for (const [k, x] of ctr) if (now - x.t0 > windowMs) ctr.delete(k);
  return e.n <= limit;
}

// CST (UTC+8) helpers
export function cst(d = new Date()) {
  const x = new Date(d.getTime() + 8 * 3600e3).toISOString();
  return { day: x.slice(0, 10), month: x.slice(0, 7), stamp: x.slice(0, 10) + " " + x.slice(11, 16), ym: x.slice(0, 4) + x.slice(5, 7), ts: x.slice(0, 10) + " " + x.slice(11, 19) };
}
