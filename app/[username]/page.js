import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/store";
import ShareButton from "./ShareButton";
import { detectBrand, BrandIcon } from "@/lib/brands";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { username } = await params;
  return { title: `@${username} — MyLinksPage` };
}

export default async function PublicPage({ params }) {
  const { username } = await params;
  const profile = await getUser(String(username).toLowerCase());
  if (!profile) notFound();
  const links = [...(profile.links || [])].sort((a, b) => a.sort_order - b.sort_order);
  const name = profile.display_name || profile.username;
  return (
    <div className="profile-page"><main className="profile-wrap">
      <div className="cover" aria-hidden="true" />
      <ShareButton />
      <div className="profile-head">
        {profile.avatar
          ? <img className="avatar" src={profile.avatar} alt={name} />
          : <div className="avatar avatar-fallback">{name.charAt(0).toUpperCase()}</div>}
        <h1>{name}</h1>
        <p className="handle">@{profile.username}</p>
        {profile.bio && <p className="bio">{profile.bio}</p>}
      </div>
      <div className="profile-links">
        {links.map((l) => {
          const brand = detectBrand(l.url);
          const external = /^https?:/i.test(l.url);
          // Phone buttons download a vCard so the visitor can save the number
          // as a contact (iOS/Android open the add-contact screen).
          const isPhone = l.type === "phone";
          const href = isPhone
            ? `/api/contact/${profile.username}?linkId=${encodeURIComponent(l.id)}`
            : l.url;
          return (
            <a key={l.id} className="linkbtn" href={href}
              {...(external && !isPhone ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              {...(isPhone ? { "aria-label": `${l.title} — save ${name} as a contact` } : {})}>
              {brand && <span className="linkicon"><BrandIcon brand={brand} size={24} /></span>}
              <span className="linktitle">{l.title}</span>
              <span className="dots">•••</span>
            </a>
          );
        })}
        {links.length === 0 && <p className="small center">No links yet.</p>}
      </div>
      <p className="profile-foot"><Link href="/">✳ mylinkspage</Link></p>
    </main></div>
  );
}
