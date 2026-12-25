import crypto from "crypto";
import { cookies } from "next/headers";

// PINs are hashed with scrypt + per-user salt, same as passwords were.
export function hashPin(pin) { return hashSecret(pin); }
export function verifyPin(pin, stored) { return verifySecret(pin, stored); }
function hashSecret(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}
function verifySecret(password, stored) {
  try {
    const [, salt, hash] = stored.split("$");
    const calc = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(calc, Buffer.from(hash, "hex"));
  } catch { return false; }
}
function secret() {
  const s = process.env.SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN;
  if (!s) throw new Error("SESSION_SECRET not set");
  return s;
}
function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}
export async function setSession(username) {
  const exp = Date.now() + 30 * 24 * 3600 * 1000;
  (await cookies()).set("mlp_session", sign({ u: username, exp }), {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 30 * 24 * 3600,
  });
}
export async function clearSession() { (await cookies()).delete("mlp_session"); }
export async function sessionUsername() {
  const raw = (await cookies()).get("mlp_session")?.value;
  if (!raw) return null;
  const [body, sig] = raw.split(".");
  if (!body || !sig) return null;
  const expect = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  if (sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Date.now() ? p.u : null;
  } catch { return null; }
}
// Best-effort per-instance rate limit (free tier, no external service).
const hits = new Map();
export function rateLimited(req, key, max = 10, windowMs = 10 * 60 * 1000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const k = `${key}:${ip}`; const now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(k, arr);
  return arr.length > max;
}
