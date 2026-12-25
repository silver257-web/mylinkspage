"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Home() {
  const [username, setUsername] = useState("");
  const router = useRouter();
  return (
    <main className="wrap hero center">
      <h1>All your links.<br />One simple page.</h1>
      <p>Claim your username, add your photo, bio and links, and send one URL everywhere. No email needed — just a username and a PIN.</p>
      <form onSubmit={(e) => { e.preventDefault(); router.push("/signup?username=" + encodeURIComponent(username.trim().toLowerCase())); }}>
        <div className="claimrow" style={{ maxWidth: 460, margin: "0 auto 14px" }}>
          <span className="prefix">mylinkspage.vercel.app/</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="yourname" autoCapitalize="none" autoCorrect="off" />
        </div>
        <button type="submit">Claim your username</button>
      </form>
      <p className="small" style={{ marginTop: 22 }}>Already have a page? <Link href="/login"><b>Sign in</b></Link></p>
    </main>
  );
}
