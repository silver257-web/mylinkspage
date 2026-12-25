import { NextResponse } from "next/server";
import { getUser, saveUser, deleteUser } from "@/lib/store";
import { sessionUsername, clearSession } from "@/lib/auth";

async function current() {
  const u = await sessionUsername();
  return u ? getUser(u) : null;
}
export async function GET() {
  const user = await current();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { password_hash, pin_hash, email, login_fails, lock_count, lock_until, ...pub } = user;
  return NextResponse.json(pub);
}
export async function PUT(req) {
  const user = await current();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { display_name, bio, avatar } = await req.json().catch(() => ({}));
  if (display_name !== undefined) user.display_name = String(display_name).slice(0, 60);
  if (bio !== undefined) user.bio = String(bio).slice(0, 300);
  if (avatar !== undefined) {
    const a = String(avatar || "");
    if (a && (!a.startsWith("data:image/") || a.length > 1500000)) {
      return NextResponse.json({ error: "Photo is too large. Use a smaller photo." }, { status: 400 });
    }
    user.avatar = a;
  }
  await saveUser(user);
  return NextResponse.json({ ok: true });
}
export async function DELETE() {
  const user = await current();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  await deleteUser(user);
  await clearSession();
  return NextResponse.json({ ok: true });
}
