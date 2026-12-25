import { put, get, del } from "@vercel/blob";
import crypto from "crypto";

// Database = private Vercel Blob JSON documents (free tier, no Supabase).
// One document per user: db/users/<username>.json
// Login is username + PIN (2026-12-25); no email index for new users.
// Legacy db/emails/ index entries (pre-PIN accounts) are only cleaned up on delete.
const userPath = (u) => `db/users/${u}.json`;
const emailPath = (e) => `db/emails/${crypto.createHash("sha256").update(e).digest("hex")}.json`;

async function readJson(path) {
  try {
    const res = await get(path, { access: "private", useCache: false });
    if (!res || !res.stream) return null;
    return JSON.parse(await new Response(res.stream).text());
  } catch { return null; }
}
async function writeJson(path, obj) {
  await put(path, JSON.stringify(obj), {
    access: "private", addRandomSuffix: false, allowOverwrite: true,
    contentType: "application/json", cacheControlMaxAge: 0,
  });
}
export async function getUser(username) { return readJson(userPath(username)); }
export async function saveUser(user) { await writeJson(userPath(user.username), user); }
export async function createUser(user) {
  await writeJson(userPath(user.username), user);
}
export async function deleteUser(user) {
  const paths = [userPath(user.username)];
  if (user.email) paths.push(emailPath(user.email)); // legacy pre-PIN account
  await del(paths).catch(() => {});
}
