"use client";
import { useState, useTransition } from "react";
import { useActionState } from "react";
import { updateOwnArtist, addGalleryImage, deleteGalleryImage, changePassword } from "@/lib/actions";
import { Trash2, ImagePlus, KeyRound, Save } from "lucide-react";

const inp="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-2.5 px-3.5 text-sm";
const lbl="text-[13px] font-bold block mb-1.5";

function fileToDataUrl(file:File):Promise<string>{ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result)); r.onerror=rej; r.readAsDataURL(file); }); }

export default function ArtistDashboardForms({artist,categories,regions,gallery}:{artist:any,categories:any[],regions:any[],gallery:any[]}){
  const [editState,editAction,editPending]=useActionState(updateOwnArtist, null as any);
  const [galState,galAction,galPending]=useActionState(addGalleryImage, null as any);
  const [pwState,pwAction,pwPending]=useActionState(changePassword, null as any);
  const [pendingDel,startDel]=useTransition();
  const [preview,setPreview]=useState("");

  async function onFile(e:any){ const f=e.target.files?.[0]; if(f){ const u=await fileToDataUrl(f); setPreview(u); const inpEl=document.getElementById("galUrl") as HTMLInputElement; if(inpEl) inpEl.value=u; } }

  return (
    <div className="space-y-6">
      {/* Profile edit */}
      <form action={editAction} className="bg-white rounded-[24px] border p-6">
        <h2 className="font-black text-lg mb-1">ویرایش اطلاعات پروفایل و کسب‌وکار</h2>
        <p className="text-xs text-[#777] mb-5">تغییر اطلاعات حساس پس از ذخیره توسط مدیر بازبینی می‌شود.</p>
        {editState?.success && <div className="bg-green-50 border border-green-100 text-green-700 rounded-2xl px-4 py-3 text-sm mb-4">{editState.success}</div>}
        {editState?.error && <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm mb-4">{editState.error}</div>}
        <input type="hidden" name="artistId" value={artist.id}/>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={lbl}>نام</label><input name="firstName" defaultValue={artist.firstName} className={inp}/></div>
          <div><label className={lbl}>نام خانوادگی</label><input name="lastName" defaultValue={artist.lastName} className={inp}/></div>
          <div><label className={lbl}>نام کسب‌وکار</label><input name="businessName" defaultValue={artist.businessName} className={inp}/></div>
          <div><label className={lbl}>تصویر پروفایل (لینک)</label><input name="avatarUrl" defaultValue={artist.avatarUrl} dir="ltr" className={inp}/></div>
          <div><label className={lbl}>دسته‌بندی</label><select name="categoryId" defaultValue={artist.categoryId||""} className={inp}><option value="">انتخاب...</option>{categories.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className={lbl}>منطقه شهرداری</label><select name="regionId" defaultValue={artist.regionId||""} className={inp}><option value="">انتخاب...</option>{regions.map((r:any)=><option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
          <div><label className={lbl}>شماره تماس</label><input name="phone" defaultValue={artist.phone} dir="ltr" className={inp}/></div>
          <div><label className={lbl}>تلفن کاری</label><input name="workPhone" defaultValue={artist.workPhone} dir="ltr" className={inp}/></div>
          <div><label className={lbl}>اینستاگرام</label><input name="instagram" defaultValue={artist.instagram} dir="ltr" className={inp}/></div>
          <div><label className={lbl}>سابقه فعالیت</label><input name="experience" defaultValue={artist.experience} className={inp}/></div>
        </div>
        <div className="mt-4"><label className={lbl}>بیوگرافی کوتاه</label><textarea name="bio" rows={3} defaultValue={artist.bio} className={inp}/></div>
        <div className="mt-4"><label className={lbl}>توضیح کسب‌وکار</label><textarea name="description" rows={4} defaultValue={artist.description||artist.businessDesc} className={inp}/></div>
        <div className="mt-4"><label className={lbl}>شرح کوتاه کاتالوگ (۳ تا ۵ خط)</label><textarea name="shortDescription" rows={3} maxLength={700} defaultValue={artist.shortDescription||""} className={inp}/></div>
        <button disabled={editPending} className="mt-5 bg-[#F2C744] hover:bg-[#DDAF26] font-black px-7 py-3 rounded-full text-sm flex items-center gap-2 disabled:opacity-60"><Save className="w-4 h-4"/> {editPending?"در حال ذخیره...":"ذخیره تغییرات"}</button>
      </form>

      {/* Gallery */}
      <section className="bg-white rounded-[24px] border p-6">
        <h2 className="font-black text-lg mb-4">مدیریت تصاویر گالری</h2>
        {galState?.success && <div className="bg-green-50 border border-green-100 text-green-700 rounded-2xl px-4 py-3 text-sm mb-4">{galState.success}</div>}
        {galState?.error && <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm mb-4">{galState.error}</div>}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
          {gallery.map((g:any)=>(
            <div key={g.id} className="relative rounded-2xl overflow-hidden h-32 group">
              <img src={g.imageUrl} alt={g.caption||"نمونه کار"} className="w-full h-full object-cover"/>
              <form action={deleteGalleryImage} onSubmit={e=>{ if(!confirm("این تصویر از گالری حذف شود؟")) e.preventDefault(); }} className="absolute top-2 left-2">
                <input type="hidden" name="id" value={g.id}/>
                <button className="bg-red-600 text-white w-8 h-8 rounded-full grid place-items-center shadow"><Trash2 className="w-4 h-4"/></button>
              </form>
              {g.caption && <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[11px] px-2 py-1.5">{g.caption}</span>}
            </div>
          ))}
          {gallery.length===0 && <p className="text-[#777] text-sm col-span-full">هنوز تصویری در گالری نیست.</p>}
        </div>
        <form action={galAction} className="border-t pt-5">
          <input type="hidden" name="artistId" value={artist.id}/>
          <div className="grid sm:grid-cols-[1fr_auto] gap-3">
            <div><label className={lbl}>لینک تصویر یا آپلود فایل</label><input id="galUrl" name="imageUrl" dir="ltr" placeholder="https://... یا فایل را انتخاب کنید" className={inp} onChange={()=>setPreview("")}/></div>
            <div className="flex items-end"><label className="flex items-center gap-2 bg-[#292929] text-white font-bold text-sm px-4 py-2.5 rounded-full cursor-pointer"><ImagePlus className="w-4 h-4"/> آپلود فایل<input type="file" accept="image/*" onChange={onFile} className="hidden"/></label></div>
          </div>
          {preview && <img src={preview} alt="پیش‌نمایش" className="h-32 rounded-2xl mt-3 object-cover"/>}
          <div className="mt-3"><label className={lbl}>عنوان تصویر</label><input name="caption" placeholder="مثلاً کیف بافتنی دست‌ساز" className={inp}/></div>
          <button disabled={galPending} className="mt-4 bg-[#6B7C5E] text-white font-black px-6 py-2.5 rounded-full text-sm disabled:opacity-60">{galPending?"در حال افزودن...":"+ افزودن به گالری"}</button>
        </form>
      </section>

      {/* Password */}
      <form action={pwAction} className="bg-white rounded-[24px] border p-6">
        <h2 className="font-black text-lg mb-4 flex items-center gap-2"><KeyRound className="w-5 h-5 text-[#DDAF26]"/> تغییر رمز عبور</h2>
        {pwState?.success && <div className="bg-green-50 border border-green-100 text-green-700 rounded-2xl px-4 py-3 text-sm mb-4">{pwState.success}</div>}
        {pwState?.error && <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm mb-4">{pwState.error}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={lbl}>رمز فعلی</label><input type="password" name="current" required dir="ltr" className={inp}/></div>
          <div><label className={lbl}>رمز جدید</label><input type="password" name="next" required dir="ltr" className={inp}/></div>
        </div>
        <button disabled={pwPending} className="mt-4 bg-[#292929] text-white font-black px-6 py-2.5 rounded-full text-sm disabled:opacity-60">{pwPending?"در حال ذخیره...":"تغییر رمز عبور"}</button>
      </form>
    </div>
  );
}
