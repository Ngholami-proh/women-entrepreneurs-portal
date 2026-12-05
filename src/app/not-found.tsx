import Link from "next/link";
import { SearchX } from "lucide-react";

export const dynamic = "force-dynamic";

export default function NotFound(){
  return (
    <main className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="w-24 h-24 bg-amber-100 rounded-full grid place-items-center mx-auto"><SearchX className="w-11 h-11 text-[#DDAF26]"/></div>
      <h1 className="text-[32px] font-black mt-6">صفحه پیدا نشد (۴۰۴)</h1>
      <p className="text-[#777] leading-8 mt-3">ممکن است آدرس اشتباه باشد یا پروفایل هنرمند هنوز تأیید و منتشر نشده باشد.</p>
      <div className="flex gap-3 justify-center mt-7 flex-wrap"><Link href="/" className="bg-[#F2C744] font-black px-6 py-3 rounded-full text-sm">بازگشت به خانه</Link><Link href="/artists" className="border font-bold px-6 py-3 rounded-full text-sm">مشاهده هنرمندان</Link></div>
    </main>
  );
}
