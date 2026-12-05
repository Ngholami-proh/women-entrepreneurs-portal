import Link from "next/link";
import { getRegionsWithCount } from "@/lib/data";
import { ArrowLeft, ChevronRight, MapPin } from "lucide-react";
export const dynamic="force-dynamic";
export const metadata={title:"مناطق شهرداری | بانوان کارآفرین شهر",description:"مشاهده هنرمندان و کسب‌وکارهای زنان کارآفرین بر اساس مناطق شهرداری شهر."};
export default async function RegionsPage(){
  const regs=await getRegionsWithCount();
  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-[13px] text-[#777] flex items-center gap-1 mb-4"><Link href="/" className="hover:text-black">خانه</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><span className="text-black font-bold">مناطق شهرداری</span></nav>
      <h1 className="text-[28px] font-black">مناطق شهرداری</h1>
      <p className="text-[#777] text-sm mt-2 mb-8">هنرمندان و کسب‌وکارهای هر منطقه را جداگانه ببینید و از نزدیک‌ترین تولیدکنندگان شهر خرید کنید.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {regs.map((r:any)=>(
          <Link key={r.id} href={`/regions/${r.number}`} className="group bg-white rounded-[24px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition">
            <div className="relative h-40 overflow-hidden"><img src={r.imageUrl} alt={r.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/><span className="absolute top-3 right-3 bg-[#F2C744] text-black font-black text-xs px-3 py-1.5 rounded-full">منطقه {r.number.toLocaleString("fa-IR")}</span></div>
            <div className="p-5">
              <h2 className="font-black flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#DDAF26]"/> {r.name}</h2>
              <p className="text-[12px] text-[#777] mt-2">{r.artistCount.toLocaleString("fa-IR")} هنرمند • {r.artistCount.toLocaleString("fa-IR")} کسب‌وکار فعال</p>
              <span className="inline-flex items-center gap-1 mt-3 text-sm font-bold text-[#6B7C5E]">مشاهده کسب‌وکارهای منطقه <ArrowLeft className="w-4 h-4"/></span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
