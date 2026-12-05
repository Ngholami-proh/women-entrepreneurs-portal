import { db } from "@/db";
import { catalogs, catalogPages, artists, categories, regions, galleryImages } from "@/db/schema";
import { eq, asc, desc, inArray } from "drizzle-orm";
import { ensureCatalogSeeded } from "./catalog-seed";
import type { CatalogArtist, CatalogDocument, CatalogPageData, CatalogInfo } from "./catalog-types";

export async function listCatalogs() {
  await ensureCatalogSeeded();
  return db.select().from(catalogs).orderBy(desc(catalogs.createdAt));
}
export async function getCatalogDocument(selector?: string, preview = false): Promise<CatalogDocument | null> {
  await ensureCatalogSeeded();
  const list = await db.select().from(catalogs).orderBy(desc(catalogs.createdAt));
  const catalog = selector ? list.find(c => c.slug === selector || String(c.id) === selector) : list.find(c => c.isActive);
  if (!catalog || (!preview && !catalog.isActive)) return null;
  const entries = await db.select().from(catalogPages).where(eq(catalogPages.catalogId, catalog.id)).orderBy(asc(catalogPages.sortOrder), asc(catalogPages.id));
  const artistIds = entries.map(e => e.artistId);
  if (!artistIds.length) return { catalog: catalog as CatalogInfo, artists: [], pages: [
    { id: "cover", kind: "cover", pageNumber: 1, template: catalog.template },
    { id: "back", kind: "back", pageNumber: 2, template: catalog.template },
  ] };
  const rows = await db.select({ artist: artists, categoryName: categories.name, regionName: regions.name }).from(artists)
    .leftJoin(categories, eq(artists.categoryId, categories.id)).leftJoin(regions, eq(artists.regionId, regions.id))
    .where(inArray(artists.id, artistIds));
  const gallery = await db.select().from(galleryImages).where(inArray(galleryImages.artistId, artistIds)).orderBy(asc(galleryImages.sortOrder));
  const map = new Map<number,CatalogArtist>();
  for (const row of rows) {
    const a = row.artist;
    if (!preview && a.status !== "approved") continue;
    map.set(a.id, { id: a.id, firstName: a.firstName, lastName: a.lastName, slug: a.slug, businessName: a.businessName,
      categoryName: row.categoryName || "صنایع دستی", regionName: row.regionName || "شهر", avatarUrl: a.avatarUrl,
      phone: a.phone, workPhone: a.workPhone, instagram: a.instagram, description: a.description || a.businessDesc || a.bio,
      shortDescription: a.shortDescription || a.bio || a.businessDesc, images: gallery.filter(g => g.artistId === a.id).map(g => ({ imageUrl: g.imageUrl, caption: g.caption })) });
  }
  const pages: CatalogPageData[] = [{ id: "cover", kind: "cover", pageNumber: 1, template: catalog.template }];
  const artistList: CatalogArtist[] = [];
  let number = 2;
  for (const entry of entries) {
    const artist = map.get(entry.artistId);
    if (!artist) continue;
    artistList.push(artist);
    const count = Math.max(1, Math.min(6, entry.pageCount));
    for (let part = 0; part < count; part++) {
      pages.push({ id: `artist-${entry.id}-${part}`, kind: "artist", artist, artistPageId: entry.id, pageNumber: entry.pageNumber + part, part: part + 1, parts: count, template: entry.template || catalog.template, featured: entry.isFeatured });
      number = Math.max(number, entry.pageNumber + part + 1);
    }
  }
  // Keep a real two-page spread even when the manager adds an odd number of content pages.
  if ((pages.length + 1) % 2 !== 0) pages.push({ id: "blank", kind: "blank", pageNumber: number++, template: catalog.template });
  pages.push({ id: "back", kind: "back", pageNumber: number, template: catalog.template });
  return { catalog: catalog as CatalogInfo, pages, artists: artistList };
}

export async function getCatalogEditor(id: number) {
  const [catalog] = await db.select().from(catalogs).where(eq(catalogs.id, id)).limit(1);
  if (!catalog) return null;
  const entries = await db.select({ entry: catalogPages, artist: artists, categoryName: categories.name, regionName: regions.name })
    .from(catalogPages).innerJoin(artists, eq(catalogPages.artistId, artists.id))
    .leftJoin(categories, eq(artists.categoryId, categories.id)).leftJoin(regions, eq(artists.regionId, regions.id))
    .where(eq(catalogPages.catalogId, id)).orderBy(asc(catalogPages.sortOrder), asc(catalogPages.id));
  const available = await db.select({ artist: artists, categoryName: categories.name }).from(artists)
    .leftJoin(categories, eq(artists.categoryId, categories.id)).orderBy(asc(artists.firstName));
  return { catalog, entries, available };
}
