"use client";
export default function ShareButton() {
  async function share() {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ url }); } catch {} }
    else { await navigator.clipboard.writeText(url); alert("Link copied"); }
  }
  return (
    <button className="lx-dots" onClick={share} aria-label="Share this page" title="Share this page">
      <span /><span /><span />
    </button>
  );
}
