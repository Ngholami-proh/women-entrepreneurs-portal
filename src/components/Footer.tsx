import Link from "next/link";
import { AtSign, Send, Mail, Phone, MapPin, Heart } from "lucide-react";
export default function Footer(){
  return (
    <footer className="bg-[#292929] text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-4"><div className="w-11 h-11 rounded-2xl bg-[#F2C744] text-black grid place-items-center font-black text-xl">ب</div><div><div className="font-black">بانوان کارآفرین شهر</div><div className="text-xs text-white/60">Women Entrepreneurs Portal</div></div></div>
          <p className="text-sm text-white/70 leading-7">نسخه دیجیتال کاتالوگ چاپی معرفی زنان کارآفرین؛ پلی میان هنرمندان، کسب‌وکارهای خانگی و شهروندان شهر.</p>
          <div className="flex gap-2 mt-4">
            <a href="https://instagram.com" target="_blank" className="w-9 h-9 rounded-full bg-white/10 grid place-items-center hover:bg-[#F2C744] hover:text-black transition"><AtSign className="w-4 h-4"/></a>
            <a href="https://t.me" target="_blank" className="w-9 h-9 rounded-full bg-white/10 grid place-items-center hover:bg-[#F2C744] hover:text-black transition"><Send className="w-4 h-4"/></a>
            <a href="mailto:info@women-city.example" className="w-9 h-9 rounded-full bg-white/10 grid place-items-center hover:bg-[#F2C744] hover:text-black transition"><Mail className="w-4 h-4"/></a>
          </div>
        </div>
        <div>
          <h4 className="font-black mb-4 text-[#F2C744]">دسترسی سریع</h4>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li><Link href="/artists" className="hover:text-[#F2C744]">بانک هنرمندان</Link></li>
            <li><Link href="/categories" className="hover:text-[#F2C744]">دسته‌بندی مشاغل</Link></li>
            <li><Link href="/regions" className="hover:text-[#F2C744]">مناطق شهرداری</Link></li>
            <li><Link href="/register" className="hover:text-[#F2C744]">ثبت کسب‌وکار</Link></li>
            <li><Link href="/about" className="hover:text-[#F2C744]">معرفی طرح</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-black mb-4 text-[#F2C744]">دسته‌های پرطرفدار</h4>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li><Link href="/artists?category=knitting" className="hover:text-[#F2C744]">بافتنی و قلاب‌بافی</Link></li>
            <li><Link href="/artists?category=doll" className="hover:text-[#F2C744]">عروسک‌سازی</Link></li>
            <li><Link href="/artists?category=jewelry" className="hover:text-[#F2C744]">زیورآلات دست‌ساز</Link></li>
            <li><Link href="/artists?category=food" className="hover:text-[#F2C744]">محصولات غذایی خانگی</Link></li>
            <li><Link href="/artists?category=handicraft" className="hover:text-[#F2C744]">صنایع دستی</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-black mb-4 text-[#F2C744]">تماس با ما</h4>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex gap-2"><MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#F2C744]"/> تهران، ساختمان شهرداری، طبقه دوم</li>
            <li className="flex gap-2"><Phone className="w-4 h-4 shrink-0 text-[#F2C744]"/> 021-88000000</li>
            <li className="flex gap-2"><Mail className="w-4 h-4 shrink-0 text-[#F2C744]"/> info@women-city.example</li>
          </ul>
          <Link href="/login" className="inline-block mt-5 bg-[#F2C744] text-black font-bold text-sm px-5 py-2.5 rounded-full hover:bg-[#DDAF26]">ورود مدیران و هنرمندان</Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50 px-4">© {new Date().getFullYear()} بانوان کارآفرین شهر — تمامی حقوق محفوظ است. اطلاعات تماس هنرمندان نمونه و ساختگی است. <span className="inline-flex items-center gap-1">ساخته شده با <Heart className="w-3 h-3 text-[#F2C744]"/> برای زنان شهر</span></div>
    </footer>
  );
}
