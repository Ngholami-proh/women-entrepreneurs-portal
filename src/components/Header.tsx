"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, Search, User, LayoutDashboard, LogOut, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";

const links = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/about", label: "معرفی طرح" },
  { href: "/categories", label: "دسته‌بندی مشاغل" },
  { href: "/artists", label: "بانک هنرمندان" },
  { href: "/catalog", label: "کاتالوگ دیجیتال" },
  { href: "/regions", label: "مناطق شهرداری" },
  { href: "/register", label: "ثبت کسب‌وکار" },
];
export default function Header({ user }: { user: any }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  async function logout(){ await fetch("/api/auth/logout",{method:"POST"}); router.refresh(); router.push("/"); }
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-amber-100 shadow-[0_2px_20px_rgba(0,0,0,0.04)]">
      <div className="bg-[#292929] text-white text-[12px] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-3">
          <span>پورتال رسمی معرفی زنان کارآفرین شهر • نسخه دیجیتال کاتالوگ چاپی</span>
          <span className="hidden md:flex gap-4"><span>021-88000000</span><span>info@women-city.example</span></span>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 h-[68px] flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 rounded-2xl bg-[#F2C744] grid place-items-center font-black text-xl shadow">ب</div>
          <div className="leading-tight">
            <div className="font-black text-[17px]">بانوان کارآفرین <span className="text-[#DDAF26]">شهر</span></div>
            <div className="text-[11px] text-[#777]">Women Entrepreneurs Portal</div>
          </div>
        </Link>
        <nav className="hidden lg:flex items-center gap-0.5 text-[13px] font-medium">
          {links.map(l=> <Link key={l.href} href={l.href} className="px-2.5 py-2 rounded-full hover:bg-amber-50 hover:text-[#9a7b12] transition">{l.label}</Link>)}
        </nav>
        <div className="hidden md:flex items-center gap-2">
          <form onSubmit={e=>{e.preventDefault(); router.push(`/artists?q=${encodeURIComponent(q)}`)}} className="relative">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="جستجوی هنرمند یا کسب‌وکار..." className="w-[200px] xl:w-[230px] bg-[#F8F8F6] border border-gray-200 rounded-full py-2 pr-9 pl-3 text-[13px]"/>
          </form>
          {user ? (
            <>
              <Link href={user.role==="admin"?"/admin":"/dashboard"} className="flex items-center gap-1.5 bg-[#292929] text-white px-4 py-2 rounded-full text-[13px] font-bold hover:bg-black"><LayoutDashboard className="w-4 h-4"/> پنل من</Link>
              <button onClick={logout} className="p-2 rounded-full hover:bg-red-50 text-red-600" title="خروج"><LogOut className="w-5 h-5"/></button>
            </>
          ) : (
            <Link href="/login" className="flex items-center gap-1.5 bg-[#F2C744] hover:bg-[#DDAF26] px-4 py-2 rounded-full text-[13px] font-black shadow-sm"><User className="w-4 h-4"/> ورود</Link>
          )}
          <Link href="/register" className="hidden xl:flex items-center gap-1 text-[13px] font-bold text-[#6B7C5E] hover:underline"><PlusCircle className="w-4 h-4"/> ثبت کسب‌وکار</Link>
        </div>
        <button onClick={()=>setOpen(!open)} className="lg:hidden p-2 rounded-xl bg-amber-50">{open?<X/>:<Menu/>}</button>
      </div>
      {open && (
        <div className="lg:hidden border-t bg-white px-4 py-4 space-y-1 fade-up">
          <form onSubmit={e=>{e.preventDefault(); setOpen(false); router.push(`/artists?q=${encodeURIComponent(q)}`)}} className="relative mb-3">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="جستجو..." className="w-full bg-[#F8F8F6] border rounded-full py-2.5 pr-9 pl-3 text-sm"/>
          </form>
          {links.map(l=> <Link key={l.href} href={l.href} onClick={()=>setOpen(false)} className="block py-2.5 px-3 rounded-xl hover:bg-amber-50 font-medium">{l.label}</Link>)}
          {user ? <Link href={user.role==="admin"?"/admin":"/dashboard"} onClick={()=>setOpen(false)} className="block py-2.5 px-3 rounded-xl bg-[#292929] text-white font-bold text-center mt-3">ورود به پنل</Link>
          : <Link href="/login" onClick={()=>setOpen(false)} className="block py-2.5 px-3 rounded-xl bg-[#F2C744] font-black text-center mt-3">ورود / حساب کاربری</Link>}
        </div>
      )}
    </header>
  );
}
