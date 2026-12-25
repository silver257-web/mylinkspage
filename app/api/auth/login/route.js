import { NextResponse } from "next/server";
import { getUser, saveUser } from "@/lib/store";
import { verifyPin, setSession, rateLimited } from "@/lib/auth";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function POST(req) {
  if (rateLimited(req, "login", 20)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const { username, pin } = await req.json().catch(() => ({}));
  const u = String(username || "").trim().toLowerCase();
  const user = u ? await getUser(u) : null;
  if (!user || !user.pin_hash) {
    await sleep(1000);
    return NextResponse.json({ error: "Username or PIN is wrong." }, { status: 401 });
  }
  const now = Date.now();
  if (user.lock_until && user.lock_until > now) {
    const mins = Math.max(1, Math.ceil((user.lock_until - now) / 60000));
    return NextResponse.json({ error: `Too many wrong PINs. Try again in ${mins} minute${mins === 1 ? "" : "s"}.` }, { status: 429 });
  }
  if (!verifyPin(String(pin || ""), user.pin_hash)) {
    user.login_fails = (user.login_fails || 0) + 1;
    if (user.login_fails >= 5) {
      // Escalating lockout: 15 min, then 30, 60... capped at 24h. Short PINs need this.
      const lockMins = Math.min(15 * 2 ** (user.lock_count || 0), 24 * 60);
      user.lock_until = now + lockMins * 60000;
      user.lock_count = (user.lock_count || 0) + 1;
      user.login_fails = 0;
      await saveUser(user).catch(() => {});
      return NextResponse.json({ error: `Too many wrong PINs. Try again in ${lockMins} minutes.` }, { status: 429 });
    }
    await saveUser(user).catch(() => {});
    await sleep(1000);
    return NextResponse.json({ error: "Username or PIN is wrong." }, { status: 401 });
  }
  if (user.login_fails || user.lock_count || user.lock_until) {
    user.login_fails = 0; user.lock_count = 0; user.lock_until = 0;
    await saveUser(user).catch(() => {});
  }
  await setSession(user.username);
  return NextResponse.json({ ok: true, username: user.username });
}
