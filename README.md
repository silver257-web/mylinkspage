# mylinkspage

Linktree-style link-in-bio pages. Anyone can sign up, claim a username,
and get `mylinkspage.vercel.app/<username>` with photo, bio and links.

- Next.js (App Router) + Supabase (Auth, Postgres, Storage)
- Public page: `/[username]`; admin: `/admin`; auth: `/signup`, `/login`
- Schema: `supabase/schema.sql`
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
