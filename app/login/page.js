"use client";
import { useState } from "react";
import Link from "next/link";

export default function Login() {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setErr(""); setBusy(true);
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim().toLowerCase(), pin }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Sign in failed."); return; }
    window.location.href = "/admin";
  }
  return (
    <main className="wrap"><div className="card">
      <h2>Sign in</h2>
      <p className="small">Use your username and PIN.</p>
      <form onSubmit={submit}>
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required autoCapitalize="none" autoCorrect="off" />
        <label>PIN</label>
        <input type="password" inputMode="numeric" pattern="[0-9]*" value={pin}
          onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, "").slice(0, 8))} required autoComplete="current-password" />
        {err && <div className="err">{err}</div>}
        <div style={{ marginTop: 22 }}><button type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button></div>
      </form>
      <p className="small" style={{ marginTop: 18 }}>No page yet? <Link href="/signup"><b>Create one</b></Link></p>
    </div></main>
  );
}
