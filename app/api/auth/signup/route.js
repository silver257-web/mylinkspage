import { NextResponse } from "next/server";
import { getUser, createUser } from "@/lib/store";
import { hashPin, setSession, rateLimited } from "@/lib/auth";
import { validUsername, validPin } from "@/lib/validate";

export async function POST(req) {
  if (rateLimited(req, "signup", 10)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const { username, pin, website } = await req.json().catch(() => ({}));
  if (website) return NextResponse.json({ error: "Signup failed." }, { status: 400 }); // honeypot
  const u = String(username || "").trim().toLowerCase();
  const p = String(pin || "");
  if (!validUsername(u)) return NextResponse.json({ error: "Username must be 3-30 characters: lowercase letters, numbers or underscores, and not a reserved word." }, { status: 400 });
  if (!validPin(p)) return NextResponse.json({ error: "PIN must be 4 to 8 numbers." }, { status: 400 });
  if (await getUser(u)) return NextResponse.json({ error: "That username is already taken. Try another." }, { status: 409 });
  const user = {
    username: u, pin_hash: hashPin(p),
    display_name: u, bio: "", avatar: "", links: [], created_at: new Date().toISOString(),
    login_fails: 0, lock_count: 0, lock_until: 0,
  };
  await createUser(user);
  await setSession(u);
  return NextResponse.json({ ok: true, username: u });
}
