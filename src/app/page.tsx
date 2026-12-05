import Link from "next/link";
import { Search, ArrowLeft, Users, Briefcase, LayoutGrid, MapPin, Sparkles, ShieldCheck, Heart, TrendingUp, BookOpen } from "lucide-react";
import { getCategoriesWithCount, getRegionsWithCount, getApprovedArtists, getStats, getActiveBanner, getSettings } from "@/lib/data";
import ArtistCard from "@/components/ArtistCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [cats, regs, artists, stats, banner, settings] = await Promise.all([
    getCategoriesWithCount(), getRegionsWithCount(), getApprovedArtists(), getStats(), getActiveBanner(), getSettings()
  ]);
  const featured = artists.filter((a:any)=>a.isFeatured).slice(0,3);
  const latest = artists.slice(0,6);
  const heroImg = banner?.imageUrl || "https://images.pexels.com/photos/6532059/pexels-photo-6532059.jpeg?auto=compress&cs=tinysrgb&w=1200";
  return (
    <main>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#292929] text-white">
        <div className="absolute inset-0 opacity-40"><img src={heroImg} alt="زنان کارآفرین و صنایع دستی" className="w-full h-full object-cover"/></div>
        <div className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/50 to-transparent"/>
        <div className="relative max-w-7xl mx-auto px-4 py-16 lg:py-24 grid lg:grid-cols-2 gap-10 items-center">
          <div className="fade-up">
            <span className="inline-flex items-center gap-2 bg-[#F2C744] text-black text-xs font-black px-3 py-1.5 rounded-full"><Sparkles className="w-3.5 h-3.5"/> نسخه دیجیتال کاتالوگ زنان کارآفرین شهر</span>
            <h1 className="text-[34px] leading-[1.25] lg:text-[52px] font-black mt-5">توانمندی زنان،<br/><span className="text-[#F2C744]">سرمایه‌ای برای آینده شهر</span></h1>
            <p className="text-white/80 leading-8 mt-4 text-[15px] max-w-xl">با هنرمندان، صنعتگران و بانوان صاحب کسب‌وکار شهر آشنا شوید؛ محصولات دست‌ساز را ببینید، جستجو کنید و مستقیم با تولیدکننده در تماس باشید.</p>
            <form action="/artists" method="get" className="mt-7 bg-white rounded-full p-1.5 flex items-center shadow-xl max-w-xl">
              <Search className="w-5 h-5 text-gray-400 mr-3 shrink-0"/>
              <input name="q" placeholder="نام هنرمند، نام کسب‌وکار یا دسته..." className="flex-1 text-black text-sm px-2 py-2 border-none !shadow-none min-w-0"/>
              <button className="bg-[#F2C744] hover:bg-[#DDAF26] text-black font-black px-5 py-2.5 rounded-full text-sm shrink-0">جستجو</button>
            </form>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link href="/artists" className="bg-[#F2C744] text-black font-black px-6 py-3 rounded-full flex items-center gap-2 hover:bg-white transition">مشاهده کسب‌وکارها <ArrowLeft className="w-4 h-4"/></Link>
              <Link href="/register" className="border border-white/50 hover:bg-white hover:text-black font-bold px-6 py-3 rounded-full transition">ثبت کسب‌وکار شما</Link>
            </div>
          </div>
          <div className="hidden lg:grid grid-cols-2 gap-3 fade-up">
            <img src="https://images.pexels.com/photos/18864019/pexels-photo-18864019.jpeg?auto=compress&cs=tinysrgb&w=700" alt="عروسک دست‌ساز" className="rounded-[24px] h-56 w-full object-cover border-4 border-white/20"/>
            <img src="https://images.pexels.com/photos/7585576/pexels-photo-7585576.jpeg?auto=compress&cs=tinysrgb&w=700" alt="بافتنی" className="rounded-[24px] h-56 w-full object-cover mt-8 border-4 border-white/20"/>
            <img src="https://images.pexels.com/photos/6262831/pexels-photo-6262831.jpeg?auto=compress&cs=tinysrgb&w=700" alt="زیورآلات" className="rounded-[24px] h-56 w-full object-cover border-4 border-white/20"/>
            <img src="https://images.pexels.com/photos/29286722/pexels-photo-29286722.jpeg?auto=compress&cs=tinysrgb&w=700" alt="سفال دست‌ساز" className="rounded-[24px] h-56 w-full object-cover mt-8 border-4 border-white/20"/>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-7xl mx-auto px-4 -mt-8 relative z-10">
        <div className="bg-white rounded-[28px] shadow-[0_16px_50px_rgba(0,0,0,0.08)] border border-amber-100 grid grid-cols-2 lg:grid-cols-4 divide-x divide-x-reverse divide-gray-100 overflow-hidden">
          {[
            {icon:Users,label:"هنرمند و کارآفرین",value:stats.approved},
            {icon:Briefcase,label:"کسب‌وکار فعال",value:stats.approved},
            {icon:LayoutGrid,label:"دسته‌بندی شغلی",value:stats.categories},
            {icon:MapPin,label:"منطقه تحت پوشش",value:stats.regions},
          ].map(s=>(
            <div key={s.label} className="p-6 text-center">
              <s.icon className="w-7 h-7 mx-auto text-[#DDAF26]"/>
              <div className="text-[28px] font-black mt-2">{s.value.toLocaleString("fa-IR")}</div>
              <div className="text-[13px] text-[#777]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pt-10">
        <div className="relative overflow-hidden rounded-[28px] bg-[#30372d] text-white p-7 lg:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border border-[#6B7C5E]/40">
          <div className="flex items-center gap-5"><span className="w-16 h-16 rounded-2xl bg-[#F2C744] text-black grid place-items-center shrink-0"><BookOpen className="w-8 h-8"/></span><div><span className="text-[#F2C744] text-xs font-black">تجربه‌ای تازه از کاتالوگ چاپی</span><h2 className="text-[23px] font-black mt-1">کاتالوگ دیجیتال ورق‌زن</h2><p className="text-white/70 text-sm mt-1 leading-7">هنرمندان شهر را ورق بزنید؛ جستجو کنید، پروفایل‌ها را ببینید و با QR به کسب‌وکارها متصل شوید.</p></div></div>
          <Link href="/catalog" className="bg-[#F2C744] hover:bg-white text-black font-black px-7 py-3.5 rounded-full flex items-center gap-2 text-sm shrink-0 transition">ورق زدن کاتالوگ <ArrowLeft className="w-4 h-4"/></Link>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 pt-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div><span className="text-[#DDAF26] font-black text-sm">دسته‌بندی مشاغل</span><h2 className="text-[26px] lg:text-[32px] font-black mt-1">هر هنر، یک دسته؛ هر دسته، یک داستان</h2></div>
          <Link href="/categories" className="hidden md:flex items-center gap-1 font-bold text-sm text-[#6B7C5E] hover:underline shrink-0">همه دسته‌ها <ArrowLeft className="w-4 h-4"/></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {cats.slice(0,10).map((c:any)=>(
            <Link key={c.id} href={`/artists?category=${c.slug}`} className="group relative rounded-[22px] overflow-hidden h-44 shadow-sm hover:shadow-xl transition">
              <img src={c.imageUrl} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-500"/>
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"/>
              <div className="absolute bottom-0 p-4 text-white">
                <div className="font-black text-[15px] leading-6">{c.name}</div>
                <div className="text-[11px] text-white/80">{c.artistCount.toLocaleString("fa-IR")} کسب‌وکار</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 pt-16">
        <div className="flex items-end justify-between mb-7">
          <div><span className="text-[#DDAF26] font-black text-sm flex items-center gap-1"><Sparkles className="w-4 h-4"/> هنرمندان منتخب</span><h2 className="text-[26px] lg:text-[32px] font-black mt-1">منتخب‌های این ماه شهر</h2></div>
          <Link href="/artists" className="font-bold text-sm text-[#6B7C5E] hover:underline flex items-center gap-1">مشاهده همه <ArrowLeft className="w-4 h-4"/></Link>
        </div>
        {featured.length? <div className="grid md:grid-cols-3 gap-5">{featured.map((a:any)=><ArtistCard key={a.id} artist={a}/>)}</div> : <div className="bg-white rounded-3xl p-10 text-center text-[#777]">هنرمند منتخبی ثبت نشده است.</div>}
      </section>

      {/* LATEST */}
      <section className="bg-white border-y border-gray-100 mt-16 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-7">
            <div><span className="text-[#6B7C5E] font-black text-sm flex items-center gap-1"><TrendingUp className="w-4 h-4"/> تازه‌ترین‌ها</span><h2 className="text-[26px] lg:text-[32px] font-black mt-1">جدیدترین کسب‌وکارهای تأییدشده</h2></div>
            <Link href="/artists?sort=newest" className="font-bold text-sm hover:underline flex items-center gap-1">همه کسب‌وکارها <ArrowLeft className="w-4 h-4"/></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{latest.map((a:any)=><ArtistCard key={a.id} artist={a}/>)}</div>
        </div>
      </section>

      {/* REGIONS */}
      <section className="max-w-7xl mx-auto px-4 pt-16">
        <div className="mb-7"><span className="text-[#DDAF26] font-black text-sm">مناطق شهرداری</span><h2 className="text-[26px] lg:text-[32px] font-black mt-1">هنرمندان را در منطقه خودتان پیدا کنید</h2></div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
          {regs.map((r:any)=>(
            <Link key={r.id} href={`/regions/${r.number}`} className="bg-white rounded-3xl border border-gray-100 p-4 text-center hover:border-[#F2C744] hover:shadow-lg transition group">
              <div className="w-14 h-14 mx-auto rounded-2xl overflow-hidden"><img src={r.imageUrl} alt={r.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition"/></div>
              <div className="font-black mt-3 text-sm">{r.name}</div>
              <div className="text-[11px] text-[#777] mt-1">{r.artistCount} هنرمند</div>
            </Link>
          ))}
        </div>
      </section>

      {/* MISSION + CTA */}
      <section className="max-w-7xl mx-auto px-4 pt-16 grid lg:grid-cols-2 gap-6">
        <div className="bg-[#6B7C5E] text-white rounded-[28px] p-8 lg:p-10">
          <h2 className="text-[24px] font-black">اهداف و مأموریت سامانه</h2>
          <p className="leading-8 text-white/85 mt-4 text-[14px]">{settings.about_text || "حمایت از کسب‌وکارهای خانگی زنان، معرفی هنرمندان و ایجاد دسترسی آسان شهروندان به محصولات دست‌ساز."}</p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-2"><ShieldCheck className="w-5 h-5 text-[#F2C744] shrink-0"/> پروفایل تأییدشده و قابل اعتماد برای هر کسب‌وکار</li>
            <li className="flex gap-2"><Heart className="w-5 h-5 text-[#F2C744] shrink-0"/> حمایت از اقتصاد خانگی و توانمندسازی اقتصادی زنان</li>
            <li className="flex gap-2"><MapPin className="w-5 h-5 text-[#F2C744] shrink-0"/> پوشش مناطق مختلف شهرداری و دسترسی محلی</li>
          </ul>
          <Link href="/about" className="inline-flex mt-7 bg-white text-[#55684A] font-black px-6 py-3 rounded-full text-sm">بیشتر درباره طرح بدانید</Link>
        </div>
        <div className="relative rounded-[28px] overflow-hidden min-h-[320px]">
          <img src="https://images.pexels.com/photos/7356568/pexels-photo-7356568.jpeg?auto=compress&cs=tinysrgb&w=1100" alt="فراخوان ثبت نام زنان کارآفرین" className="absolute inset-0 w-full h-full object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"/>
          <div className="relative p-8 lg:p-10 flex flex-col justify-end h-full text-white">
            <span className="bg-[#F2C744] text-black text-xs font-black px-3 py-1 rounded-full w-fit">فراخوان ثبت‌نام</span>
            <h2 className="text-[24px] font-black mt-3">شما هم در کاتالوگ دیجیتال شهر باشید</h2>
            <p className="text-white/80 text-sm leading-7 mt-2">اگر هنرمند یا صاحب کسب‌وکار خانگی هستید، در چند دقیقه ثبت‌نام کنید تا پس از تأیید، پروفایل شما با QR اختصاصی منتشر شود.</p>
            <Link href="/register" className="mt-5 bg-[#F2C744] text-black font-black px-6 py-3 rounded-full w-fit text-sm hover:bg-white transition">ثبت کسب‌وکار من</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
