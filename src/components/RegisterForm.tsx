"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { submitRegistration } from "@/lib/actions";
import { Check, ChevronLeft, ChevronRight, ImagePlus, X } from "lucide-react";

const steps=["اطلاعات شخصی","اطلاعات کسب‌وکار","اطلاعات تکمیلی","تأیید نهایی"];

function fileToDataUrl(file:File):Promise<string>{ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result)); r.onerror=rej; r.readAsDataURL(file); }); }

export default function RegisterForm({categories,regions}:{categories:any[],regions:any[]}){
  const [step,setStep]=useState(0);
  const [form,setForm]=useState<any>({firstName:"",lastName:"",phone:"",email:"",businessName:"",categoryId:"",regionId:"",description:"",experience:"",workPhone:"",instagram:"",avatarUrl:"",galleryUrls:[] as string[],agree:false});
  const [result,setResult]=useState<any>(null);
  const [pending,start]=useTransition();
  const set=(k:string,v:any)=>setForm((f:any)=>({...f,[k]:v}));
  function validate(){
    if(step===0){ if(!form.firstName||!form.lastName||form.phone.length<10) return "نام، نام خانوادگی و شماره تماس معتبر (حداقل ۱۰ رقم) وارد کنید."; }
    if(step===1){ if(!form.businessName) return "نام کسب‌وکار را وارد کنید."; if(!form.categoryId||!form.regionId) return "دسته‌بندی و منطقه شهرداری را انتخاب کنید."; }
    return "";
  }
  const [err,setErr]=useState("");
  function next(){ const e=validate(); if(e){setErr(e);return;} setErr(""); setStep(s=>Math.min(3,s+1)); }
  async function onAvatar(e:any){ const f=e.target.files?.[0]; if(f) set("avatarUrl", await fileToDataUrl(f)); }
  async function onGallery(e:any){ const files=Array.from(e.target.files||[]) as File[]; const urls=await Promise.all(files.slice(0,4).map(fileToDataUrl)); set("galleryUrls",[...form.galleryUrls,...urls].slice(0,6)); }
  function submit(){
    if(!form.agree){ setErr("پذیرش قوانین سامانه الزامی است."); return; }
    const fd=new FormData();
    Object.entries(form).forEach(([k,v]:any)=>{ if(k==="galleryUrls") fd.set(k,JSON.stringify(v)); else if(k==="agree") fd.set(k, v?"on":""); else fd.set(k,String(v??"")); });
    start(async()=>{ const r=await submitRegistration(null,fd); setResult(r); if(r?.success) window.scrollTo({top:0,behavior:"smooth"}); });
  }
  const inp="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-3 px-4 text-sm";
  const lbl="text-sm font-bold block mb-1.5";

  if(result?.success){
    return (
      <main className="max-w-2xl mx-auto px-4 py-14 text-center fade-up">
        <div className="bg-white rounded-[28px] border shadow-sm p-10">
          <div className="w-20 h-20 bg-green-100 rounded-full grid place-items-center mx-auto"><Check className="w-10 h-10 text-green-600"/></div>
          <h1 className="text-[26px] font-black mt-5">درخواست شما ثبت شد!</h1>
          <p className="text-[#555] leading-8 mt-3">{result.success}</p>
          <p className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 text-sm mt-5">وضعیت درخواست: <b>در انتظار تأیید</b> — پس از تأیید مدیر، پروفایل و QR اختصاصی شما منتشر می‌شود و در صورت ثبت ایمیل، حساب هنرمندی شما ساخته خواهد شد.</p>
          <div className="flex gap-3 justify-center mt-7 flex-wrap"><Link href="/artists" className="bg-[#F2C744] font-black px-6 py-3 rounded-full text-sm">مشاهده هنرمندان</Link><Link href="/" className="border font-bold px-6 py-3 rounded-full text-sm">بازگشت به خانه</Link></div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-[28px] font-black">ثبت کسب‌وکار زنان کارآفرین</h1>
      <p className="text-[#777] text-sm mt-2">در ۴ مرحله کوتاه، درخواست خود را ثبت کنید. پس از تأیید مدیر، پروفایل شما در سامانه منتشر می‌شود.</p>
      <div className="flex items-center gap-2 mt-7 mb-6 overflow-x-auto no-scrollbar">
        {steps.map((s,i)=>(
          <div key={s} className="flex items-center gap-2 shrink-0">
            <button onClick={()=>{ if(i<step) setStep(i); }} className={`w-9 h-9 rounded-full grid place-items-center font-black text-sm ${i===step?"bg-[#F2C744] text-black": i<step?"bg-[#6B7C5E] text-white":"bg-white border text-[#999]"}`}>{i<step?<Check className="w-4 h-4"/>:(i+1).toLocaleString("fa-IR")}</button>
            <span className={`text-[13px] font-bold ${i===step?"text-black":"text-[#999]"}`}>{s}</span>
            {i<3 && <div className={`w-8 h-0.5 ${i<step?"bg-[#6B7C5E]":"bg-gray-200"}`}/>}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[28px] border shadow-sm p-6 lg:p-8">
        {err && <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm mb-5">{err}</div>}
        {result?.error && <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm mb-5">{result.error}</div>}

        {step===0 && (
          <div className="space-y-4 fade-up">
            <h2 className="font-black text-lg">مرحله اول: اطلاعات شخصی</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={lbl}>نام *</label><input className={inp} value={form.firstName} onChange={e=>set("firstName",e.target.value)} placeholder="مثلاً مریم"/></div>
              <div><label className={lbl}>نام خانوادگی *</label><input className={inp} value={form.lastName} onChange={e=>set("lastName",e.target.value)} placeholder="مثلاً محمدی"/></div>
              <div><label className={lbl}>شماره تماس *</label><input className={inp} dir="ltr" value={form.phone} onChange={e=>set("phone",e.target.value)} placeholder="0912..."/></div>
              <div><label className={lbl}>ایمیل (برای ساخت حساب کاربری)</label><input className={inp} dir="ltr" value={form.email} onChange={e=>set("email",e.target.value)} placeholder="you@mail.com"/></div>
            </div>
            <div>
              <label className={lbl}>تصویر پروفایل</label>
              <div className="flex items-center gap-4">
                {form.avatarUrl? <img src={form.avatarUrl} alt="پروفایل" className="w-20 h-20 rounded-2xl object-cover border"/> : <div className="w-20 h-20 rounded-2xl bg-amber-50 border border-dashed grid place-items-center text-[#DDAF26]"><ImagePlus className="w-6 h-6"/></div>}
                <div><input type="file" accept="image/*" onChange={onAvatar} className="text-sm"/><p className="text-[11px] text-[#999] mt-1">یا لینک تصویر را در مرحله بعد وارد کنید. JPG/PNG</p></div>
              </div>
            </div>
          </div>
        )}

        {step===1 && (
          <div className="space-y-4 fade-up">
            <h2 className="font-black text-lg">مرحله دوم: اطلاعات کسب‌وکار</h2>
            <div><label className={lbl}>نام کسب‌وکار *</label><input className={inp} value={form.businessName} onChange={e=>set("businessName",e.target.value)} placeholder="مثلاً بافت‌های مریم"/></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={lbl}>دسته‌بندی *</label><select className={inp} value={form.categoryId} onChange={e=>set("categoryId",e.target.value)}><option value="">انتخاب کنید...</option>{categories.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className={lbl}>منطقه شهرداری *</label><select className={inp} value={form.regionId} onChange={e=>set("regionId",e.target.value)}><option value="">انتخاب کنید...</option>{regions.map((r:any)=><option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
            </div>
            <div><label className={lbl}>توضیحات و معرفی کسب‌وکار</label><textarea rows={4} className={inp} value={form.description} onChange={e=>set("description",e.target.value)} placeholder="کسب‌وکار شما چه محصولاتی ارائه می‌دهد؟"/></div>
            <div><label className={lbl}>سابقه فعالیت</label><input className={inp} value={form.experience} onChange={e=>set("experience",e.target.value)} placeholder="مثلاً ۵ سال سابقه در بافتنی"/></div>
          </div>
        )}

        {step===2 && (
          <div className="space-y-4 fade-up">
            <h2 className="font-black text-lg">مرحله سوم: اطلاعات تکمیلی</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={lbl}>شماره تماس کاری</label><input className={inp} dir="ltr" value={form.workPhone} onChange={e=>set("workPhone",e.target.value)} placeholder="021-..."/></div>
              <div><label className={lbl}>اینستاگرام</label><input className={inp} dir="ltr" value={form.instagram} onChange={e=>set("instagram",e.target.value)} placeholder="username"/></div>
            </div>
            <div><label className={lbl}>تصویر پروفایل (لینک)</label><input className={inp} dir="ltr" value={form.avatarUrl?.startsWith("data:")?"":form.avatarUrl} onChange={e=>set("avatarUrl",e.target.value)} placeholder="https://..."/></div>
            <div>
              <label className={lbl}>تصاویر نمونه کارها (حداکثر ۶ تصویر)</label>
              <input type="file" accept="image/*" multiple onChange={onGallery} className="text-sm"/>
              {form.galleryUrls.length>0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {form.galleryUrls.map((u:string,i:number)=>(
                    <div key={i} className="relative rounded-2xl overflow-hidden h-24 group"><img src={u} alt={`نمونه ${i+1}`} className="w-full h-full object-cover"/><button onClick={()=>set("galleryUrls",form.galleryUrls.filter((_:any,j:number)=>j!==i))} className="absolute top-1.5 left-1.5 bg-black/60 text-white w-7 h-7 rounded-full grid place-items-center"><X className="w-3.5 h-3.5"/></button></div>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-[#999] mt-2">تصاویر آپلود شده مستقیماً در درخواست شما ذخیره می‌شوند و پس از تأیید در گالری پروفایل نمایش داده خواهند شد.</p>
            </div>
          </div>
        )}

        {step===3 && (
          <div className="space-y-4 fade-up">
            <h2 className="font-black text-lg">مرحله چهارم: تأیید اطلاعات</h2>
            <div className="bg-[#F8F8F6] rounded-3xl border p-5 space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-[#777]">نام و نام خانوادگی</span><b>{form.firstName} {form.lastName}</b></div>
              <div className="flex justify-between"><span className="text-[#777]">شماره تماس</span><b dir="ltr">{form.phone}</b></div>
              <div className="flex justify-between"><span className="text-[#777]">نام کسب‌وکار</span><b>{form.businessName}</b></div>
              <div className="flex justify-between"><span className="text-[#777]">دسته‌بندی</span><b>{categories.find((c:any)=>String(c.id)===String(form.categoryId))?.name||"—"}</b></div>
              <div className="flex justify-between"><span className="text-[#777]">منطقه</span><b>{regions.find((r:any)=>String(r.id)===String(form.regionId))?.name||"—"}</b></div>
              <div className="flex justify-between"><span className="text-[#777]">اینستاگرام</span><b dir="ltr">{form.instagram?`@${form.instagram}`:"—"}</b></div>
              {form.description && <p className="leading-7 pt-2 border-t">{form.description}</p>}
              {form.galleryUrls.length>0 && <div className="grid grid-cols-4 gap-2 pt-2">{form.galleryUrls.map((u:string,i:number)=><img key={i} src={u} alt="" className="h-16 w-full object-cover rounded-xl"/>)}</div>}
            </div>
            <label className="flex gap-2.5 items-start bg-amber-50 border border-amber-100 rounded-2xl p-4 text-sm leading-7 cursor-pointer">
              <input type="checkbox" checked={form.agree} onChange={e=>set("agree",e.target.checked)} className="mt-1.5 w-4 h-4 accent-[#DDAF26]"/>
              <span>قوانین سامانه «بانوان کارآفرین شهر» را می‌پذیرم. اطلاعات تماس من پس از تأیید مدیر در پروفایل عمومی نمایش داده می‌شود و مسئولیت صحت اطلاعات با من است.</span>
            </label>
          </div>
        )}

        <div className="flex items-center justify-between mt-8 pt-5 border-t">
          <button disabled={step===0} onClick={()=>setStep(s=>s-1)} className="flex items-center gap-1 border font-bold px-5 py-2.5 rounded-full text-sm disabled:opacity-40 hover:bg-gray-50"><ChevronRight className="w-4 h-4"/> قبلی</button>
          {step<3 ? (
            <button onClick={next} className="flex items-center gap-1 bg-[#F2C744] hover:bg-[#DDAF26] font-black px-7 py-2.5 rounded-full text-sm">ادامه <ChevronLeft className="w-4 h-4"/></button>
          ) : (
            <button disabled={pending} onClick={submit} className="bg-[#292929] text-white font-black px-7 py-2.5 rounded-full text-sm disabled:opacity-60">{pending?"در حال ارسال...":"ارسال درخواست ثبت‌نام"}</button>
          )}
        </div>
      </div>
    </main>
  );
}
