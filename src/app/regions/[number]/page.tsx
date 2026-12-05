import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { regions, artists, categories } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import ArtistCard from "@/components/ArtistCard";
import { ChevronRight, MapPin } from "lucide-react";
export const dynamic="force-dynamic";
export default async function RegionDetail({params}:{params:Promise<{number:string}>}){
  const {number}=await params;
  const num=parseInt(number);
  const rows=await db.select().from(regions).where(eq(regions.number,num)).limit(1);
  if(!rows[0]) notFound();
  const region=rows[0];
  const list=await db.select({
    id:artists.id,firstName:artists.firstName,lastName:artists.lastName,slug:artists.slug,businessName:artists.businessName,bio:artists.bio,avatarUrl:artists.avatarUrl,viewCount:artists.viewCount,isFeatured:artists.isFeatured,
    categoryName:categories.name, regionName:regions.name,
  }).from(artists).leftJoin(categories,eq(artists.categoryId,categories.id)).leftJoin(regions,eq(artists.regionId,regions.id))
    .where(eq(artists.regionId,region.id)).orderBy(desc(artists.createdAt));
  const active=list;
  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-[13px] text-[#777] flex items-center gap-1 mb-5"><Link href="/" className="hover:text-black">خانه</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><Link href="/regions" className="hover:text-black">مناطق شهرداری</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><span className="text-black font-bold">{region.name}</span></nav>
      <div className="relative rounded-[28px] overflow-hidden h-64 mb-8">
        <img src={region.imageUrl} alt={region.name} className="w-full h-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"/>
        <div className="absolute bottom-0 p-7 text-white">
          <span className="bg-[#F2C744] text-black text-xs font-black px-3 py-1.5 rounded-full flex items-center gap-1 w-fit"><MapPin className="w-3.5 h-3.5"/> منطقه {region.number.toLocaleString("fa-IR")}</span>
          <h1 className="text-[30px] font-black mt-3">{region.name}</h1>
          <p className="text-white/80 text-sm mt-1 max-w-2xl leading-7">{region.description}</p>
          <p className="text-sm mt-2 font-bold">{active.length.toLocaleString("fa-IR")} هنرمند و کسب‌وکار فعال در این منطقه</p>
        </div>
      </div>
      {active.length? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{active.map((a:any)=><ArtistCard key={a.id} artist={a}/>)}</div>
      : <div className="bg-white rounded-3xl border border-dashed p-14 text-center"><h2 className="font-black text-lg">هنرمندی در این منطقه ثبت نشده است</h2><p className="text-[#777] text-sm mt-2">به‌زودی پروفایل‌های این منطقه اضافه می‌شوند.</p><Link href="/register" className="inline-block mt-5 bg-[#F2C744] font-black px-6 py-2.5 rounded-full text-sm">ثبت اولین کسب‌وکار این منطقه</Link></div>}
    </main>
  );
}
