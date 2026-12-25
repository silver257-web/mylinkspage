"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { validUsername } from "@/lib/validate";

function SignupForm() {
  const params = useSearchParams();
  const [username, setUsername] = useState((params.get("username") || "").toLowerCase());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const u = username.trim().toLowerCase();
    if (!validUsername(u)) { setErr("Username must be 3-30 characters: lowercase letters, numbers or underscores, and not a reserved word."); setBusy(false); return; }
    const res = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: u, email, password, website: document.getElementById("website")?.value || "" }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Signup failed. Try again."); return; }
    window.location.href = "/admin";
  }
  return (
    <main className="wrap">
      <div className="card">
        <h2>Create your page</h2>
        <form onSubmit={submit}>
          <label>Username</label>
          <div className="claimrow"><span className="prefix">mylinkspage.vercel.app/</span>
            <input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required autoCapitalize="none" autoCorrect="off" /></div>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" style={{ display: "none" }} />
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          {err && <div className="err">{err}</div>}
          <div style={{ marginTop: 22 }}><button type="submit" disabled={busy}>{busy ? "Creating..." : "Sign up"}</button></div>
        </form>
        <p className="small" style={{ marginTop: 18 }}>Already have a page? <Link href="/login"><b>Sign in</b></Link></p>
      </div>
    </main>
  );
}
export default function Signup() { return <Suspense><SignupForm /></Suspense>; }
