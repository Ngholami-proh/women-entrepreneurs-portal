"use client";
import { useActionState, useState } from "react";
import { saveArtist } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
const inp="w-full bg-white border border-gray-200 rounded-2xl py-2.5 px-3.5 text-sm";
const lbl="text-[13px] font-bold block mb-1.5";
export default function AdminArtistForm({artist,categories,regions}:{artist?:any,categories:any[],regions:any[]}){
  const [state,action,pending]=useActionState(saveArtist,null as any);
  const [avatar,setAvatar]=useState(artist?.avatarUrl||"");
  const router=useRouter();
  function onAvatar(e:any){ const f=e.target.files?.[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{ setAvatar(String(r.result)); const el=document.getElementById("avatarInput") as HTMLInputElement; if(el) el.value=String(r.result); }; r.readAsDataURL(f); }
  return (
    <form action={async(fd)=>{ const r=await saveArtist(state,fd); if(r?.success){ router.push("/admin/artists"); router.refresh(); } }} className="bg-white rounded-[24px] border p-6">
      <input type="hidden" name="id" value={artist?.id||""}/>
      {state?.error && <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm mb-4">{state.error}</div>}
      <div className="flex gap-4 items-start mb-5">
        {avatar? <img src={avatar} alt="" className="w-24 h-24 rounded-3xl object-cover border"/> : <div className="w-24 h-24 rounded-3xl bg-amber-50 border border-dashed grid place-items-center text-[#999] text-xs">بدون تصویر</div>}
        <div className="flex-1">
          <label className={lbl}>تصویر پروفایل — آپلود فایل یا لینک</label>
          <input id="avatarInput" name="avatarUrl" defaultValue={artist?.avatarUrl||""} dir="ltr" placeholder="https://..." className={inp} onChange={e=>setAvatar(e.target.value)}/>
          <input type="file" accept="image/*" onChange={onAvatar} className="text-sm mt-2"/>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={lbl}>نام *</label><input name="firstName" required defaultValue={artist?.firstName||""} className={inp}/></div>
        <div><label className={lbl}>نام خانوادگی *</label><input name="lastName" required defaultValue={artist?.lastName||""} className={inp}/></div>
        <div><label className={lbl}>نام کسب‌وکار *</label><input name="businessName" required defaultValue={artist?.businessName||""} className={inp}/></div>
        <div><label className={lbl}>وضعیت</label><select name="status" defaultValue={artist?.status||"approved"} className={inp}><option value="approved">تأیید شده (فعال)</option><option value="pending">در انتظار تأیید</option><option value="inactive">غیرفعال</option><option value="rejected">رد شده</option></select></div>
        <div><label className={lbl}>دسته‌بندی</label><select name="categoryId" defaultValue={artist?.categoryId||""} className={inp}><option value="">انتخاب...</option>{categories.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className={lbl}>منطقه شهرداری</label><select name="regionId" defaultValue={artist?.regionId||""} className={inp}><option value="">انتخاب...</option>{regions.map((r:any)=><option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
        <div><label className={lbl}>شماره تماس</label><input name="phone" defaultValue={artist?.phone||""} dir="ltr" className={inp}/></div>
        <div><label className={lbl}>تلفن کاری</label><input name="workPhone" defaultValue={artist?.workPhone||""} dir="ltr" className={inp}/></div>
        <div><label className={lbl}>اینستاگرام</label><input name="instagram" defaultValue={artist?.instagram||""} dir="ltr" className={inp}/></div>
        <div><label className={lbl}>نوع فعالیت</label><select name="activityType" defaultValue={artist?.activityType||"خانگی"} className={inp}>{["خانگی","کارگاهی","فروشگاهی","آنلاین"].map(a=><option key={a}>{a}</option>)}</select></div>
        <div><label className={lbl}>سابقه فعالیت</label><input name="experience" defaultValue={artist?.experience||""} className={inp}/></div>
        <label className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-2xl px-4 cursor-pointer"><input type="checkbox" name="isFeatured" defaultChecked={artist?.isFeatured} className="w-4 h-4 accent-[#DDAF26]"/><span className="text-sm font-bold">هنرمند منتخب صفحه اصلی باشد</span></label>
      </div>
      <div className="mt-4"><label className={lbl}>بیوگرافی</label><textarea name="bio" rows={3} defaultValue={artist?.bio||""} className={inp}/></div>
      <div className="mt-4"><label className={lbl}>توضیح کسب‌وکار</label><textarea name="description" rows={4} defaultValue={artist?.description||artist?.businessDesc||""} className={inp}/></div>
      <div className="mt-4"><label className={lbl}>شرح کوتاه کاتالوگ (۳ تا ۵ خط)</label><textarea name="shortDescription" rows={3} maxLength={700} defaultValue={artist?.shortDescription||""} className={inp}/></div>
      <button disabled={pending} className="mt-6 bg-[#F2C744] hover:bg-[#DDAF26] font-black px-8 py-3 rounded-full text-sm flex items-center gap-2 disabled:opacity-60"><Save className="w-4 h-4"/> {pending?"در حال ذخیره...": artist?"ذخیره تغییرات":"ایجاد هنرمند"}</button>
    </form>
  );
}
