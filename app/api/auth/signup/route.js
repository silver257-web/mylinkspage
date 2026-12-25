import { NextResponse } from "next/server";
import { getUser, createUser, usernameForEmail } from "@/lib/store";
import { hashPassword, setSession, rateLimited } from "@/lib/auth";
import { validUsername, validEmail } from "@/lib/validate";

export async function POST(req) {
  if (rateLimited(req, "signup", 10)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const { username, email, password, website } = await req.json().catch(() => ({}));
  if (website) return NextResponse.json({ error: "Signup failed." }, { status: 400 }); // honeypot
  const u = String(username || "").trim().toLowerCase();
  const e = String(email || "").trim().toLowerCase();
  if (!validUsername(u)) return NextResponse.json({ error: "Username must be 3-30 characters: lowercase letters, numbers or underscores, and not a reserved word." }, { status: 400 });
  if (!validEmail(e)) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  if (!password || password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  if (await getUser(u)) return NextResponse.json({ error: "That username is already taken. Try another." }, { status: 409 });
  if (await usernameForEmail(e)) return NextResponse.json({ error: "That email already has a page. Sign in instead." }, { status: 409 });
  const user = {
    username: u, email: e, password_hash: hashPassword(password),
    display_name: u, bio: "", avatar: "", links: [], created_at: new Date().toISOString(),
  };
  await createUser(user);
  await setSession(u);
  return NextResponse.json({ ok: true, username: u });
}
