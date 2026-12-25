import { NextResponse } from "next/server";
import { getUser, usernameForEmail } from "@/lib/store";
import { verifyPassword, setSession, rateLimited } from "@/lib/auth";

export async function POST(req) {
  if (rateLimited(req, "login", 20)) return NextResponse.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  const { email, password } = await req.json().catch(() => ({}));
  const e = String(email || "").trim().toLowerCase();
  const username = await usernameForEmail(e);
  const user = username ? await getUser(username) : null;
  if (!user || !verifyPassword(String(password || ""), user.password_hash)) {
    return NextResponse.json({ error: "Email or password is wrong." }, { status: 401 });
  }
  await setSession(user.username);
  return NextResponse.json({ ok: true, username: user.username });
}
