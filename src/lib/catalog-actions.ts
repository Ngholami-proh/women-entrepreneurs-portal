"use server";
import { db } from "@/db";
import { catalogs, catalogPages, artists, auditLogs } from "@/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./auth";
import { z } from "zod";

const text = (fd: FormData, key: string) => String(fd.get(key) || "").trim();
const num = (fd: FormData, key: string, fallback = 0) => { const n = Number(text(fd,key)); return Number.isFinite(n) ? n : fallback; };
const templates = ["classic", "gallery", "editorial"] as const;
const catalogSchema = z.object({ title: z.string().min(3,"عنوان حداقل ۳ حرف باشد").max(120), description: z.string().max(2000), coverTitle: z.string().max(120), coverSubtitle: z.string().max(200), coverImage: z.string().max(2000), backTitle: z.string().max(120), backDescription: z.string().max(2000), backImage: z.string().max(2000), template: z.enum(templates) });
async function audit(action: string, entityId: number, details = "") { const user = await requireAdmin(); await db.insert(auditLogs).values({ userId: user.id, action, entity: "catalog", entityId, details }); }
function refresh(id?: number) { revalidatePath("/catalog"); revalidatePath("/admin/catalog"); revalidatePath("/"); if (id) revalidatePath(`/admin/catalog/${id}`); }
async function renumber(catalogId: number) {
  const entries = await db.select().from(catalogPages).where(eq(catalogPages.catalogId,catalogId)).orderBy(asc(catalogPages.sortOrder),asc(catalogPages.id));
  let n = 2;
  for (let i=0;i<entries.length;i++) { await db.update(catalogPages).set({ sortOrder: i, pageNumber: n }).where(eq(catalogPages.id,entries[i].id)); n += entries[i].pageCount; }
}
export async function saveCatalog(_prev: unknown, fd: FormData) {
  try {
    await requireAdmin();
    const parsed = catalogSchema.safeParse({ title:text(fd,"title"), description:text(fd,"description"), coverTitle:text(fd,"coverTitle"), coverSubtitle:text(fd,"coverSubtitle"), coverImage:text(fd,"coverImage"), backTitle:text(fd,"backTitle"), backDescription:text(fd,"backDescription"), backImage:text(fd,"backImage"), template:text(fd,"template")||"classic" });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "اطلاعات معتبر نیست" };
    const id = num(fd,"id");
    const data = { ...parsed.data, isActive: fd.get("isActive") === "on", updatedAt: new Date() };
    if (id) { await db.update(catalogs).set(data).where(eq(catalogs.id,id)); await audit("update_catalog",id,data.title); refresh(id); return { success:"تغییرات کاتالوگ ذخیره شد.", id }; }
    const slug = `catalog-${Date.now().toString(36)}`;
    const [row] = await db.insert(catalogs).values({ ...data, slug }).returning();
    await audit("create_catalog",row.id,data.title); refresh(row.id); return { success:"کاتالوگ جدید ایجاد شد.", id:row.id };
  } catch(e) { return { error: e instanceof Error ? e.message : "ذخیره کاتالوگ ناموفق بود" }; }
}
export async function deleteCatalog(fd: FormData) {
  await requireAdmin(); const id=num(fd,"id"); await db.delete(catalogs).where(eq(catalogs.id,id)); await audit("delete_catalog",id); refresh();
}
export async function toggleCatalog(fd: FormData) {
  await requireAdmin(); const id=num(fd,"id"); const [row]=await db.select().from(catalogs).where(eq(catalogs.id,id)).limit(1); if(!row)return;
  await db.update(catalogs).set({isActive:!row.isActive,updatedAt:new Date()}).where(eq(catalogs.id,id)); await audit("toggle_catalog",id); refresh(id);
}
export async function addCatalogArtist(_prev: unknown, fd: FormData) {
  try {
    await requireAdmin(); const catalogId=num(fd,"catalogId"), artistId=num(fd,"artistId"), pageCount=num(fd,"pageCount",1);
    if(!catalogId||!artistId) return {error:"کاتالوگ و هنرمند را انتخاب کنید."};
    if(pageCount<1||pageCount>6) return {error:"تعداد صفحات باید بین ۱ تا ۶ باشد."};
    const [catalog]=await db.select().from(catalogs).where(eq(catalogs.id,catalogId)).limit(1); const [artist]=await db.select().from(artists).where(eq(artists.id,artistId)).limit(1);
    if(!catalog||!artist) return {error:"کاتالوگ یا هنرمند یافت نشد."};
    const existing=await db.select().from(catalogPages).where(and(eq(catalogPages.catalogId,catalogId),eq(catalogPages.artistId,artistId))).limit(1);
    if(existing.length) return {error:"این هنرمند از قبل در کاتالوگ است. تعداد صفحات او را از فهرست تغییر دهید."};
    const entries=await db.select().from(catalogPages).where(eq(catalogPages.catalogId,catalogId)).orderBy(asc(catalogPages.sortOrder));
    const last=entries.at(-1); const sortOrder=entries.length; const pageNumber=last ? last.pageNumber+last.pageCount : 2;
    await db.insert(catalogPages).values({catalogId,artistId,sortOrder,pageNumber,pageCount,template:templates.includes(text(fd,"template") as typeof templates[number])?text(fd,"template"):"classic",isFeatured:fd.get("isFeatured")==="on"});
    await audit("add_catalog_artist",catalogId,`${artist.firstName} ${artist.lastName}`); refresh(catalogId); return {success:"هنرمند به کاتالوگ اضافه شد."};
  } catch(e) { return {error:e instanceof Error?e.message:"افزودن هنرمند ناموفق بود"}; }
}
export async function updateCatalogPage(_prev: unknown, fd: FormData) {
  try {
    await requireAdmin(); const id=num(fd,"id"), count=num(fd,"pageCount",1), number=num(fd,"pageNumber",2);
    if(count<1||count>6) return {error:"تعداد صفحات باید بین ۱ تا ۶ باشد."};
    if(number<2) return {error:"شماره صفحه محتوایی از ۲ شروع می‌شود (جلد صفحه ۱ است)."};
    const [entry]=await db.select().from(catalogPages).where(eq(catalogPages.id,id)).limit(1); if(!entry)return {error:"صفحه یافت نشد."};
    await db.update(catalogPages).set({pageCount:count,template:templates.includes(text(fd,"template") as typeof templates[number])?text(fd,"template"):"classic",isFeatured:fd.get("isFeatured")==="on"}).where(eq(catalogPages.id,id));
    const entries=await db.select().from(catalogPages).where(eq(catalogPages.catalogId,entry.catalogId)).orderBy(asc(catalogPages.sortOrder));
    const rest=entries.filter(e=>e.id!==id); const target=entries.find(e=>e.id===id)!;
    let pos=0, current=2; for(const e of rest){ if(current>=number)break; current+=e.pageCount; pos++; }
    rest.splice(pos,0,target);
    for(let i=0;i<rest.length;i++) await db.update(catalogPages).set({sortOrder:i}).where(eq(catalogPages.id,rest[i].id));
    await renumber(entry.catalogId); await audit("update_catalog_page",entry.catalogId,String(id)); refresh(entry.catalogId); return {success:"تنظیمات صفحه ذخیره شد."};
  } catch(e){ return {error:e instanceof Error?e.message:"ذخیره صفحه ناموفق بود"}; }
}
export async function moveCatalogPage(fd: FormData) {
  await requireAdmin(); const id=num(fd,"id"), dir=text(fd,"direction"); const [entry]=await db.select().from(catalogPages).where(eq(catalogPages.id,id)).limit(1); if(!entry)return;
  const entries=await db.select().from(catalogPages).where(eq(catalogPages.catalogId,entry.catalogId)).orderBy(asc(catalogPages.sortOrder)); const i=entries.findIndex(e=>e.id===id); const j=i+(dir==="up"?-1:1); if(j<0||j>=entries.length)return;
  [entries[i],entries[j]]=[entries[j],entries[i]];
  for(let k=0;k<entries.length;k++) await db.update(catalogPages).set({sortOrder:k}).where(eq(catalogPages.id,entries[k].id));
  await renumber(entry.catalogId); await audit("reorder_catalog",entry.catalogId,dir); refresh(entry.catalogId);
}
export async function removeCatalogPage(fd: FormData) {
  await requireAdmin(); const id=num(fd,"id"); const [entry]=await db.select().from(catalogPages).where(eq(catalogPages.id,id)).limit(1); if(!entry)return;
  await db.delete(catalogPages).where(eq(catalogPages.id,id)); await renumber(entry.catalogId); await audit("remove_catalog_artist",entry.catalogId,String(id)); refresh(entry.catalogId);
}
export async function saveCatalogDescription(_prev: unknown, fd: FormData) {
  try {
    await requireAdmin(); const id=num(fd,"artistId"); const shortDescription=text(fd,"shortDescription"), description=text(fd,"description");
    if(shortDescription.length<20||shortDescription.length>700) return {error:"شرح کوتاه باید بین ۲۰ تا ۷۰۰ حرف باشد (حدود ۳ تا ۵ خط)."};
    if(description.length<20||description.length>6000) return {error:"شرح کامل باید بین ۲۰ تا ۶۰۰۰ حرف باشد."};
    const [artist]=await db.select().from(artists).where(eq(artists.id,id)).limit(1); if(!artist)return {error:"هنرمند یافت نشد."};
    await db.update(artists).set({shortDescription,description,businessDesc:description,updatedAt:new Date()}).where(eq(artists.id,id));
    revalidatePath("/catalog"); revalidatePath(`/artists/${artist.slug}`); revalidatePath("/admin/catalog"); return {success:"شرح کسب‌وکار ذخیره شد و در کاتالوگ و پروفایل به‌روز می‌شود."};
  } catch(e){return {error:e instanceof Error?e.message:"ذخیره شرح ناموفق بود"};}
}
