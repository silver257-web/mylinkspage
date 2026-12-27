export const RESERVED = ["admin","login","signup","api","auth","dashboard","settings","about","help","support","mylinkspage","www","null","undefined","profile","links","home","index"];
export function validUsername(u) {
  return /^[a-z0-9_]{3,30}$/.test(u || "") && !RESERVED.includes(u);
}
export function validPin(pin) { return /^[0-9]{4,8}$/.test(pin || ""); }
export function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || ""); }
// Normalize a phone number to international +digits form for vCards.
// Accepts +country-code numbers, 00-prefix, and plain US 10/11-digit numbers.
export function cleanPhone(phone) {
  let p = String(phone || "").trim().replace(/^tel:/i, "").replace(/[\s\-().]/g, "");
  if (p.startsWith("00")) p = "+" + p.slice(2);
  if (!p.startsWith("+")) {
    if (/^[0-9]{10}$/.test(p)) p = "+1" + p; // US number without country code
    else if (/^1[0-9]{10}$/.test(p)) p = "+" + p;
    else return null;
  }
  return /^\+[1-9][0-9]{6,14}$/.test(p) ? p : null;
}
export function cleanUrl(url) {
  let u = String(url || "").trim();
  if (/^mailto:/i.test(u)) return validEmail(u.slice(7).split("?")[0]) ? u : null;
  if (/^tel:/i.test(u)) return /^tel:\+?[0-9\s\-()]{7,20}$/i.test(u) ? u : null;
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try { const p = new URL(u); if (!["http:", "https:"].includes(p.protocol)) return null; return p.toString(); }
  catch { return null; }
}
