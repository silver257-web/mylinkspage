"use client";
import { useState } from "react";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Sign in failed."); return; }
    window.location.href = "/admin";
  }
  return (
    <main className="wrap"><div className="card">
      <h2>Sign in</h2>
      <form onSubmit={submit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {err && <div className="err">{err}</div>}
        <div style={{ marginTop: 22 }}><button type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button></div>
      </form>
      <p className="small" style={{ marginTop: 18 }}>No page yet? <Link href="/signup"><b>Create one</b></Link></p>
    </div></main>
  );
}
