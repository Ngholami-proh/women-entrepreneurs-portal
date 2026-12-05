import Link from "next/link";
import { getCategoriesWithCount } from "@/lib/data";
import { ArrowLeft, ChevronRight } from "lucide-react";
export const dynamic="force-dynamic";
export const metadata={title:"دسته‌بندی مشاغل | بانوان کارآفرین شهر",description:"دسته‌بندی‌های شغلی زنان کارآفرین شهر شامل بافتنی، عروسک‌سازی، صنایع دستی و محصولات خانگی."};
export default async function CategoriesPage(){
  const cats=await getCategoriesWithCount();
  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-[13px] text-[#777] flex items-center gap-1 mb-4"><Link href="/" className="hover:text-black">خانه</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><span className="text-black font-bold">دسته‌بندی مشاغل</span></nav>
      <h1 className="text-[28px] font-black">دسته‌بندی مشاغل</h1>
      <p className="text-[#777] text-sm mt-2 mb-8">بر اساس دسته مورد علاقه‌تان، هنرمندان و کسب‌وکارهای مرتبط را پیدا کنید.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cats.map((c:any)=>(
          <Link key={c.id} href={`/artists?category=${c.slug}`} className="group bg-white rounded-[24px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition">
            <div className="h-48 overflow-hidden"><img src={c.imageUrl} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/></div>
            <div className="p-5">
              <div className="flex justify-between items-start gap-2"><h2 className="font-black text-[17px]">{c.name}</h2><span className="bg-amber-50 text-[#8a6d0b] text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0">{c.artistCount.toLocaleString("fa-IR")} کسب‌وکار</span></div>
              <p className="text-[13px] text-[#777] leading-6 mt-2 line-clamp-2">{c.description}</p>
              <span className="inline-flex items-center gap-1 mt-4 text-sm font-bold text-[#6B7C5E]">مشاهده کسب‌وکارها <ArrowLeft className="w-4 h-4"/></span>
            </div>
          </Link>
        ))}
      </div>
      {cats.length===0 && <div className="bg-white rounded-3xl p-12 text-center text-[#777]">دسته‌بندی‌ای ثبت نشده است.</div>}
    </main>
  );
}
