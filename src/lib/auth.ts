import crypto from "crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

const SECRET = process.env.AUTH_SECRET || "women-entrepreneurs-secret-2026-change-me";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(":");
    if (!salt || !hash) return false;
    const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(candidate, "hex"));
  } catch { return false; }
}
function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}
export async function createSession(user: { id: number; email: string; role: string; name: string }) {
  const payload = Buffer.from(JSON.stringify({ id: user.id, email: user.email, role: user.role, name: user.name, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString("base64url");
  const token = `${payload}.${sign(payload)}`;
  const store = await cookies();
  store.set("session", token, { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax" });
}
export async function destroySession() {
  const store = await cookies();
  store.delete("session");
}
export type SessionUser = { id: number; email: string; role: string; name: string };
export async function getSession(): Promise<SessionUser | null> {
  try {
    const store = await cookies();
    const token = store.get("session")?.value;
    if (!token) return null;
    const [payload, sig] = token.split(".");
    if (!payload || !sig || sign(payload) !== sig) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}
export async function requireAdmin(): Promise<SessionUser> {
  const s = await getSession();
  if (!s || s.role !== "admin") throw new Error("دسترسی غیرمجاز: فقط مدیر سامانه");
  return s;
}
export async function requireArtistOrAdmin() {
  const s = await getSession();
  if (!s || (s.role !== "artist" && s.role !== "admin")) throw new Error("دسترسی غیرمجاز");
  return s;
}
export async function getDbUser(id: number) {
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return rows[0] || null;
}
export function slugifyFa(input: string) {
  const map: Record<string, string> = { " ": "-", "‌": "-", "_": "-" };
  return input.toLowerCase().trim().replace(/[^\u0600-\u06FFa-z0-9-]/g, (c) => map[c] || "").replace(/-+/g, "-").replace(/^-|-$/g, "") || `artist-${Date.now()}`;
}
// Simple english slug from transliteration fallback + id uniqueness handled by caller
export const slugTranslit: Record<string, string> = {
  "ا":"a","ب":"b","پ":"p","ت":"t","ث":"s","ج":"j","چ":"ch","ح":"h","خ":"kh","د":"d","ذ":"z","ر":"r","ز":"z","ژ":"zh","س":"s","ش":"sh","ص":"s","ض":"z","ط":"t","ظ":"z","ع":"a","غ":"gh","ف":"f","ق":"gh","ک":"k","گ":"g","ل":"l","م":"m","ن":"n","ه":"h","و":"v","ی":"y","آ":"a","ای":"i","او":"o","‌":"-"," ":"-"
};
export function toSlug(name: string): string {
  let out = "";
  for (const ch of name) {
    if (/[a-zA-Z0-9]/.test(ch)) out += ch.toLowerCase();
    else if (slugTranslit[ch]) out += slugTranslit[ch];
    else if (ch === " " || ch === "‌") out += "-";
  }
  out = out.replace(/-+/g, "-").replace(/^-|-$/g, "");
  return out || `artist-${Math.floor(Math.random()*9000+1000)}`;
}
