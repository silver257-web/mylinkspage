import { getUser } from "@/lib/store";
import { cleanPhone } from "@/lib/validate";

export const dynamic = "force-dynamic";

// vCard download for a published phone button: tapping it on iOS/Android
// opens the add-contact screen with the profile name + number filled in.
// Only numbers the owner intentionally added as a phone link are served.
function esc(s) {
  return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

export async function GET(req, { params }) {
  const { username } = await params;
  const u = String(username || "").toLowerCase();
  const profile = await getUser(u);
  if (!profile) return new Response("Not found", { status: 404 });
  const linkId = new URL(req.url).searchParams.get("linkId");
  const link = (profile.links || []).find(
    (l) => l.id === linkId && (l.type === "phone" || /^tel:/i.test(l.url || ""))
  );
  const phone = link ? cleanPhone(link.phone || link.url) : null;
  if (!phone) return new Response("Not found", { status: 404 });
  const name = profile.display_name || profile.username;
  const profileUrl = new URL("/" + profile.username, req.url).toString();
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(name)}`,
    `N:;${esc(name)};;;`,
    `TEL;TYPE=CELL:${phone}`,
    `URL:${profileUrl}`,
    "END:VCARD",
    "",
  ].join("\r\n");
  return new Response(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `inline; filename="${profile.username}-contact.vcf"`,
      "Cache-Control": "no-store",
    },
  });
}
