import { db } from "@/db";
import { siteSettings, banners } from "@/db/schema";
import { asc } from "drizzle-orm";
import { saveSettings, saveBanner, deleteBanner } from "@/lib/actions";
import { Trash2 } from "lucide-react";
import ConfirmForm from "@/components/ConfirmForm";
export const dynamic="force-dynamic";
export default async function AdminSettings({searchParams}:{searchParams:Promise<any>}){
  const sp=await searchParams; const editId=sp.edit?parseInt(String(sp.edit)):null;
  const settingsRows=await db.select().from(siteSettings);
  const s=Object.fromEntries(settingsRows.map(r=>[r.key,r.value]));
  const bannerRows=await db.select().from(banners).orderBy(asc(banners.sortOrder));
  const editing=editId?bannerRows.find((b:any)=>b.id===editId):null;
  const inp="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-2.5 px-3.5 text-sm";
  const lbl="text-[13px] font-bold block mb-1.5";
  async function actSettings(fd:FormData){ "use server"; await saveSettings(null,fd); }
  async function actBanner(fd:FormData){ "use server"; await saveBanner(null,fd); }
  return (
    <main className="space-y-6">
      <h1 className="text-[24px] font-black">محتوا و تنظیمات سامانه</h1>

      <form action={actSettings} className="bg-white rounded-[24px] border p-6">
        <h2 className="font-black mb-4">تنظیمات عمومی و اطلاعات تماس</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={lbl}>عنوان سامانه</label><input name="site_title" defaultValue={s.site_title||""} className={inp}/></div>
          <div><label className={lbl}>ایمیل تماس</label><input name="contact_email" dir="ltr" defaultValue={s.contact_email||""} className={inp}/></div>
          <div><label className={lbl}>تلفن تماس</label><input name="contact_phone" dir="ltr" defaultValue={s.contact_phone||""} className={inp}/></div>
          <div><label className={lbl}>آدرس</label><input name="contact_address" defaultValue={s.contact_address||""} className={inp}/></div>
          <div><label className={lbl}>اینستاگرام سامانه</label><input name="instagram" dir="ltr" defaultValue={s.instagram||""} className={inp}/></div>
          <div><label className={lbl}>تلگرام سامانه</label><input name="telegram" dir="ltr" defaultValue={s.telegram||""} className={inp}/></div>
        </div>
        <div className="mt-4"><label className={lbl}>توضیح کوتاه سامانه (متا)</label><input name="site_description" defaultValue={s.site_description||""} className={inp}/></div>
        <div className="mt-4"><label className={lbl}>متن «درباره ما» / مأموریت (صفحه اصلی و معرفی طرح)</label><textarea name="about_text" rows={4} defaultValue={s.about_text||""} className={inp}/></div>
        <button className="mt-5 bg-[#F2C744] hover:bg-[#DDAF26] font-black px-7 py-2.5 rounded-full text-sm">ذخیره تنظیمات</button>
      </form>

      <form action={actBanner} className="bg-white rounded-[24px] border p-6">
        <h2 className="font-black mb-4">{editing?"ویرایش بنر صفحه اصلی":"افزودن بنر جدید صفحه اصلی"}</h2>
        <input type="hidden" name="id" value={editing?.id||""}/>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={lbl}>عنوان بنر *</label><input name="title" required defaultValue={editing?.title||""} className={inp}/></div>
          <div><label className={lbl}>لینک مقصد</label><input name="linkUrl" dir="ltr" defaultValue={editing?.linkUrl||"/artists"} className={inp}/></div>
          <div><label className={lbl}>تصویر بنر (لینک)</label><input name="imageUrl" dir="ltr" defaultValue={editing?.imageUrl||""} className={inp}/></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>ترتیب</label><input type="number" name="sortOrder" defaultValue={editing?.sortOrder??0} className={inp}/></div>
            <label className="flex items-center gap-2 mt-6 bg-amber-50 border border-amber-100 rounded-2xl px-3 cursor-pointer h-[44px]"><input type="checkbox" name="isActive" defaultChecked={editing?editing.isActive:true} className="w-4 h-4 accent-[#DDAF26]"/><span className="text-sm font-bold">فعال باشد</span></label>
          </div>
        </div>
        <div className="mt-4"><label className={lbl}>زیرعنوان</label><input name="subtitle" defaultValue={editing?.subtitle||""} className={inp}/></div>
        <div className="flex gap-2 mt-5"><button className="bg-[#292929] text-white font-black px-7 py-2.5 rounded-full text-sm">{editing?"ذخیره بنر":"ایجاد بنر"}</button>{editing && <a href="/admin/settings" className="border font-bold px-5 py-2.5 rounded-full text-sm">انصراف</a>}</div>
      </form>

      <section className="bg-white rounded-[24px] border p-6">
        <h2 className="font-black mb-4">بنرهای فعلی</h2>
        <div className="space-y-3">
          {bannerRows.map((b:any)=>(
            <div key={b.id} className="flex flex-wrap items-center gap-4 border rounded-3xl p-3">
              <img src={b.imageUrl} alt="" className="w-28 h-16 rounded-2xl object-cover"/>
              <div className="flex-1 min-w-[200px]"><b className="text-sm">{b.title}</b><div className="text-xs text-[#777]">{b.subtitle}</div><div className="text-[11px] text-[#999]" dir="ltr">{b.linkUrl} • {b.isActive?"فعال":"غیرفعال"}</div></div>
              <a href={`/admin/settings?edit=${b.id}`} className="bg-[#292929] text-white text-xs font-bold px-4 py-2 rounded-full">ویرایش</a>
              <ConfirmForm action={deleteBanner} message="این بنر حذف شود؟"><input type="hidden" name="id" value={b.id}/><button className="flex items-center gap-1 bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-4 py-2 rounded-full"><Trash2 className="w-3.5 h-3.5"/> حذف</button></ConfirmForm>
            </div>
          ))}
          {bannerRows.length===0 && <p className="text-[#777] text-sm">بنری ثبت نشده است.</p>}
        </div>
        <p className="text-[12px] text-[#999] mt-5 leading-6">مدیریت هنرمندان منتخب از بخش «مدیریت هنرمندان» با دکمه «منتخب» انجام می‌شود و در صفحه اصلی نمایش داده می‌شوند.</p>
      </section>
    </main>
  );
}
