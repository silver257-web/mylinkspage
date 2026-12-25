"use client";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase";

export default function Admin() {
  const supabase = browserClient();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [editing, setEditing] = useState(null);

  async function load(uid) {
    const { data: p } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
    setProfile(p);
    if (p) {
      const { data: l } = await supabase.from("links").select("*").eq("profile_id", uid).order("sort_order");
      setLinks(l || []);
    }
  }
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { window.location.href = "/login"; return; }
      setUser(data.user); load(data.user.id);
    });
  }, []);

  async function saveProfile(e) {
    e.preventDefault(); setErr(""); setMsg("");
    const { error } = await supabase.from("profiles")
      .update({ display_name: profile.display_name, bio: profile.bio }).eq("id", user.id);
    if (error) setErr(error.message); else setMsg("Profile saved.");
  }
  async function uploadAvatar(e) {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setErr("Photo must be under 2 MB."); return; }
    const ext = file.name.split(".").pop().toLowerCase();
    const path = `${user.id}/avatar.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { setErr(error.message); return; }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const url = data.publicUrl + "?v=" + Date.now();
    await supabase.from("profiles").update({ avatar_url: url }).eq("id", user.id);
    setProfile({ ...profile, avatar_url: url }); setMsg("Photo updated.");
  }
  async function addLink(e) {
    e.preventDefault(); setErr("");
    let url = newUrl.trim();
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    const { error } = await supabase.from("links").insert({
      profile_id: user.id, title: newTitle.trim(), url,
      sort_order: links.length ? Math.max(...links.map((l) => l.sort_order)) + 1 : 0,
    });
    if (error) { setErr(error.message); return; }
    setNewTitle(""); setNewUrl(""); load(user.id);
  }
  async function saveLink(l) {
    let url = l.url.trim();
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    const { error } = await supabase.from("links").update({ title: l.title.trim(), url }).eq("id", l.id);
    if (error) setErr(error.message); else { setEditing(null); load(user.id); }
  }
  async function deleteLink(id) {
    if (!confirm("Delete this link?")) return;
    await supabase.from("links").delete().eq("id", id); load(user.id);
  }
  async function move(i, dir) {
    const j = i + dir; if (j < 0 || j >= links.length) return;
    const a = links[i], b = links[j];
    await supabase.from("links").update({ sort_order: b.sort_order }).eq("id", a.id);
    await supabase.from("links").update({ sort_order: a.sort_order }).eq("id", b.id);
    load(user.id);
  }
  if (!profile) return <main className="wrap center"><p>Loading...</p></main>;
  return (
    <main className="wrap">
      <div className="row" style={{ marginBottom: 20 }}>
        <h2 style={{ flex: 2 }}>Your page</h2>
        <button className="ghost" onClick={async () => { await supabase.auth.signOut(); window.location.href = "/"; }}>Sign out</button>
      </div>
      <p className="small" style={{ marginBottom: 20 }}>Your link: <a href={"/" + profile.username} target="_blank"><b>mylinkspage.vercel.app/{profile.username}</b></a></p>
      {err && <div className="err">{err}</div>}
      {msg && <div className="ok">{msg}</div>}
      <section className="card">
        <h2>Profile</h2>
        <div className="center" style={{ margin: "14px 0" }}>
          {profile.avatar_url
            ? <img className="avatar" src={profile.avatar_url} alt="" />
            : <div className="avatar avatar-fallback">{(profile.display_name || profile.username).charAt(0).toUpperCase()}</div>}
          <label className="btn" style={{ cursor: "pointer" }}>Change photo
            <input type="file" accept="image/*" onChange={uploadAvatar} style={{ display: "none" }} /></label>
          <p className="small" style={{ marginTop: 8 }}>Under 2 MB</p>
        </div>
        <form onSubmit={saveProfile}>
          <label>Display name</label>
          <input value={profile.display_name || ""} onChange={(e) => setProfile({ ...profile, display_name: e.target.value })} />
          <label>Bio</label>
          <textarea rows={3} value={profile.bio || ""} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
          <div style={{ marginTop: 18 }}><button type="submit">Save profile</button></div>
        </form>
      </section>
      <section className="card">
        <h2>Links</h2>
        {links.map((l, i) => (
          <div className="linkrow" key={l.id}>
            {editing?.id === l.id ? (
              <>
                <div className="meta">
                  <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} style={{ marginBottom: 6 }} />
                  <input value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />
                </div>
                <button className="iconbtn" onClick={() => saveLink(editing)}>Save</button>
                <button className="iconbtn" onClick={() => setEditing(null)}>Cancel</button>
              </>
            ) : (
              <>
                <div className="meta"><b>{l.title}</b><span>{l.url}</span></div>
                <button className="iconbtn" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                <button className="iconbtn" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                <button className="iconbtn" onClick={() => setEditing({ ...l })}>Edit</button>
                <button className="iconbtn" onClick={() => deleteLink(l.id)}>Delete</button>
              </>
            )}
          </div>
        ))}
        {links.length === 0 && <p className="small" style={{ padding: "10px 0" }}>No links yet — add your first one below.</p>}
        <form onSubmit={addLink}>
          <label>Link title</label>
          <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="My YouTube channel" required />
          <label>URL</label>
          <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="youtube.com/@yourchannel" required />
          <div style={{ marginTop: 18 }}><button type="submit">Add link</button></div>
        </form>
      </section>
    </main>
  );
}
