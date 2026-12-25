import { NextResponse } from "next/server";
import crypto from "crypto";
import { getUser, saveUser } from "@/lib/store";
import { sessionUsername } from "@/lib/auth";
import { cleanUrl } from "@/lib/validate";

export async function PUT(req) {
  const u = await sessionUsername();
  const user = u ? await getUser(u) : null;
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { links } = await req.json().catch(() => ({}));
  if (!Array.isArray(links) || links.length > 100) return NextResponse.json({ error: "Invalid links." }, { status: 400 });
  const cleaned = [];
  for (const l of links) {
    const title = String(l.title || "").trim().slice(0, 80);
    const url = cleanUrl(l.url);
    if (!title || !url) return NextResponse.json({ error: "Every link needs a title and a valid URL." }, { status: 400 });
    cleaned.push({ id: l.id || crypto.randomUUID(), title, url, sort_order: cleaned.length });
  }
  user.links = cleaned;
  await saveUser(user);
  return NextResponse.json({ ok: true, links: cleaned });
}
