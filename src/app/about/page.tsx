import Link from "next/link";
import { getSettings, getStats } from "@/lib/data";
import { Heart, ShieldCheck, MapPin, Users, ArrowLeft } from "lucide-react";
export const dynamic="force-dynamic";
export const metadata={title:"معرفی طرح | بانوان کارآفرین شهر",description:"معرفی طرح بانوان کارآفرین شهر؛ نسخه دیجیتال کاتالوگ چاپی معرفی زنان کارآفرین و حمایت از کسب‌وکارهای خانگی."};
export default async function AboutPage(){
  const settings=await getSettings(); const stats=await getStats();
  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <span className="bg-[#F2C744] text-black text-xs font-black px-3 py-1.5 rounded-full">معرفی طرح</span>
      <h1 className="text-[32px] lg:text-[42px] font-black leading-snug mt-4">توانمندی زنان،<br/>سرمایه‌ای برای آینده شهر</h1>
      <p className="text-[#555] leading-9 mt-5 text-[16px]">{settings.about_text}</p>
      <img src="https://images.pexels.com/photos/6532059/pexels-photo-6532059.jpeg?auto=compress&cs=tinysrgb&w=1400" alt="زنان هنرمند در حال بافتنی" className="w-full h-80 object-cover rounded-[28px] mt-8 shadow"/>
      <div className="grid md:grid-cols-3 gap-4 mt-8">
        {[
          {icon:Heart,title:"حمایت از اقتصاد خانگی",text:"ایجاد بستر معرفی و فروش مستقیم محصولات زنان کارآفرین و کاهش واسطه‌ها."},
          {icon:ShieldCheck,title:"اعتماد و تأیید رسمی",text:"هر پروفایل پس از بررسی مدیر سامانه منتشر می‌شود و QR اختصاصی دارد."},
          {icon:MapPin,title:"دسترسی محلی",text:"جستجو بر اساس منطقه شهرداری تا شهروندان از همشهریان خود خرید کنند."},
        ].map(x=>(
          <div key={x.title} className="bg-white rounded-3xl border p-6"><x.icon className="w-8 h-8 text-[#DDAF26]"/><h2 className="font-black mt-3">{x.title}</h2><p className="text-sm text-[#777] leading-7 mt-2">{x.text}</p></div>
        ))}
      </div>
      <div className="bg-[#292929] text-white rounded-[28px] p-8 mt-8 grid md:grid-cols-4 gap-6 text-center">
        <div><div className="text-3xl font-black text-[#F2C744]">{stats.approved.toLocaleString("fa-IR")}</div><div className="text-white/65 text-sm mt-1">هنرمند فعال</div></div>
        <div><div className="text-3xl font-black text-[#F2C744]">{stats.categories.toLocaleString("fa-IR")}</div><div className="text-white/65 text-sm mt-1">دسته شغلی</div></div>
        <div><div className="text-3xl font-black text-[#F2C744]">{stats.regions.toLocaleString("fa-IR")}</div><div className="text-white/65 text-sm mt-1">منطقه شهرداری</div></div>
        <div><div className="text-3xl font-black text-[#F2C744]">{stats.views.toLocaleString("fa-IR")}</div><div className="text-white/65 text-sm mt-1">بازدید پروفایل‌ها</div></div>
      </div>
      <section className="bg-white rounded-[28px] border p-8 mt-8">
        <h2 className="font-black text-xl mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-[#DDAF26]"/> این سامانه برای چه کسانی است؟</h2>
        <ul className="space-y-3 text-[15px] leading-8 text-[#444] list-disc pr-5">
          <li>زنان هنرمند و صاحب کسب‌وکار خانگی که می‌خواهند پروفایل رسمی و QR اختصاصی داشته باشند.</li>
          <li>شهروندانی که به دنبال محصولات دست‌ساز، تازه و باکیفیت از تولیدکنندگان شهر هستند.</li>
          <li>شهرداری و نهادهای حمایتی برای شناسایی، معرفی و توانمندسازی بانوان کارآفرین مناطق مختلف.</li>
        </ul>
        <div className="flex flex-wrap gap-3 mt-7">
          <Link href="/register" className="bg-[#F2C744] text-black font-black px-6 py-3 rounded-full flex items-center gap-2 text-sm">ثبت کسب‌وکار <ArrowLeft className="w-4 h-4"/></Link>
          <Link href="/artists" className="border font-bold px-6 py-3 rounded-full text-sm">مشاهده هنرمندان</Link>
        </div>
      </section>
      <p className="text-center text-[#999] text-xs mt-8">تماس: {settings.contact_phone} • {settings.contact_email} • {settings.contact_address}</p>
    </main>
  );
}
