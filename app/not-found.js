import Link from "next/link";
export default function NotFound() {
  return (<main className="wrap center">
    <h1 className="name">This page doesn't exist yet</h1>
    <p className="bio">That username hasn't been claimed.</p>
    <Link className="btn" href="/signup">Claim it</Link>
  </main>);
}
