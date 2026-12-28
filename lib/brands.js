import {
  siYoutube, siFacebook, siInstagram, siTiktok, siX, siWhatsapp, siTelegram,
  siSpotify, siSnapchat, siPinterest, siTwitch, siDiscord, siGithub, siThreads,
  siReddit, siApplemusic, siSoundcloud, siPatreon, siPaypal, siCashapp,
  siVenmo, siGooglemaps,
} from "simple-icons";

// Brand detection by domain. Returns { name, color, path } or a special
// { name, color, custom } for hand-drawn glyphs, or null for custom links
// (plain button, no logo — per Ann's rule).
const BRANDS = [
  { domains: ["youtube.com", "youtu.be", "youtube-nocookie.com"], icon: siYoutube },
  { domains: ["facebook.com", "fb.com", "fb.watch", "m.facebook.com"], icon: siFacebook },
  { domains: ["instagram.com", "instagr.am"], icon: siInstagram },
  { domains: ["tiktok.com"], icon: siTiktok },
  { domains: ["x.com", "twitter.com"], icon: siX },
  { domains: ["whatsapp.com", "wa.me", "api.whatsapp.com", "chat.whatsapp.com"], icon: siWhatsapp },
  { domains: ["telegram.org", "t.me", "telegram.me"], icon: siTelegram },
  { domains: ["spotify.com", "open.spotify.com"], icon: siSpotify },
  { domains: ["snapchat.com"], icon: siSnapchat, stroke: "#1c1c1c" },
  { domains: ["linkedin.com"], custom: "linkedin", name: "LinkedIn", color: "0A66C2" },
  { domains: ["pinterest.com", "pin.it"], icon: siPinterest },
  { domains: ["twitch.tv"], icon: siTwitch },
  { domains: ["discord.com", "discord.gg", "discordapp.com"], icon: siDiscord },
  { domains: ["github.com"], icon: siGithub },
  { domains: ["threads.net", "threads.com"], icon: siThreads },
  { domains: ["reddit.com", "redd.it"], icon: siReddit },
  { domains: ["music.apple.com"], icon: siApplemusic },
  { domains: ["soundcloud.com"], icon: siSoundcloud },
  { domains: ["patreon.com"], icon: siPatreon },
  { domains: ["paypal.com", "paypal.me"], icon: siPaypal },
  { domains: ["cash.app"], icon: siCashapp },
  { domains: ["venmo.com"], icon: siVenmo },
  { domains: ["maps.google.com", "google.com/maps", "maps.app.goo.gl", "goo.gl/maps"], icon: siGooglemaps },
];

export function detectBrand(url) {
  const u = String(url || "").trim().toLowerCase();
  if (u.startsWith("mailto:")) return { name: "Email", color: "1c1c1c", custom: "mail" };
  if (u.startsWith("tel:")) return { name: "Phone", color: "1c1c1c", custom: "phone" };
  let host = "", path = "";
  try {
    const p = new URL(/^https?:\/\//i.test(u) ? u : "https://" + u);
    host = p.hostname.replace(/^www\./, "");
    path = p.pathname;
  } catch { return null; }
  for (const b of BRANDS) {
    for (const d of b.domains) {
      if (d.includes("/")) {
        const [dh, ...rest] = d.split("/");
        if ((host === dh || host.endsWith("." + dh)) && path.startsWith("/" + rest.join("/"))) return brandOf(b);
      } else if (host === d || host.endsWith("." + d)) {
        return brandOf(b);
      }
    }
  }
  return null;
}

function brandOf(b) {
  if (b.icon) return { name: b.icon.title, color: b.icon.hex, path: b.icon.path, stroke: b.stroke || null };
  return { name: b.name, color: b.color, custom: b.custom };
}

export function isWhatsAppUrl(url) {
  const b = detectBrand(url);
  return !!b && b.name === "WhatsApp";
}

// Inline SVG icon (bundled paths, no hotlinked logos).
export function BrandIcon({ brand, size = 24, color }) {
  if (!brand) return null;
  const fill = "#" + (color || brand.color);
  if (brand.path) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={brand.name} focusable="false">
        <path d={brand.path} fill={fill} stroke={brand.stroke || "none"} strokeWidth={brand.stroke ? 0.7 : 0} />
      </svg>
    );
  }
  if (brand.custom === "linkedin") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="LinkedIn" focusable="false">
        <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill={fill} />
        <circle cx="7.2" cy="7.4" r="1.7" fill="#fff" />
        <rect x="5.7" y="10.2" width="3" height="8" fill="#fff" />
        <path d="M11 18.2v-8h2.9v1.2c.5-.8 1.5-1.5 2.9-1.5 2.1 0 3.4 1.4 3.4 4v4.3h-3v-3.9c0-1.2-.5-1.9-1.5-1.9-1.1 0-1.7.8-1.7 1.9v3.9z" fill="#fff" />
      </svg>
    );
  }
  if (brand.custom === "mail") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="Email" focusable="false">
        <rect x="2" y="5" width="20" height="14" rx="2.5" fill="none" stroke={fill} strokeWidth="2" />
        <path d="M3.5 7.5 12 13l8.5-5.5" fill="none" stroke={fill} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (brand.custom === "phone" || brand.custom === "contact") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={brand.name} focusable="false">
        <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z" fill={fill} />
      </svg>
    );
  }
  return null;
}

