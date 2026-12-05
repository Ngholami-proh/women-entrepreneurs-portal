"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveCatalog } from "@/lib/catalog-actions";
import { Save, ImagePlus } from "lucide-react";
import type { CatalogInfo } from "@/lib/catalog-types";
const input="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-2.5 px-3.5 text-sm";
const label="text-[13px] font-bold block mb-1.5";
export default function CatalogSettingsForm({catalog}:{catalog?:CatalogInfo}){
  const [pending,start]=useTransition();const [result,setResult]=useState<any>(null);const router=useRouter();const [cover,setCover]=useState(catalog?.coverImage||"");const [back,setBack]=useState(catalog?.backImage||"");
  async function upload(file:File|undefined,kind:"cover"|"back") {if(!file)return;if(file.size>700000){setResult({error:"حجم تصویر باید کمتر از ۷۰۰ کیلوبایت باشد؛ برای تصاویر بزرگ لینک مستقیم وارد کنید."});return;}const reader=new FileReader();reader.onload=()=>kind==="cover"?setCover(String(reader.result)):setBack(String(reader.result));reader.readAsDataURL(file);}
  return <form action={fd=>start(async()=>{const r=await saveCatalog(null,fd);setResult(r);if(r.id&&!catalog){router.push(`/admin/catalog/${r.id}`);router.refresh();}})} className="bg-white rounded-[24px] border p-6">
    <h2 className="font-black text-lg mb-1">{catalog?"تنظیمات کاتالوگ":"ایجاد کاتالوگ جدید"}</h2><p className="text-xs text-[#777] mb-5">جلد، پشت جلد، قالب پیش‌فرض و وضعیت انتشار را از اینجا مدیریت کنید.</p>
    <input type="hidden" name="id" value={catalog?.id||""}/>
    {result?.error&&<div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm mb-4">{result.error}</div>}{result?.success&&<div className="bg-green-50 border border-green-100 text-green-700 rounded-2xl px-4 py-3 text-sm mb-4">{result.success}</div>}
    <div className="grid sm:grid-cols-2 gap-4"><div><label className={label}>عنوان کاتالوگ *</label><input name="title" required minLength={3} defaultValue={catalog?.title||""} placeholder="کاتالوگ بانوان کارآفرین شهر" className={input}/></div><div><label className={label}>قالب پیش‌فرض صفحات</label><select name="template" defaultValue={catalog?.template||"classic"} className={input}><option value="classic">کلاسیک چاپی</option><option value="gallery">گالری تصاویر</option><option value="editorial">سرمقاله هنری</option></select></div></div>
    <div className="mt-4"><label className={label}>توضیحات کاتالوگ</label><textarea name="description" rows={2} defaultValue={catalog?.description||""} className={input}/></div>
    <div className="grid sm:grid-cols-2 gap-4 mt-4"><div><label className={label}>عنوان جلد</label><input name="coverTitle" defaultValue={catalog?.coverTitle||"بانوان کارآفرین شهر"} className={input}/></div><div><label className={label}>زیرعنوان جلد</label><input name="coverSubtitle" defaultValue={catalog?.coverSubtitle||"هنر زنان، سرمایه شهر"} className={input}/></div></div>
    <div className="mt-4"><label className={label}>تصویر جلد (لینک مستقیم یا آپلود)</label><div className="flex gap-3 items-center"><input name="coverImage" value={cover} onChange={e=>setCover(e.target.value)} dir="ltr" placeholder="https://..." className={input}/><label className="cursor-pointer bg-[#292929] text-white rounded-xl p-2.5"><ImagePlus size={19}/><input type="file" accept="image/*" className="hidden" onChange={e=>upload(e.target.files?.[0],"cover")}/></label></div>{cover&&<img src={cover} alt="پیش‌نمایش جلد" className="h-24 w-40 object-cover rounded-xl mt-2 border"/>}</div>
    <div className="grid sm:grid-cols-2 gap-4 mt-4"><div><label className={label}>عنوان پشت جلد</label><input name="backTitle" defaultValue={catalog?.backTitle||"با هم، آینده‌ای روشن‌تر"} className={input}/></div><div><label className={label}>تصویر پشت جلد</label><input name="backImage" value={back} onChange={e=>setBack(e.target.value)} dir="ltr" placeholder="https://..." className={input}/><input type="file" accept="image/*" className="text-xs mt-2" onChange={e=>upload(e.target.files?.[0],"back")}/></div></div>
    <div className="mt-4"><label className={label}>متن پشت جلد</label><textarea name="backDescription" rows={3} defaultValue={catalog?.backDescription||"با حمایت از کسب‌وکارهای زنان، به رشد اقتصاد محلی و شکوفایی هنر شهر کمک می‌کنیم."} className={input}/></div>
    <label className="flex gap-2 items-center mt-4 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 cursor-pointer"><input type="checkbox" name="isActive" defaultChecked={catalog?.isActive??true} className="w-4 h-4 accent-[#DDAF26]"/><span className="text-sm font-bold">کاتالوگ فعال و قابل مشاهده برای عموم باشد</span></label>
    <button disabled={pending} className="mt-5 bg-[#F2C744] hover:bg-[#DDAF26] font-black px-7 py-3 rounded-full text-sm flex items-center gap-2 disabled:opacity-60"><Save size={17}/>{pending?"در حال ذخیره...":catalog?"ذخیره تغییرات کاتالوگ":"ایجاد کاتالوگ"}</button>
  </form>;
}
