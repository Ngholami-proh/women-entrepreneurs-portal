"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, LayoutGrid, MapPin, Inbox, UserCog, Settings, BookOpen } from "lucide-react";
const items=[
  {href:"/admin",label:"داشبورد",icon:LayoutDashboard,exact:true},
  {href:"/admin/artists",label:"مدیریت هنرمندان",icon:Users},
  {href:"/admin/catalog",label:"مدیریت کاتالوگ دیجیتال",icon:BookOpen},
  {href:"/admin/categories",label:"مدیریت دسته‌بندی‌ها",icon:LayoutGrid},
  {href:"/admin/regions",label:"مدیریت مناطق",icon:MapPin},
  {href:"/admin/requests",label:"درخواست‌های ثبت‌نام",icon:Inbox},
  {href:"/admin/users",label:"مدیریت کاربران",icon:UserCog},
  {href:"/admin/settings",label:"محتوا و تنظیمات",icon:Settings},
];
export default function AdminNav(){
  const path=usePathname();
  return (
    <nav className="py-4 space-y-1">
      {items.map(it=>{
        const active= it.exact? path==="/admin" : path.startsWith(it.href);
        return <Link key={it.href} href={it.href} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition ${active?"bg-[#F2C744] text-black":"text-white/75 hover:bg-white/10 hover:text-white"}`}><it.icon className="w-4.5 h-4.5 shrink-0"/>{it.label}</Link>
      })}
    </nav>
  );
}
