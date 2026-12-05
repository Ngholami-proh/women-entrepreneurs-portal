import Link from "next/link";
import { db } from "@/db";
import { artists, categories, regions } from "@/db/schema";
import { eq, and, or, ilike, desc, asc, count } from "drizzle-orm";
import { Search, Plus, Pencil, Trash2, Star, Eye, CheckCircle, XCircle, Ban } from "lucide-react";
import { deleteArtist, setArtistStatus, toggleFeatured } from "@/lib/actions";
import ConfirmForm from "@/components/ConfirmForm";

export const dynamic="force-dynamic";
const PER=10;
export default async function AdminArtists({searchParams}:{searchParams:Promise<any>}){
  const sp=await searchParams; const q=String(sp.q||""); const status=String(sp.status||""); const page=Math.max(1,parseInt(String(sp.page||"1"))||1);
  const conds:any[]=[]; if(q) conds.push(or(ilike(artists.firstName,`%${q}%`),ilike(artists.lastName,`%${q}%`),ilike(artists.businessName,`%${q}%`))); if(status) conds.push(eq(artists.status,status));
  const totalRows=await db.select({c:count()}).from(artists).where(conds.length?and(...conds):undefined);
  const total=Number(totalRows[0].c); const pages=Math.max(1,Math.ceil(total/PER));
  const rows=await db.select({a:artists,cat:categories.name,reg:regions.name}).from(artists).leftJoin(categories,eq(artists.categoryId,categories.id)).leftJoin(regions,eq(artists.regionId,regions.id)).where(conds.length?and(...conds):undefined).orderBy(desc(artists.createdAt)).limit(PER).offset((page-1)*PER);
  const statusLabel:any={approved:"فعال / تأیید شده",pending:"در انتظار تأیید",inactive:"غیرفعال",rejected:"رد شده"};
  const statusColor:any={approved:"bg-green-100 text-green-700",pending:"bg-amber-100 text-amber-800",inactive:"bg-gray-100 text-gray-600",rejected:"bg-red-100 text-red-700"};
  const pageUrl=(p:number)=>`/admin/artists?${new URLSearchParams({...(q?{q}:{}),...(status?{status}:{}),page:String(p)}).toString()}`;

  return (
    <main>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div><h1 className="text-[24px] font-black">مدیریت هنرمندان</h1><p className="text-[#777] text-sm mt-1">{total.toLocaleString("fa-IR")} هنرمند در سامانه</p></div>
        <Link href="/admin/artists/new" className="bg-[#F2C744] hover:bg-[#DDAF26] font-black text-sm px-5 py-2.5 rounded-full flex items-center gap-1"><Plus className="w-4 h-4"/> افزودن هنرمند</Link>
      </div>
      <form method="get" className="bg-white rounded-3xl border p-4 flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]"><Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/><input name="q" defaultValue={q} placeholder="جستجو در نام یا کسب‌وکار..." className="w-full bg-[#F8F8F6] border rounded-full py-2.5 pr-9 pl-3 text-sm"/></div>
        <select name="status" defaultValue={status} className="bg-[#F8F8F6] border rounded-full py-2.5 px-3 text-sm"><option value="">همه وضعیت‌ها</option><option value="approved">فعال</option><option value="pending">در انتظار تأیید</option><option value="inactive">غیرفعال</option><option value="rejected">رد شده</option></select>
        <button className="bg-[#292929] text-white font-bold text-sm px-6 py-2.5 rounded-full">جستجو</button>
        {(q||status) && <Link href="/admin/artists" className="text-red-600 font-bold text-sm px-3 py-2.5">پاک کردن فیلتر</Link>}
      </form>

      <div className="bg-white rounded-[24px] border overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[820px]">
          <thead><tr className="bg-[#F8F8F6] text-[#777] text-[12px]"><th className="text-right p-4 font-bold">هنرمند</th><th className="text-right p-4 font-bold">کسب‌وکار / دسته / منطقه</th><th className="text-right p-4 font-bold">بازدید</th><th className="text-right p-4 font-bold">وضعیت</th><th className="text-right p-4 font-bold">عملیات</th></tr></thead>
          <tbody className="divide-y">
            {rows.map(({a,cat,reg}:any)=>(
              <tr key={a.id} className="hover:bg-amber-50/40">
                <td className="p-4"><div className="flex items-center gap-3"><img src={a.avatarUrl} alt="" className="w-11 h-11 rounded-full object-cover"/><div><div className="font-black">{a.firstName} {a.lastName} {a.isFeatured && <Star className="w-3.5 h-3.5 inline text-[#DDAF26] fill-[#DDAF26]"/>}</div><div className="text-[11px] text-[#999]" dir="ltr">/{a.slug}</div></div></div></td>
                <td className="p-4"><div className="font-bold">{a.businessName}</div><div className="text-xs text-[#777] mt-0.5">{cat||"—"} • {reg||"—"}</div></td>
                <td className="p-4 font-bold">{Number(a.viewCount).toLocaleString("fa-IR")}</td>
                <td className="p-4"><span className={`text-[11px] font-black px-2.5 py-1 rounded-full ${statusColor[a.status]}`}>{statusLabel[a.status]||a.status}</span></td>
                <td className="p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link href={`/admin/artists/${a.id}`} className="bg-[#292929] text-white text-[12px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1"><Pencil className="w-3.5 h-3.5"/> ویرایش</Link>
                    <Link href={`/artists/${a.slug}`} target="_blank" className="border text-[12px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1"><Eye className="w-3.5 h-3.5"/> پروفایل</Link>
                    <form action={toggleFeatured}><input type="hidden" name="id" value={a.id}/><button title="منتخب" className={`text-[12px] font-bold px-3 py-1.5 rounded-full border ${a.isFeatured?"bg-[#F2C744] border-[#F2C744]":"hover:border-[#F2C744]"}`}>منتخب</button></form>
                    {a.status!=="approved" && <form action={setArtistStatus}><input type="hidden" name="id" value={a.id}/><input type="hidden" name="status" value="approved"/><button className="bg-green-600 text-white text-[12px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5"/> تأیید</button></form>}
                    {a.status==="approved" && <form action={setArtistStatus}><input type="hidden" name="id" value={a.id}/><input type="hidden" name="status" value="inactive"/><button className="bg-gray-100 text-[12px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1"><Ban className="w-3.5 h-3.5"/> غیرفعال</button></form>}
                    {a.status!=="rejected" && <form action={setArtistStatus}><input type="hidden" name="id" value={a.id}/><input type="hidden" name="status" value="rejected"/><button className="bg-red-50 text-red-600 border border-red-100 text-[12px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1"><XCircle className="w-3.5 h-3.5"/> رد</button></form>}
                    <ConfirmForm action={deleteArtist} message={`حذف «${a.firstName} ${a.lastName}» قطعی است؟`}><input type="hidden" name="id" value={a.id}/><button className="bg-red-600 text-white w-8 h-8 rounded-full grid place-items-center"><Trash2 className="w-4 h-4"/></button></ConfirmForm>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {rows.length===0 && <div className="p-12 text-center text-[#777]">هنرمندی با این فیلتر یافت نشد.</div>}
      </div>
      {pages>1 && <div className="flex justify-center gap-2 mt-6">{Array.from({length:pages},(_,i)=>i+1).map(p=><Link key={p} href={pageUrl(p)} className={`w-10 h-10 grid place-items-center rounded-full font-bold text-sm ${p===page?"bg-[#F2C744]":"bg-white border"}`}>{p.toLocaleString("fa-IR")}</Link>)}</div>}
    </main>
  );
}
