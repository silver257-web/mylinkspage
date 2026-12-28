import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { getUser } from "@/lib/store";
import { cleanPhone } from "@/lib/validate";
import ShareButton from "./ShareButton";
import CopyValue from "./CopyValue";
import { detectBrand, BrandIcon } from "@/lib/brands";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { username } = await params;
  return { title: `@${username} — MyLinkPage` };
}

const GOLD = "DDBB77";
const icon = (paths, size = 24) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>
);
const I = {
  logo: icon(<><rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3.2"/><path d="M6.5 18c1.2-2.4 3.1-3.6 5.5-3.6s4.3 1.2 5.5 3.6"/></>, 26),
  pin: icon(<><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></>, 17),
  personPlus: icon(<><circle cx="10" cy="8" r="3.6"/><path d="M4 20c.8-3.2 3-4.8 6-4.8 1.5 0 2.8.4 3.9 1.3"/><path d="M18.5 14v6M15.5 17h6"/></>, 27),
  chat: icon(<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/>, 27),
  phone: icon(<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>, 25),
  mail: icon(<><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></>, 25),
  globe: icon(<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></>, 25),
  external: icon(<path d="M7 17 17 7M9 7h8v8"/>, 19),
  link: icon(<><path d="M10 14a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 5.9"/><path d="M14 10a5 5 0 0 0-7.1 0L4.5 12.4a5 5 0 0 0 7.1 7.1L13 18.1"/></>, 25),
};

function prettyPhone(p) {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(p || "");
  return m ? `+1 ${m[1]} ${m[2]} ${m[3]}` : p;
}
function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

export default async function PublicPage({ params }) {
  const { username } = await params;
  const profile = await getUser(String(username).toLowerCase());
  if (!profile) notFound();
  const links = [...(profile.links || [])].sort((a, b) => a.sort_order - b.sort_order);
  const name = profile.display_name || profile.username;
  const profileUrl = `https://mylinkspage.vercel.app/${profile.username}`;

  const phoneLink = links.find((l) => l.type === "phone" || /^tel:/i.test(l.url || ""));
  const phone = phoneLink ? cleanPhone(phoneLink.phone || phoneLink.url) : null;
  const saveHref = phoneLink ? `/api/contact/${profile.username}?linkId=${encodeURIComponent(phoneLink.id)}` : null;

  let whatsappHref = null;
  const waRaw = String(profile.whatsapp || "").trim();
  if (waRaw) {
    const waPhone = cleanPhone(waRaw);
    whatsappHref = waPhone ? `https://wa.me/${waPhone.replace("+", "")}`
      : (/^https?:\/\//i.test(waRaw) ? waRaw : `https://${waRaw}`);
  } else {
    const waLink = links.find((l) => detectBrand(l.url)?.name === "WhatsApp");
    if (waLink) whatsappHref = waLink.url;
  }

  const mailLink = links.find((l) => /^mailto:/i.test(l.url || ""));
  const email = String(profile.contact_email || "").trim() || (mailLink ? mailLink.url.slice(7).split("?")[0] : "");
  const website = String(profile.website || "").trim();
  const websiteLabel = String(profile.website_label || "").trim() || "Website and social profiles";

  const rowLinks = links.filter((l) => l !== phoneLink);
  const socialLinks = links.filter((l) => {
    const b = detectBrand(l.url);
    return b && b.name !== "WhatsApp" && b.name !== "Phone" && b.name !== "Email";
  });

  const qrSvg = await QRCode.toString(profileUrl, {
    type: "svg", margin: 0, errorCorrectionLevel: "M",
    color: { dark: "#10231d", light: "#ffffff" },
  }).catch(() => "");

  return (
    <div className="lx-page"><main className="lx-wrap">
      <header className="lx-topbar">
        <div className="lx-brand">
          <span className="lx-logo">{I.logo}</span>
          <span className="lx-brandtext">
            <strong>MyLinkPage</strong>
            <small>DIGITAL IDENTITY</small>
          </span>
        </div>
        <ShareButton />
      </header>

      <section className="lx-card">
        <div className="lx-head">
          {profile.avatar
            ? <img className="lx-avatar" src={profile.avatar} alt={name} />
            : <div className="lx-avatar lx-avatar-fallback">{name.charAt(0).toUpperCase()}</div>}
          <div className="lx-headtext">
            <h1>{name}</h1>
            {profile.role && <p className="lx-role">{profile.role}</p>}
            {profile.location && <p className="lx-location">{I.pin}<span>{profile.location}</span></p>}
            {!profile.role && !profile.location && <p className="lx-location"><span>@{profile.username}</span></p>}
          </div>
        </div>
        {profile.bio && <p className="lx-bio">{profile.bio}</p>}
        <div className="lx-divider" />
        <div className="lx-actions">
          {saveHref ? (
            <a className="lx-btn lx-btn-gold" href={saveHref} aria-label={`Save ${name} as a contact`}>
              {I.personPlus}<span>Save Contact</span>
            </a>
          ) : (
            <span className="lx-btn lx-btn-gold lx-btn-off" aria-disabled="true">{I.personPlus}<span>Save Contact</span></span>
          )}
          {whatsappHref ? (
            <a className="lx-btn lx-btn-outline" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              {I.chat}<span>WhatsApp</span>
            </a>
          ) : (
            <span className="lx-btn lx-btn-outline lx-btn-off" aria-disabled="true">{I.chat}<span>WhatsApp</span></span>
          )}
        </div>
      </section>

      <h2 className="lx-section">Get in touch</h2>
      <div className="lx-rows">
        {phone && (
          <div className="lx-row">
            <span className="lx-rowicon">{I.phone}</span>
            <a className="lx-rowtext" href={`tel:${phone}`}>
              <strong>Phone number</strong><small>{prettyPhone(phone)}</small>
            </a>
            <CopyValue value={phone} label="phone number" />
          </div>
        )}
        {email && (
          <div className="lx-row">
            <span className="lx-rowicon">{I.mail}</span>
            <a className="lx-rowtext" href={`mailto:${email}`}>
              <strong>Email address</strong><small>{email}</small>
            </a>
            <CopyValue value={email} label="email address" />
          </div>
        )}
        <div className="lx-row">
          <span className="lx-rowicon">{I.globe}</span>
          <a className="lx-rowtext" href={website || "#links"}
            {...(website ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            <strong>Online presence</strong><small>{website ? hostOf(website) : websiteLabel}</small>
          </a>
          <span className="lx-rowend">{I.external}</span>
        </div>
      </div>

      {rowLinks.length > 0 && (
        <div className="lx-rows lx-links" id="links">
          {rowLinks.map((l) => {
            const brand = detectBrand(l.url);
            const external = /^https?:/i.test(l.url);
            return (
              <div className="lx-row" key={l.id}>
                <span className="lx-rowicon">
                  {brand ? <BrandIcon brand={brand} size={25} color={GOLD} /> : I.link}
                </span>
                <a className="lx-rowtext" href={l.url}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <strong>{l.title}</strong>
                  <small>{/^mailto:/i.test(l.url) ? l.url.slice(7) : hostOf(l.url)}</small>
                </a>
                <span className="lx-rowend">{I.external}</span>
              </div>
            );
          })}
        </div>
      )}

      <section className="lx-connect">
        <div className="lx-connect-main">
          <div className="lx-connect-text">
            <h2>Connect everywhere.</h2>
            <p>One card. All your important links.</p>
          </div>
          {qrSvg && (
            <div className="lx-qr" role="img" aria-label={`QR code for ${profileUrl}`}
              dangerouslySetInnerHTML={{ __html: qrSvg }} />
          )}
        </div>
        {socialLinks.length > 0 && (
          <div className="lx-socials">
            {socialLinks.map((l) => {
              const brand = detectBrand(l.url);
              return (
                <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.title}>
                  <BrandIcon brand={brand} size={27} color={GOLD} />
                </a>
              );
            })}
          </div>
        )}
      </section>

      <p className="lx-footer"><Link href="/">YOUR BRAND · YOUR IDENTITY · ONE LINK</Link></p>
    </main></div>
  );
}
