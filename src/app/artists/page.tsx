import Link from "next/link";
import { db } from "@/db";
import { artists, categories, regions } from "@/db/schema";
import { eq, and, or, ilike, desc, asc, count } from "drizzle-orm";
import { Search, Filter, X, ChevronRight, ChevronLeft } from "lucide-react";
import ArtistCard, { ArtistCardSkeleton } from "@/components/ArtistCard";
import { ensureSeeded } from "@/lib/seed";
import { Suspense } from "react";

export const dynamic = "force-dynamic";
const PER = 9;

async function ArtistsInner({ searchParams }: { searchParams: Promise<any> }) {
  await ensureSeeded();
  const sp = await searchParams;
  const q = String(sp.q || "");
  const category = String(sp.category || "");
  const region = String(sp.region || "");
  const activity = String(sp.activity || "");
  const sort = String(sp.sort || "newest");
  const page = Math.max(1, parseInt(String(sp.page || "1")) || 1);

  const cats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const regs = await db.select().from(regions).orderBy(asc(regions.number));
  const catBySlug = Object.fromEntries(cats.map((c:any)=>[c.slug,c.id]));
  const regByNum = Object.fromEntries(regs.map((r:any)=>[String(r.number),r.id]));

  const conditions: any[] = [eq(artists.status, "approved")];
  if (q) conditions.push(or(ilike(artists.firstName, `%${q}%`), ilike(artists.lastName, `%${q}%`), ilike(artists.businessName, `%${q}%`)));
  if (category && catBySlug[category]) conditions.push(eq(artists.categoryId, catBySlug[category]));
  if (region && regByNum[region]) conditions.push(eq(artists.regionId, regByNum[region]));
  if (activity) conditions.push(eq(artists.activityType, activity));

  const totalRows = await db.select({c:count()}).from(artists).where(and(...conditions));
  const total = Number(totalRows[0].c);
  const pages = Math.max(1, Math.ceil(total / PER));

  const order = sort === "alpha" ? asc(artists.firstName) : desc(artists.createdAt);
  const rows = await db.select({
    id: artists.id, firstName: artists.firstName, lastName: artists.lastName, slug: artists.slug, businessName: artists.businessName,
    bio: artists.bio, avatarUrl: artists.avatarUrl, viewCount: artists.viewCount, isFeatured: artists.isFeatured,
    categoryName: categories.name, regionName: regions.name,
  }).from(artists)
    .leftJoin(categories, eq(artists.categoryId, categories.id))
    .leftJoin(regions, eq(artists.regionId, regions.id))
    .where(and(...conditions)).orderBy(order).limit(PER).offset((page-1)*PER);

  const hasFilter = q||category||region||activity;
  const pageUrl = (p:number)=>{ const params=new URLSearchParams(); if(q)params.set("q",q); if(category)params.set("category",category); if(region)params.set("region",region); if(activity)params.set("activity",activity); if(sort&&sort!=="newest")params.set("sort",sort); params.set("page",String(p)); return `/artists?${params.toString()}`; };

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-[13px] text-[#777] flex items-center gap-1 mb-4"><Link href="/" className="hover:text-black">خانه</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><span className="text-black font-bold">بانک هنرمندان</span></nav>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div><h1 className="text-[28px] font-black">بانک هنرمندان و کسب‌وکارها</h1><p className="text-[#777] text-sm mt-1">{total.toLocaleString("fa-IR")} نتیجه یافت شد {hasFilter && "— فیلتر فعال است"}</p></div>
      </div>

      <form method="get" className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-4 lg:p-5 mb-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input name="q" defaultValue={q} placeholder="جستجوی نام یا کسب‌وکار..." className="w-full bg-[#F8F8F6] border border-gray-200 rounded-full py-2.5 pr-9 pl-3 text-sm"/>
          </div>
          <select name="category" defaultValue={category} className="bg-[#F8F8F6] border border-gray-200 rounded-full py-2.5 px-3 text-sm">
            <option value="">همه دسته‌بندی‌ها</option>
            {cats.map((c:any)=><option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <select name="region" defaultValue={region} className="bg-[#F8F8F6] border border-gray-200 rounded-full py-2.5 px-3 text-sm">
            <option value="">همه مناطق</option>
            {regs.map((r:any)=><option key={r.id} value={r.number}>{r.name}</option>)}
          </select>
          <select name="activity" defaultValue={activity} className="bg-[#F8F8F6] border border-gray-200 rounded-full py-2.5 px-3 text-sm">
            <option value="">نوع فعالیت: همه</option>
            {["خانگی","کارگاهی","فروشگاهی","آنلاین"].map(a=><option key={a} value={a}>{a}</option>)}
          </select>
          <select name="sort" defaultValue={sort} className="bg-[#F8F8F6] border border-gray-200 rounded-full py-2.5 px-3 text-sm">
            <option value="newest">مرتب‌سازی: جدیدترین</option>
            <option value="alpha">مرتب‌سازی: الفبایی</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="bg-[#F2C744] hover:bg-[#DDAF26] font-black text-sm px-6 py-2.5 rounded-full flex items-center gap-2"><Filter className="w-4 h-4"/> اعمال فیلتر</button>
          {hasFilter && <Link href="/artists" className="bg-red-50 text-red-600 border border-red-100 font-bold text-sm px-5 py-2.5 rounded-full flex items-center gap-1"><X className="w-4 h-4"/> پاک کردن فیلترها</Link>}
          <div className="flex flex-wrap gap-1.5 mr-auto">
            {cats.slice(0,5).map((c:any)=><Link key={c.id} href={`/artists?category=${c.slug}`} className={`text-[12px] px-3 py-1.5 rounded-full border ${category===c.slug?"bg-black text-white":"bg-white hover:border-[#F2C744]"}`}>{c.name}</Link>)}
          </div>
        </div>
      </form>

      {rows.length===0 ? (
        <div className="bg-white rounded-[28px] border border-dashed border-gray-200 p-14 text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="font-black text-xl">نتیجه‌ای پیدا نشد</h2>
          <p className="text-[#777] text-sm mt-2">با فیلترهای فعلی هنرمندی وجود ندارد. فیلترها را تغییر دهید یا پاک کنید.</p>
          <Link href="/artists" className="inline-block mt-5 bg-[#F2C744] font-black px-6 py-2.5 rounded-full text-sm">مشاهده همه هنرمندان</Link>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{rows.map((a:any)=><ArtistCard key={a.id} artist={a}/>)}</div>
          {pages>1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {page>1 && <Link href={pageUrl(page-1)} className="w-10 h-10 grid place-items-center rounded-full bg-white border hover:border-[#F2C744]"><ChevronRight className="w-4 h-4"/></Link>}
              {Array.from({length:pages},(_,i)=>i+1).map(p=>(
                <Link key={p} href={pageUrl(p)} className={`w-10 h-10 grid place-items-center rounded-full font-bold text-sm ${p===page?"bg-[#F2C744]":"bg-white border hover:border-[#F2C744]"}`}>{p.toLocaleString("fa-IR")}</Link>
              ))}
              {page<pages && <Link href={pageUrl(page+1)} className="w-10 h-10 grid place-items-center rounded-full bg-white border hover:border-[#F2C744]"><ChevronLeft className="w-4 h-4"/></Link>}
            </div>
          )}
        </>
      )}
    </main>
  );
}
export default function ArtistsPage(props:{searchParams:Promise<any>}){
  return <Suspense fallback={<main className="max-w-7xl mx-auto px-4 py-8"><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{Array.from({length:6}).map((_,i)=><ArtistCardSkeleton key={i}/>)}</div></main>}><ArtistsInner {...props}/></Suspense>
}
export const metadata={title:"بانک هنرمندان | بانوان کارآفرین شهر",description:"جستجو و فیلتر هنرمندان و کسب‌وکارهای زنان کارآفرین شهر بر اساس دسته‌بندی و منطقه شهرداری."};
