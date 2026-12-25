# mylinkspage

Linktree-style link-in-bio pages. Anyone can sign up, claim a username,
and get `mylinkspage.vercel.app/<username>` with photo, bio and links.

- Next.js (App Router) + private Vercel Blob JSON documents as the database
  (one document per user + email index; free tier, no external database)
- Own email/password auth: scrypt password hashing, signed httpOnly session cookie
- Public page: `/[username]`; admin: `/admin`; auth: `/signup`, `/login`
- Env: `BLOB_READ_WRITE_TOKEN` (auto-created by the Blob store), `SESSION_SECRET`
- No email confirmation / password reset yet (no mail service on free tier)

Live: https://mylinkspage.vercel.app
