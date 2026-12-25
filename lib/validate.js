export const RESERVED = ["admin","login","signup","api","auth","dashboard","settings","about","help","support","mylinkspage","www","null","undefined","profile","links","home","index"];
export function validUsername(u) {
  return /^[a-z0-9_]{3,30}$/.test(u || "") && !RESERVED.includes(u);
}
export function validPin(pin) { return /^[0-9]{4,8}$/.test(pin || ""); }
export function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || ""); }
export function cleanUrl(url) {
  let u = String(url || "").trim();
  if (/^mailto:/i.test(u)) return validEmail(u.slice(7).split("?")[0]) ? u : null;
  if (/^tel:/i.test(u)) return /^tel:\+?[0-9\s\-()]{7,20}$/i.test(u) ? u : null;
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try { const p = new URL(u); if (!["http:", "https:"].includes(p.protocol)) return null; return p.toString(); }
  catch { return null; }
}
