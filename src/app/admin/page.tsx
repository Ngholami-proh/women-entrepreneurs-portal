import Link from "next/link";
import { db } from "@/db";
import { artists, categories, regions, registrationRequests, profileViews, users } from "@/db/schema";
import { eq, count, sql } from "drizzle-orm";
import { Users, UserCheck, Inbox, LayoutGrid, MapPin, Eye, ArrowLeft } from "lucide-react";

export const dynamic="force-dynamic";
export const metadata={title:"داشبورد مدیریت | بانوان کارآفرین شهر"};

export default async function AdminDashboard(){
  const [totalA]=await db.select({c:count()}).from(artists);
  const [approved]=await db.select({c:count()}).from(artists).where(eq(artists.status,"approved"));
  const [pendingArtists]=await db.select({c:count()}).from(artists).where(eq(artists.status,"pending"));
  const [pendingReq]=await db.select({c:count()}).from(registrationRequests).where(eq(registrationRequests.status,"pending"));
  const [catCount]=await db.select({c:count()}).from(categories);
  const [regCount]=await db.select({c:count()}).from(regions);
  const [viewRows]=await db.select({c:sql<number>`coalesce(sum(view_count),0)`}).from(artists);
  const [pv]=await db.select({c:count()}).from(profileViews);
  const [userCount]=await db.select({c:count()}).from(users);

  // monthly registrations (artists createdAt by month - last 6 months labels fa)
  const monthly=await db.select({ m: sql<string>`to_char(date_trunc('month', created_at),'YYYY-MM')`, c: count() }).from(artists).groupBy(sql`date_trunc('month', created_at)`).orderBy(sql`date_trunc('month', created_at)`);
  const maxMonthly=Math.max(1,...monthly.map((x:any)=>Number(x.c)));
  // by category
  const byCat=await db.select({name:categories.name,c:count()}).from(artists).leftJoin(categories,eq(artists.categoryId,categories.id)).groupBy(categories.name).orderBy(sql`count(*) desc`).limit(6);
  const maxCat=Math.max(1,...byCat.map((x:any)=>Number(x.c)));
  // by region
  const byReg=await db.select({name:regions.name,c:count()}).from(artists).leftJoin(regions,eq(artists.regionId,regions.id)).groupBy(regions.name).orderBy(sql`count(*) desc`).limit(8);
  const maxReg=Math.max(1,...byReg.map((x:any)=>Number(x.c)));
  // top viewed
  const top=await db.select().from(artists).orderBy(sql`view_count desc`).limit(5);
  const recentReq=await db.select().from(registrationRequests).orderBy(sql`created_at desc`).limit(5);

  const cards=[
    {icon:Users,label:"کل هنرمندان",value:Number(totalA.c),color:"bg-amber-100 text-amber-700"},
    {icon:UserCheck,label:"پروفایل‌های فعال",value:Number(approved.c),color:"bg-green-100 text-green-700"},
    {icon:Inbox,label:"درخواست در انتظار تأیید",value:Number(pendingReq.c)+Number(pendingArtists.c),color:"bg-orange-100 text-orange-700",href:"/admin/requests"},
    {icon:LayoutGrid,label:"دسته‌بندی‌ها",value:Number(catCount.c),color:"bg-blue-100 text-blue-700"},
    {icon:MapPin,label:"مناطق تحت پوشش",value:Number(regCount.c),color:"bg-purple-100 text-purple-700"},
    {icon:Eye,label:"بازدید پروفایل‌ها",value:Number(viewRows.c||0),color:"bg-pink-100 text-pink-700"},
  ];

  return (
    <main>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div><h1 className="text-[26px] font-black">داشبورد مدیریت</h1><p className="text-[#777] text-sm mt-1">آمار واقعی سامانه از دیتابیس • {Number(userCount.c).toLocaleString("fa-IR")} کاربر ثبت‌شده</p></div>
        <div className="flex gap-2"><Link href="/admin/artists/new" className="bg-[#F2C744] hover:bg-[#DDAF26] font-black text-sm px-5 py-2.5 rounded-full">+ افزودن هنرمند</Link><Link href="/admin/requests" className="bg-[#292929] text-white font-bold text-sm px-5 py-2.5 rounded-full">بررسی درخواست‌ها</Link></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        {cards.map(c=>(
          <div key={c.label} className="bg-white rounded-3xl border p-5">
            <div className={`w-10 h-10 rounded-2xl grid place-items-center ${c.color}`}><c.icon className="w-5 h-5"/></div>
            <div className="text-[24px] font-black mt-3">{c.value.toLocaleString("fa-IR")}</div>
            <div className="text-[12px] text-[#777]">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <section className="bg-white rounded-[24px] border p-6">
          <h2 className="font-black mb-1">آمار ثبت‌نام ماهانه</h2><p className="text-xs text-[#999] mb-5">تعداد هنرمندان ثبت‌شده در هر ماه (میلادی)</p>
          {monthly.length? <div className="flex items-end gap-3 h-44">{monthly.map((m:any,i:number)=>(
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-xs font-bold">{Number(m.c).toLocaleString("fa-IR")}</span>
              <div className="w-full bg-[#F2C744] rounded-t-2xl hover:bg-[#DDAF26] transition" style={{height:`${Math.max(12, Number(m.c)/maxMonthly*130)}px`}} title={`${m.m}: ${m.c}`}/>
              <span className="text-[10px] text-[#999]" dir="ltr">{String(m.m).slice(2)}</span>
            </div>))}</div> : <p className="text-[#777] text-sm">داده‌ای نیست.</p>}
        </section>
        <section className="bg-white rounded-[24px] border p-6">
          <h2 className="font-black mb-1">روند بازدید پروفایل‌ها</h2><p className="text-xs text-[#999] mb-5">مجموع بازدید ثبت‌شده: {Number(pv.c).toLocaleString("fa-IR")} رویداد • مجموع شمارنده: {Number(viewRows.c||0).toLocaleString("fa-IR")}</p>
          <div className="space-y-3">
            {top.map((a:any)=>(
              <div key={a.id} className="flex items-center gap-3">
                <img src={a.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover"/>
                <div className="flex-1 min-w-0"><div className="flex justify-between text-[13px]"><span className="font-bold truncate">{a.firstName} {a.lastName} — {a.businessName}</span><span className="font-black shrink-0">{Number(a.viewCount).toLocaleString("fa-IR")}</span></div>
                <div className="h-2.5 bg-gray-100 rounded-full mt-1.5 overflow-hidden"><div className="h-full bg-[#6B7C5E] rounded-full" style={{width:`${Math.max(4, Number(a.viewCount)/Math.max(1,...top.map((x:any)=>Number(x.viewCount)))*100)}%`}}/></div></div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        <section className="bg-white rounded-[24px] border p-6">
          <h2 className="font-black mb-5">توزیع مشاغل بر اساس دسته‌بندی</h2>
          <div className="space-y-3.5">{byCat.map((x:any,i:number)=>(
            <div key={i}><div className="flex justify-between text-[13px] mb-1.5"><span className="font-bold">{x.name||"بدون دسته"}</span><span>{Number(x.c).toLocaleString("fa-IR")}</span></div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#F2C744] rounded-full" style={{width:`${Number(x.c)/maxCat*100}%`}}/></div></div>
          ))}</div>
        </section>
        <section className="bg-white rounded-[24px] border p-6">
          <h2 className="font-black mb-5">توزیع هنرمندان بر اساس منطقه</h2>
          <div className="space-y-3.5">{byReg.map((x:any,i:number)=>(
            <div key={i}><div className="flex justify-between text-[13px] mb-1.5"><span className="font-bold">{x.name||"—"}</span><span>{Number(x.c).toLocaleString("fa-IR")}</span></div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#6B7C5E] rounded-full" style={{width:`${Number(x.c)/maxReg*100}%`}}/></div></div>
          ))}</div>
        </section>
      </div>

      <section className="bg-white rounded-[24px] border p-6">
        <div className="flex justify-between items-center mb-4"><h2 className="font-black">آخرین درخواست‌های ثبت‌نام</h2><Link href="/admin/requests" className="text-sm font-bold text-[#6B7C5E] flex items-center gap-1">همه درخواست‌ها <ArrowLeft className="w-4 h-4"/></Link></div>
        <div className="divide-y">
          {recentReq.map((r:any)=>(
            <div key={r.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm"><span><b>{r.firstName} {r.lastName}</b> — {r.businessName}</span><span className={`text-[11px] font-black px-2.5 py-1 rounded-full ${r.status==="pending"?"bg-amber-100 text-amber-800":r.status==="approved"?"bg-green-100 text-green-700":"bg-red-100 text-red-700"}`}>{r.status==="pending"?"در انتظار تأیید":r.status==="approved"?"تأیید شده":"رد شده"}</span></div>
          ))}
          {recentReq.length===0 && <p className="text-[#777] text-sm py-4">درخواستی ثبت نشده است.</p>}
        </div>
      </section>
    </main>
  );
}
