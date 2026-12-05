import { db } from "@/db";
import { regions, artists } from "@/db/schema";
import { eq, asc, count } from "drizzle-orm";
import { saveRegion, deleteRegion } from "@/lib/actions";
import { Trash2, Pencil, Eye } from "lucide-react";
import Link from "next/link";
import ConfirmForm from "@/components/ConfirmForm";
export const dynamic="force-dynamic";
export default async function AdminRegions({searchParams}:{searchParams:Promise<any>}){
  const sp=await searchParams; const editId=sp.edit?parseInt(String(sp.edit)):null;
  const regs=await db.select().from(regions).orderBy(asc(regions.number));
  const editing=editId?regs.find((r:any)=>r.id===editId):null;
  const counts=await db.select({rid:artists.regionId,c:count()}).from(artists).groupBy(artists.regionId);
  const cmap=new Map(counts.map((x:any)=>[x.rid,Number(x.c)]));
  const inp="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-2.5 px-3.5 text-sm";
  const lbl="text-[13px] font-bold block mb-1.5";
  async function act(fd:FormData){ "use server"; await saveRegion(null,fd); }
  return (
    <main>
      <h1 className="text-[24px] font-black mb-5">مدیریت مناطق شهرداری</h1>
      <form action={act} className="bg-white rounded-[24px] border p-6 mb-6">
        <h2 className="font-black mb-4">{editing?"ویرایش منطقه":"ایجاد منطقه جدید"}</h2>
        <input type="hidden" name="id" value={editing?.id||""}/>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={lbl}>نام منطقه *</label><input name="name" required defaultValue={editing?.name||""} placeholder="منطقه پانزده" className={inp}/></div>
          <div><label className={lbl}>شماره منطقه *</label><input type="number" name="number" required defaultValue={editing?.number??""} className={inp}/></div>
          <div><label className={lbl}>تصویر منطقه (لینک)</label><input name="imageUrl" dir="ltr" defaultValue={editing?.imageUrl||""} className={inp}/></div>
          <div><label className={lbl}>ترتیب نمایش</label><input type="number" name="sortOrder" defaultValue={editing?.sortOrder??0} className={inp}/></div>
        </div>
        <div className="mt-4"><label className={lbl}>توضیحات</label><textarea name="description" rows={3} defaultValue={editing?.description||""} className={inp}/></div>
        <div className="flex gap-2 mt-5"><button className="bg-[#F2C744] hover:bg-[#DDAF26] font-black px-7 py-2.5 rounded-full text-sm">{editing?"ذخیره تغییرات":"ایجاد منطقه"}</button>{editing && <a href="/admin/regions" className="border font-bold px-5 py-2.5 rounded-full text-sm">انصراف</a>}</div>
      </form>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {regs.map((r:any)=>(
          <div key={r.id} className="bg-white rounded-3xl border overflow-hidden">
            <div className="relative"><img src={r.imageUrl} alt={r.name} className="h-28 w-full object-cover"/><span className="absolute top-2.5 right-2.5 bg-[#F2C744] text-black text-[11px] font-black px-2.5 py-1 rounded-full">منطقه {r.number.toLocaleString("fa-IR")}</span></div>
            <div className="p-4">
              <b>{r.name}</b>
              <div className="text-xs text-[#777] mt-1">{(cmap.get(r.id)||0).toLocaleString("fa-IR")} هنرمند • {(cmap.get(r.id)||0).toLocaleString("fa-IR")} کسب‌وکار</div>
              <p className="text-xs text-[#777] mt-1.5 leading-6 line-clamp-2">{r.description}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <a href={`/admin/regions?edit=${r.id}`} className="flex items-center gap-1 bg-[#292929] text-white text-xs font-bold px-3.5 py-1.5 rounded-full"><Pencil className="w-3.5 h-3.5"/> ویرایش</a>
                <Link href={`/regions/${r.number}`} target="_blank" className="flex items-center gap-1 border text-xs font-bold px-3.5 py-1.5 rounded-full"><Eye className="w-3.5 h-3.5"/> مشاهده عمومی</Link>
                <ConfirmForm action={deleteRegion} message="این منطقه حذف شود؟"><input type="hidden" name="id" value={r.id}/><button className="flex items-center gap-1 bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-3.5 py-1.5 rounded-full"><Trash2 className="w-3.5 h-3.5"/> حذف</button></ConfirmForm>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
