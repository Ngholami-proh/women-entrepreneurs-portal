import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import AdminNav from "@/components/AdminNav";
import { LogOut } from "lucide-react";
import { LogoutButton } from "@/components/ConfirmForm";

export const dynamic="force-dynamic";

export default async function AdminLayout({children}:{children:React.ReactNode}){
  const session=await getSession();
  if(!session) redirect("/login");
  if(session.role!=="admin") redirect("/dashboard");
  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6 grid lg:grid-cols-[260px_1fr] gap-6 items-start">
      <aside className="bg-[#292929] text-white rounded-[24px] p-5 lg:sticky lg:top-24 overflow-hidden">
        <div className="flex items-center gap-3 pb-5 border-b border-white/10">
          <div className="w-11 h-11 rounded-2xl bg-[#F2C744] text-black grid place-items-center font-black text-xl">ب</div>
          <div><div className="font-black text-sm">پنل مدیریت سامانه</div><div className="text-[11px] text-white/60">{session.name} • مدیر کل</div></div>
        </div>
        <AdminNav/>
        <div className="mt-4 pt-4 border-t border-white/10"><LogoutButton/></div>
        <Link href="/" className="block text-xs text-white/50 hover:text-white mt-2">← بازگشت به سایت</Link>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
