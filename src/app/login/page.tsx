"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, LogIn, ShieldCheck } from "lucide-react";

export default function LoginPage(){
  const router=useRouter();
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  async function submit(e:any){
    e.preventDefault(); setError(""); setLoading(true);
    try{
      const res=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      const data=await res.json();
      if(!res.ok){ setError(data.error||"ورود ناموفق بود"); setLoading(false); return; }
      router.push(data.role==="admin"?"/admin":"/dashboard"); router.refresh();
    }catch{ setError("خطای شبکه. دوباره تلاش کنید."); setLoading(false); }
  }
  function fillDemo(em:string,pw:string){ setEmail(em); setPassword(pw); }
  return (
    <main className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-[28px] border shadow-sm p-7 lg:p-9 fade-up">
        <div className="w-14 h-14 rounded-2xl bg-[#F2C744] grid place-items-center font-black text-2xl mx-auto">ب</div>
        <h1 className="text-[24px] font-black text-center mt-4">ورود به سامانه</h1>
        <p className="text-center text-[#777] text-sm mt-2">مدیر سامانه و هنرمندان از اینجا وارد پنل خود می‌شوند.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <div><label className="text-sm font-bold block mb-1.5">ایمیل</label><div className="relative"><Mail className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="example@mail.com" dir="ltr" className="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-3 pr-10 pl-3 text-sm text-left"/></div></div>
          <div><label className="text-sm font-bold block mb-1.5">رمز عبور</label><div className="relative"><Lock className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" dir="ltr" className="w-full bg-[#F8F8F6] border border-gray-200 rounded-2xl py-3 pr-10 pl-3 text-sm text-left"/></div></div>
          {error && <div className="bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3 text-sm">{error}</div>}
          <button disabled={loading} className="w-full bg-[#292929] text-white font-black py-3.5 rounded-full flex items-center justify-center gap-2 hover:bg-black disabled:opacity-60"><LogIn className="w-4 h-4"/> {loading?"در حال بررسی...":"ورود به سامانه"}</button>
        </form>
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mt-6 text-[13px] leading-7">
          <div className="font-black flex items-center gap-1.5 mb-2"><ShieldCheck className="w-4 h-4 text-[#DDAF26]"/> حساب‌های آزمایشی (برای پر کردن خودکار کلیک کنید)</div>
          <button onClick={()=>fillDemo("admin@example.com","Admin123!Demo")} className="block w-full text-right hover:bg-white rounded-xl px-2 py-1.5 transition"><b>مدیر:</b> <span dir="ltr">admin@example.com</span> / <span dir="ltr">Admin123!Demo</span></button>
          <button onClick={()=>fillDemo("artist@example.com","Artist123!")} className="block w-full text-right hover:bg-white rounded-xl px-2 py-1.5 transition"><b>هنرمند نمونه (مهناز قاسمی):</b> <span dir="ltr">artist@example.com</span> / <span dir="ltr">Artist123!</span></button>
        </div>
        <p className="text-center text-sm text-[#777] mt-6">هنرمند جدید هستید؟ <Link href="/register" className="text-[#9a7b12] font-black hover:underline">ثبت کسب‌وکار</Link></p>
      </div>
    </main>
  );
}
