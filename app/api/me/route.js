import { NextResponse } from "next/server";
import { getUser, saveUser, deleteUser } from "@/lib/store";
import { sessionUsername, clearSession } from "@/lib/auth";
import { validEmail, cleanPhone, cleanUrl } from "@/lib/validate";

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
  const body = await req.json().catch(() => ({}));
  const { display_name, bio, avatar, role, location, contact_email, whatsapp, website, website_label } = body;
  if (display_name !== undefined) user.display_name = String(display_name).slice(0, 60);
  if (bio !== undefined) user.bio = String(bio).slice(0, 300);
  if (role !== undefined) user.role = String(role).trim().slice(0, 60);
  if (location !== undefined) user.location = String(location).trim().slice(0, 80);
  if (website_label !== undefined) user.website_label = String(website_label).trim().slice(0, 80);
  if (contact_email !== undefined) {
    const e = String(contact_email || "").trim();
    if (e && !validEmail(e)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    user.contact_email = e;
  }
  if (whatsapp !== undefined) {
    const w = String(whatsapp || "").trim();
    if (!w) user.whatsapp = "";
    else {
      const phone = cleanPhone(w);
      if (phone) user.whatsapp = phone;
      else {
        const url = cleanUrl(w);
        if (!url || !/(wa\.me|whatsapp\.com)/i.test(url)) {
          return NextResponse.json({ error: "WhatsApp: enter a phone number with country code, or a wa.me link." }, { status: 400 });
        }
        user.whatsapp = url;
      }
    }
  }
  if (website !== undefined) {
    const w = String(website || "").trim();
    if (!w) user.website = "";
    else {
      const url = cleanUrl(w);
      if (!url || !/^https?:/i.test(url)) return NextResponse.json({ error: "Enter a valid website URL." }, { status: 400 });
      user.website = url;
    }
  }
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
