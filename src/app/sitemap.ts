import { db } from "@/db";
import { artists, categories, regions } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let artistUrls: MetadataRoute.Sitemap = [];
  let regionUrls: MetadataRoute.Sitemap = [];
  try {
    const list = await db.select({slug:artists.slug}).from(artists).where(eq(artists.status,"approved"));
    artistUrls = list.map(a=>({url:`${base}/artists/${a.slug}`, lastModified:new Date(), changeFrequency:"weekly" as const, priority:0.8}));
    const regs = await db.select({number:regions.number}).from(regions);
    regionUrls = regs.map(r=>({url:`${base}/regions/${r.number}`, lastModified:new Date(), changeFrequency:"weekly" as const, priority:0.6}));
  } catch {}
  return [
    {url:base, lastModified:new Date(), changeFrequency:"daily", priority:1},
    {url:`${base}/catalog`, lastModified:new Date(), changeFrequency:"weekly", priority:0.9},
    {url:`${base}/artists`, lastModified:new Date(), changeFrequency:"daily", priority:0.9},
    {url:`${base}/categories`, lastModified:new Date(), changeFrequency:"weekly", priority:0.8},
    {url:`${base}/regions`, lastModified:new Date(), changeFrequency:"weekly", priority:0.8},
    {url:`${base}/about`, lastModified:new Date(), changeFrequency:"monthly", priority:0.7},
    {url:`${base}/register`, lastModified:new Date(), changeFrequency:"monthly", priority:0.7},
    ...artistUrls, ...regionUrls,
  ];
}
