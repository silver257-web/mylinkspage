import { NextResponse } from "next/server";
import crypto from "crypto";
import { getUser, saveUser } from "@/lib/store";
import { sessionUsername } from "@/lib/auth";
import { cleanUrl, cleanPhone } from "@/lib/validate";

export async function PUT(req) {
  const u = await sessionUsername();
  const user = u ? await getUser(u) : null;
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { links } = await req.json().catch(() => ({}));
  if (!Array.isArray(links) || links.length > 100) return NextResponse.json({ error: "Invalid links." }, { status: 400 });
  const cleaned = [];
  for (const l of links) {
    const id = l.id || crypto.randomUUID();
    if (l.type === "phone" || l.phone) {
      // Save-contact phone button. url stays tel: so older clients still work;
      // the public page routes these to the vCard download instead.
      const phone = cleanPhone(l.phone || l.url);
      if (!phone) return NextResponse.json({ error: "Enter a valid phone number with country code, like +1 312 555 0123." }, { status: 400 });
      const title = String(l.title || "").trim().slice(0, 80) || "Save my number";
      cleaned.push({ id, type: "phone", title, phone, url: "tel:" + phone, sort_order: cleaned.length });
      continue;
    }
    const title = String(l.title || "").trim().slice(0, 80);
    const url = cleanUrl(l.url);
    if (!title || !url) return NextResponse.json({ error: "Every link needs a title and a valid URL." }, { status: 400 });
    cleaned.push({ id, title, url, sort_order: cleaned.length });
  }
  user.links = cleaned;
  await saveUser(user);
  return NextResponse.json({ ok: true, links: cleaned });
}
