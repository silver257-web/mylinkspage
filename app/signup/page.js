"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { validUsername, validPin } from "@/lib/validate";

function SignupForm() {
  const params = useSearchParams();
  const [username, setUsername] = useState((params.get("username") || "").toLowerCase());
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setErr("");
    const u = username.trim().toLowerCase();
    if (!validUsername(u)) { setErr("Username must be 3-30 characters: lowercase letters, numbers or underscores, and not a reserved word."); return; }
    if (!validPin(pin)) { setErr("PIN must be 4 to 8 numbers."); return; }
    if (pin !== pin2) { setErr("The two PINs do not match. Type the same PIN twice."); return; }
    setBusy(true);
    const res = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: u, pin, website: document.getElementById("website")?.value || "" }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Signup failed. Try again."); return; }
    window.location.href = "/admin";
  }
  return (
    <main className="wrap">
      <div className="card">
        <h2>Create your page</h2>
        <p className="small">No email needed. Just pick a username and a PIN.</p>
        <form onSubmit={submit}>
          <label>Username</label>
          <div className="claimrow"><span className="prefix">mylinkspage.vercel.app/</span>
            <input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required autoCapitalize="none" autoCorrect="off" /></div>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" style={{ display: "none" }} />
          <label>PIN (4 to 8 numbers)</label>
          <input type="password" inputMode="numeric" pattern="[0-9]*" value={pin}
            onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, "").slice(0, 8))} required autoComplete="new-password" />
          <label>Type PIN again</label>
          <input type="password" inputMode="numeric" pattern="[0-9]*" value={pin2}
            onChange={(e) => setPin2(e.target.value.replace(/[^0-9]/g, "").slice(0, 8))} required autoComplete="new-password" />
          <p className="small" style={{ marginTop: 12 }}><b>Do not forget your PIN.</b> There is no email, so there is no reset link if you forget it.</p>
          {err && <div className="err">{err}</div>}
          <div style={{ marginTop: 22 }}><button type="submit" disabled={busy}>{busy ? "Creating..." : "Sign up"}</button></div>
        </form>
        <p className="small" style={{ marginTop: 18 }}>Already have a page? <Link href="/login"><b>Sign in</b></Link></p>
      </div>
    </main>
  );
}
export default function Signup() { return <Suspense><SignupForm /></Suspense>; }
