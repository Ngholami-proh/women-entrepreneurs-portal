import { db } from "@/db";
import { artists, categories, regions, galleryImages, siteSettings, banners } from "@/db/schema";
import { eq, desc, asc, and, or, ilike, sql, count } from "drizzle-orm";
import { ensureSeeded } from "./seed";

export async function getSettings(): Promise<Record<string,string>> {
  await ensureSeeded();
  const rows = await db.select().from(siteSettings);
  return Object.fromEntries(rows.map(r=>[r.key,r.value]));
}
export async function getCategoriesWithCount() {
  await ensureSeeded();
  const cats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const counts = await db.select({ categoryId: artists.categoryId, c: count() }).from(artists).where(eq(artists.status,"approved")).groupBy(artists.categoryId);
  const map = new Map(counts.map((x:any)=>[x.categoryId, Number(x.c)]));
  return cats.map(c=>({...c, artistCount: map.get(c.id)||0}));
}
export async function getRegionsWithCount() {
  await ensureSeeded();
  const regs = await db.select().from(regions).orderBy(asc(regions.number));
  const counts = await db.select({ regionId: artists.regionId, c: count() }).from(artists).where(eq(artists.status,"approved")).groupBy(artists.regionId);
  const map = new Map(counts.map((x:any)=>[x.regionId, Number(x.c)]));
  return regs.map(r=>({...r, artistCount: map.get(r.id)||0}));
}
export async function getApprovedArtists(limit?: number) {
  await ensureSeeded();
  const rows = await db.select({
    id: artists.id, firstName: artists.firstName, lastName: artists.lastName, slug: artists.slug, businessName: artists.businessName,
    bio: artists.bio, avatarUrl: artists.avatarUrl, viewCount: artists.viewCount, isFeatured: artists.isFeatured, createdAt: artists.createdAt,
    categoryName: categories.name, regionName: regions.name, categorySlug: categories.slug,
  }).from(artists)
    .leftJoin(categories, eq(artists.categoryId, categories.id))
    .leftJoin(regions, eq(artists.regionId, regions.id))
    .where(eq(artists.status,"approved"))
    .orderBy(desc(artists.createdAt));
  return limit ? rows.slice(0, limit) : rows;
}
export async function getArtistBySlug(slug: string) {
  await ensureSeeded();
  const rows = await db.select().from(artists).where(eq(artists.slug, slug)).limit(1);
  const artist = rows[0];
  if(!artist) return null;
  const cat = artist.categoryId ? (await db.select().from(categories).where(eq(categories.id, artist.categoryId)).limit(1))[0] : null;
  const reg = artist.regionId ? (await db.select().from(regions).where(eq(regions.id, artist.regionId)).limit(1))[0] : null;
  const gallery = await db.select().from(galleryImages).where(eq(galleryImages.artistId, artist.id)).orderBy(asc(galleryImages.sortOrder));
  return { artist, category: cat, region: reg, gallery };
}
export async function getStats() {
  await ensureSeeded();
  const [a] = await db.select({c:count()}).from(artists).where(eq(artists.status,"approved"));
  const [all] = await db.select({c:count()}).from(artists);
  const [cat] = await db.select({c:count()}).from(categories);
  const [reg] = await db.select({c:count()}).from(regions);
  const [views] = await db.select({c: sql<number>`coalesce(sum(view_count),0)`}).from(artists);
  return { approved: Number(a.c), totalArtists: Number(all.c), categories: Number(cat.c), regions: Number(reg.c), views: Number(views.c||0) };
}
export async function getActiveBanner() {
  try { const rows = await db.select().from(banners).where(eq(banners.isActive,true)).orderBy(asc(banners.sortOrder)).limit(1); return rows[0]||null; } catch { return null; }
}
export { artists, categories, regions };
