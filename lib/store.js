import { put, get, del } from "@vercel/blob";
import crypto from "crypto";

// Database = private Vercel Blob JSON documents (free tier, no Supabase).
// One document per user: db/users/<username>.json
// Email index: db/emails/<sha256(email)>.json -> { username }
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
  await writeJson(emailPath(user.email), { username: user.username });
}
export async function usernameForEmail(email) {
  const idx = await readJson(emailPath(email));
  return idx ? idx.username : null;
}
export async function deleteUser(user) {
  await del([userPath(user.username), emailPath(user.email)]).catch(() => {});
}
