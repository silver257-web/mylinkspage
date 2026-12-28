"use client";
import { useEffect, useState } from "react";
import { detectBrand, BrandIcon } from "@/lib/brands";

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export default function Admin() {
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [newType, setNewType] = useState("link");
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [editing, setEditing] = useState(null);
  const [copied, setCopied] = useState(false);

  async function copyMasterLink() {
    const masterLink = window.location.origin + "/" + profile.username;
    try {
      await navigator.clipboard.writeText(masterLink);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = masterLink;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { window.prompt("Copy your link:", masterLink); }
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function load() {
    try {
      const p = await api("/api/me");
      setProfile(p); setLinks(p.links || []);
    } catch { window.location.href = "/login"; }
  }
  useEffect(() => { load(); }, []);

  async function saveProfile(e) {
    e.preventDefault(); setErr(""); setMsg("");
    try {
      await api("/api/me", { method: "PUT", body: JSON.stringify({ display_name: profile.display_name, bio: profile.bio, role: profile.role || '', location: profile.location || '', contact_email: profile.contact_email || '', whatsapp: profile.whatsapp || '', website: profile.website || '', website_label: profile.website_label || '' }) });
      setMsg("Profile saved.");
    } catch (e2) { setErr(e2.message); }
  }
  function uploadAvatar(e) {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 8 * 1024 * 1024) { setErr("Photo must be under 8 MB."); return; }
    const img = new Image();
    img.onload = async () => {
      const size = 512;
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, size / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      try {
        await api("/api/me", { method: "PUT", body: JSON.stringify({ avatar: dataUrl }) });
        setProfile((p) => ({ ...p, avatar: dataUrl })); setMsg("Photo updated.");
      } catch (e2) { setErr(e2.message); }
    };
    img.src = URL.createObjectURL(file);
  }
  async function saveLinks(next) {
    const data = await api("/api/links", { method: "PUT", body: JSON.stringify({ links: next }) });
    setLinks(data.links);
  }
  function switchType(t) {
    setNewType(t);
    if (t === "phone" && !newTitle.trim()) setNewTitle("Save my number");
    if (t === "link" && newTitle.trim() === "Save my number") setNewTitle("");
  }
  async function addLink(e) {
    e.preventDefault(); setErr("");
    const item = newType === "phone"
      ? { type: "phone", title: newTitle.trim() || "Save my number", phone: newPhone.trim() }
      : { title: newTitle.trim(), url: newUrl.trim() };
    try { await saveLinks([...links, item]); setNewTitle(""); setNewUrl(""); setNewPhone(""); setMsg(newType === "phone" ? "Phone number added — visitors can now tap to save it as a contact." : ""); }
    catch (e2) { setErr(e2.message); }
  }
  async function saveLink(l) {
    try { await saveLinks(links.map((x) => (x.id === l.id ? l : x))); setEditing(null); }
    catch (e2) { setErr(e2.message); }
  }
  async function deleteLink(id) {
    if (!confirm("Delete this link?")) return;
    try { await saveLinks(links.filter((x) => x.id !== id)); } catch (e2) { setErr(e2.message); }
  }
  async function move(i, dir) {
    const j = i + dir; if (j < 0 || j >= links.length) return;
    const next = [...links]; [next[i], next[j]] = [next[j], next[i]];
    try { await saveLinks(next); } catch (e2) { setErr(e2.message); }
  }
  if (!profile) return <main className="wrap center"><p>Loading...</p></main>;
  return (
    <main className="wrap">
      <div className="row" style={{ marginBottom: 20 }}>
        <h2 style={{ flex: 2 }}>Your page</h2>
        <button className="ghost" onClick={async () => { await api("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }}>Sign out</button>
      </div>
      <div className="row" style={{ marginBottom: 20, alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <p className="small" style={{ flex: 2, minWidth: 200 }}>Your link: <a href={"/" + profile.username} target="_blank"><b>mylinkspage.vercel.app/{profile.username}</b></a></p>
        <button type="button" style={{ flex: "none" }} onClick={copyMasterLink}>{copied ? "Copied!" : "Copy link"}</button>
      </div>
      {err && <div className="err">{err}</div>}
      {msg && <div className="ok">{msg}</div>}
      <section className="card">
        <h2>Profile</h2>
        <div className="center" style={{ margin: "14px 0" }}>
          {profile.avatar
            ? <img className="avatar" src={profile.avatar} alt="" />
            : <div className="avatar avatar-fallback">{(profile.display_name || profile.username).charAt(0).toUpperCase()}</div>}
          <label className="btn" style={{ cursor: "pointer" }}>Change photo
            <input type="file" accept="image/*" onChange={uploadAvatar} style={{ display: "none" }} /></label>
        </div>
        <form onSubmit={saveProfile}>
          <label>Display name</label>
          <input value={profile.display_name || ""} onChange={(e) => setProfile({ ...profile, display_name: e.target.value })} />
          <label>Bio</label>
          <textarea rows={3} value={profile.bio || ""} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
          <label>Role / title</label>
          <input value={profile.role || ""} onChange={(e) => setProfile({ ...profile, role: e.target.value })} placeholder="Creative Professional" />
          <label>Location</label>
          <input value={profile.location || ""} onChange={(e) => setProfile({ ...profile, location: e.target.value })} placeholder="Illinois, USA" />
          <label>Email address (public)</label>
          <input type="email" value={profile.contact_email || ""} onChange={(e) => setProfile({ ...profile, contact_email: e.target.value })} placeholder="hello@example.com" />
          <label>WhatsApp number or wa.me link</label>
          <input value={profile.whatsapp || ""} onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })} placeholder="+1 312 555 0123" />
          <label>Website (online presence)</label>
          <input value={profile.website || ""} onChange={(e) => setProfile({ ...profile, website: e.target.value })} placeholder="yourwebsite.com" />
          <label>Online presence label</label>
          <input value={profile.website_label || ""} onChange={(e) => setProfile({ ...profile, website_label: e.target.value })} placeholder="Website and social profiles" />
          <p className="small" style={{ marginTop: 10 }}>These fill your public card: role and location under your name, WhatsApp button, and the Get in touch rows. Add a Phone number link below for the gold Save Contact button.</p>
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
                  {editing.type === "phone"
                    ? <input type="tel" inputMode="tel" autoComplete="tel" value={editing.phone || ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} placeholder="+1 312 555 0123" />
                    : <input value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />}
                </div>
                <button className="iconbtn" onClick={() => saveLink(editing)}>Save</button>
                <button className="iconbtn" onClick={() => setEditing(null)}>Cancel</button>
              </>
            ) : (
              <>
                <div className="meta"><b>{detectBrand(l.url) && <span className="adminicon"><BrandIcon brand={detectBrand(l.url)} size={20} /></span>}{l.title}</b><span>{l.type === "phone" ? `${l.phone} · visitors tap to save as contact` : l.url}</span></div>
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
          <label>Add to your page</label>
          <div className="typeswitch" role="group" aria-label="What to add">
            <button type="button" className={newType === "link" ? "on" : ""} onClick={() => switchType("link")}>Link</button>
            <button type="button" className={newType === "phone" ? "on" : ""} onClick={() => switchType("phone")}>Phone number</button>
          </div>
          <label>{newType === "phone" ? "Button title" : "Link title"}</label>
          <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={newType === "phone" ? "Save my number" : "My YouTube channel"} required />
          {newType === "phone" ? (
            <>
              <label>Phone number</label>
              <input type="tel" inputMode="tel" autoComplete="tel" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+1 312 555 0123" required />
              <p className="small" style={{ marginTop: 8 }}>
                <span className="adminicon"><BrandIcon brand={{ name: "Phone", color: "1c1c1c", custom: "contact" }} size={18} /></span>
                Visitors tap this button and their phone opens “add contact” with your name and this number ready to save. Include your country code (+1 for US) — the number will be public on your page.
              </p>
            </>
          ) : (
            <>
              <label>URL</label>
              <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="youtube.com/@yourchannel" required />
              {newUrl.trim() && (detectBrand(newUrl)
                ? <p className="small" style={{ marginTop: 8 }}><span className="adminicon"><BrandIcon brand={detectBrand(newUrl)} size={18} /></span>{detectBrand(newUrl).name} logo will show on this button automatically.</p>
                : <p className="small" style={{ marginTop: 8 }}>Custom link — no logo, plain button.</p>)}
            </>
          )}
          <div style={{ marginTop: 18 }}><button type="submit">{newType === "phone" ? "Add phone number" : "Add link"}</button></div>
        </form>
      </section>
    </main>
  );
}
