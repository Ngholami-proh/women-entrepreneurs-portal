import { db } from "@/db";
import { categories } from "@/db/schema";
import { artists } from "@/db/schema";
import { eq, asc, count } from "drizzle-orm";
import { saveCategory, deleteCategory } from "@/lib/actions";
import { Trash2, Pencil } from "lucide-react";
import ConfirmForm from "@/components/ConfirmForm";

export const dynamic="force-dynamic";
export default async function AdminCategories({searchParams}:{searchParams:Promise<any>}){
  const sp=await searchParams; const editId=sp.edit?parseInt(String(sp.edit)):null;
  const cats=await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const editing=editId?cats.find((c:any)=>c.id===editId):null;
  const counts=await db.select({cid:artists.categoryId,c:count()}).from(artists).groupBy(artists.categoryId);
  const cmap=new Map(counts.map((x:any)=>[x.cid,Number(x.c)]));
  const inp="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-2.5 px-3.5 text-sm";
  const lbl="text-[13px] font-bold block mb-1.5";
  return (
    <main>
      <h1 className="text-[24px] font-black mb-5">مدیریت دسته‌بندی‌ها</h1>
      <form action={async (fd:FormData)=>{ "use server"; await saveCategory(null,fd); }} className="bg-white rounded-[24px] border p-6 mb-6">
        <h2 className="font-black mb-4">{editing?"ویرایش دسته‌بندی":"ایجاد دسته‌بندی جدید"}</h2>
        <input type="hidden" name="id" value={editing?.id||""}/>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={lbl}>نام دسته *</label><input name="name" required defaultValue={editing?.name||""} className={inp}/></div>
          <div><label className={lbl}>اسلاگ (انگلیسی خوانا)</label><input name="slug" dir="ltr" defaultValue={editing?.slug||""} placeholder="knitting" className={inp}/></div>
          <div><label className={lbl}>تصویر دسته (لینک)</label><input name="imageUrl" dir="ltr" defaultValue={editing?.imageUrl||""} className={inp}/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>آیکون</label><select name="icon" defaultValue={editing?.icon||"Sparkles"} className={inp}><option>Sparkles</option><option>Heart</option><option>Palette</option><option>Gem</option><option>Shirt</option><option>Hand</option><option>Flame</option><option>Cookie</option><option>Home</option><option>Scissors</option></select></div>
            <div><label className={lbl}>ترتیب نمایش</label><input type="number" name="sortOrder" defaultValue={editing?.sortOrder??0} className={inp}/></div>
          </div>
        </div>
        <div className="mt-4"><label className={lbl}>توضیحات</label><textarea name="description" rows={3} defaultValue={editing?.description||""} className={inp}/></div>
        <div className="flex gap-2 mt-5">
          <button className="bg-[#F2C744] hover:bg-[#DDAF26] font-black px-7 py-2.5 rounded-full text-sm">{editing?"ذخیره تغییرات":"ایجاد دسته‌بندی"}</button>
          {editing && <a href="/admin/categories" className="border font-bold px-5 py-2.5 rounded-full text-sm">انصراف</a>}
        </div>
      </form>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cats.map((c:any)=>(
          <div key={c.id} className="bg-white rounded-3xl border overflow-hidden">
            <img src={c.imageUrl} alt={c.name} className="h-32 w-full object-cover"/>
            <div className="p-4">
              <div className="flex justify-between gap-2"><b>{c.name}</b><span className="text-[11px] bg-amber-50 px-2 py-1 rounded-full font-bold shrink-0">{(cmap.get(c.id)||0).toLocaleString("fa-IR")} کسب‌وکار</span></div>
              <p className="text-xs text-[#777] mt-1.5 leading-6 line-clamp-2">{c.description}</p>
              <div className="text-[11px] text-[#999] mt-1" dir="ltr">{c.slug} • order {c.sortOrder}</div>
              <div className="flex gap-2 mt-3">
                <a href={`/admin/categories?edit=${c.id}`} className="flex items-center gap-1 bg-[#292929] text-white text-xs font-bold px-3.5 py-1.5 rounded-full"><Pencil className="w-3.5 h-3.5"/> ویرایش</a>
                <ConfirmForm action={deleteCategory} message="این دسته‌بندی حذف شود؟ هنرمندان آن بدون دسته می‌شوند."><input type="hidden" name="id" value={c.id}/><button className="flex items-center gap-1 bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-3.5 py-1.5 rounded-full"><Trash2 className="w-3.5 h-3.5"/> حذف</button></ConfirmForm>
              </div>
            </div>
          </div>
        ))}
      </div>
      {cats.length===0 && <div className="bg-white rounded-3xl border p-12 text-center text-[#777]">دسته‌بندی‌ای ثبت نشده است.</div>}
    </main>
  );
}
