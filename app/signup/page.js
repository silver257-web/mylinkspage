"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { browserClient, validUsername } from "@/lib/supabase";

function SignupForm() {
  const params = useSearchParams();
  const [username, setUsername] = useState((params.get("username") || "").toLowerCase());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const u = username.trim().toLowerCase();
    if (!validUsername(u)) { setErr("Username must be 3-30 characters: lowercase letters, numbers or underscores, and not a reserved word."); setBusy(false); return; }
    const supabase = browserClient();
    const { data: existing } = await supabase.from("profiles").select("username").eq("username", u).maybeSingle();
    if (existing) { setErr("That username is already taken. Try another."); setBusy(false); return; }
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { username: u }, emailRedirectTo: window.location.origin + "/auth/callback" },
    });
    setBusy(false);
    if (error) { setErr(error.message); return; }
    if (data.session) { window.location.href = "/admin"; return; }
    setDone(true);
  }
  if (done) return (<main className="wrap"><div className="card center">
    <h2>Check your email</h2>
    <p style={{ marginTop: 10, lineHeight: 1.5 }}>We sent a confirmation link to <b>{email}</b>. Tap it, then sign in and your page <b>mylinkspage.vercel.app/{username}</b> is yours to edit.</p>
    <p style={{ marginTop: 18 }}><Link className="btn" href="/login">Go to sign in</Link></p>
  </div></main>);
  return (
    <main className="wrap">
      <div className="card">
        <h2>Create your page</h2>
        <form onSubmit={submit}>
          <label>Username</label>
          <div className="claimrow"><span className="prefix">mylinkspage.vercel.app/</span>
            <input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required autoCapitalize="none" autoCorrect="off" /></div>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          {err && <div className="err">{err}</div>}
          <div style={{ marginTop: 22 }}><button type="submit" disabled={busy}>{busy ? "Creating..." : "Sign up"}</button></div>
        </form>
        <p className="small" style={{ marginTop: 18 }}>Already have a page? <Link href="/login"><b>Sign in</b></Link></p>
      </div>
    </main>
  );
}
export default function Signup() { return <Suspense><SignupForm /></Suspense>; }
