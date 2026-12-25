import Link from "next/link";
import { notFound } from "next/navigation";
import { serverClient } from "@/lib/supabase";
import ShareButton from "./ShareButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { username } = await params;
  return { title: `@${username} — MyLinksPage` };
}

export default async function PublicPage({ params }) {
  const { username } = await params;
  const supabase = serverClient();
  const { data: profile } = await supabase.from("profiles").select("*").eq("username", username.toLowerCase()).maybeSingle();
  if (!profile) notFound();
  const { data: links } = await supabase.from("links").select("*").eq("profile_id", profile.id).order("sort_order", { ascending: true });
  const name = profile.display_name || profile.username;
  return (
    <div className="profile-page"><main className="profile-wrap">
      <ShareButton />
      <div className="profile-head">
        {profile.avatar_url
          ? <img className="avatar" src={profile.avatar_url} alt={name} />
          : <div className="avatar avatar-fallback">{name.charAt(0).toUpperCase()}</div>}
        <h1>{name}</h1>
        <p className="handle">@{profile.username}</p>
        {profile.bio && <p className="bio">{profile.bio}</p>}
      </div>
      <div className="profile-links">
        {(links || []).map((l) => (
          <a key={l.id} className="linkbtn" href={l.url} target="_blank" rel="noopener noreferrer">{l.title}<span className="dots">•••</span></a>
        ))}
        {(!links || links.length === 0) && <p className="small center">No links yet.</p>}
      </div>
      <p className="profile-foot"><Link href="/">✳ mylinkspage</Link></p>
    </main></div>
  );
}
