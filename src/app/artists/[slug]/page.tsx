import { notFound } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { db } from "@/db";
import { artists, profileViews } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { getArtistBySlug, getApprovedArtists } from "@/lib/data";
import ArtistCard from "@/components/ArtistCard";
import GalleryLightbox from "@/components/GalleryLightbox";
import ShareButtons from "@/components/ShareButtons";
import { MapPin, Phone, AtSign, Eye, BadgeCheck, Clock, ChevronRight } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({params}:{params:Promise<{slug:string}>}): Promise<Metadata> {
  const {slug}=await params;
  const data=await getArtistBySlug(slug);
  if(!data) return {title:"هنرمند یافت نشد"};
  const a=data.artist;
  return {
    title:`${a.firstName} ${a.lastName} | ${a.businessName} - بانوان کارآفرین شهر`,
    description:a.description?.slice(0,160) || a.businessDesc?.slice(0,160) || a.bio,
    openGraph:{ title:`${a.firstName} ${a.lastName} - ${a.businessName}`, description:a.bio, images:[a.avatarUrl], type:"profile" },
  };
}

export default async function ArtistProfile({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const data=await getArtistBySlug(slug);
  if(!data) notFound();
  const {artist:a, category, region, gallery}=data;
  if(a.status!=="approved"){
    // still show only if approved publicly; pending hidden
    notFound();
  }
  // record view (fire and forget-ish)
  try{
    await db.insert(profileViews).values({artistId:a.id});
    await db.update(artists).set({viewCount: sql`${artists.viewCount} + 1`}).where(eq(artists.id,a.id));
  }catch{}
  const h=await headers();
  const host=h.get("host")||"localhost:3000";
  const proto=host.includes("localhost")?"http":"https";
  const url=`${proto}://${host}/artists/${a.slug}`;
  let qr=""; try{ qr=await QRCode.toDataURL(url,{width:320, margin:2, color:{dark:"#292929", light:"#ffffff"}}); }catch{}
  const all=await getApprovedArtists();
  const similar=all.filter((x:any)=>x.id!==a.id && category && x.categoryName===category.name).slice(0,3);
  const similarFallback = similar.length? similar : all.filter((x:any)=>x.id!==a.id).slice(0,3);

  const jsonLd={"@context":"https://schema.org","@type":"LocalBusiness",name:a.businessName,description:a.description||a.businessDesc,image:a.avatarUrl,telephone:a.phone,address:{ "@type":"PostalAddress", addressLocality: region?.name||"شهر" }, founder:{"@type":"Person",name:`${a.firstName} ${a.lastName}`}};

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>
      <nav className="text-[13px] text-[#777] flex items-center gap-1 mb-5 flex-wrap"><Link href="/" className="hover:text-black">خانه</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><Link href="/artists" className="hover:text-black">بانک هنرمندان</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><span className="text-black font-bold">{a.firstName} {a.lastName}</span></nav>

      <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid lg:grid-cols-3">
          <div className="relative h-72 lg:h-auto min-h-[280px]">
            <img src={a.avatarUrl} alt={`${a.firstName} ${a.lastName}`} className="absolute inset-0 w-full h-full object-cover"/>
            <span className="absolute top-4 right-4 bg-[#F2C744] text-black text-[11px] font-black px-3 py-1.5 rounded-full flex items-center gap-1"><BadgeCheck className="w-3.5 h-3.5"/> پروفایل تأییدشده</span>
          </div>
          <div className="lg:col-span-2 p-6 lg:p-9">
            <div className="flex flex-wrap gap-2 mb-3">
              {category && <Link href={`/artists?category=${category.slug}`} className="bg-amber-50 border border-amber-100 text-[#8a6d0b] text-xs font-bold px-3 py-1.5 rounded-full">{category.name}</Link>}
              {region && <Link href={`/regions/${region.number}`} className="bg-[#EEF2E8] border border-[#dbe5d0] text-[#55684A] text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1"><MapPin className="w-3.5 h-3.5"/> {region.name}</Link>}
              <span className="bg-gray-50 border text-xs px-3 py-1.5 rounded-full flex items-center gap-1 text-[#777]"><Eye className="w-3.5 h-3.5"/> {a.viewCount.toLocaleString("fa-IR")} بازدید</span>
              <span className="bg-gray-50 border text-xs px-3 py-1.5 rounded-full flex items-center gap-1 text-[#777]"><Clock className="w-3.5 h-3.5"/> {a.experience||"—"}</span>
            </div>
            <h1 className="text-[28px] lg:text-[36px] font-black leading-tight">{a.firstName} {a.lastName}</h1>
            <p className="text-[#DDAF26] font-black text-lg mt-1">{a.businessName}</p>
            <p className="text-[#555] leading-8 mt-4 text-[15px]">{a.bio}</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <a href={`tel:${a.workPhone||a.phone}`} className="bg-[#F2C744] hover:bg-[#DDAF26] text-black font-black px-6 py-3 rounded-full flex items-center gap-2 text-sm"><Phone className="w-4 h-4"/> تماس مستقیم</a>
              {a.instagram && <a href={`https://instagram.com/${a.instagram.replace("@","")}`} target="_blank" rel="noreferrer" className="bg-[#292929] text-white font-bold px-6 py-3 rounded-full flex items-center gap-2 text-sm"><AtSign className="w-4 h-4"/> اینستاگرام: {a.instagram}</a>}
              <ShareButtons url={url} title={`${a.firstName} ${a.lastName} - ${a.businessName}`} qr={qr} name={a.businessName}/>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 mt-7 text-sm">
              <div className="bg-[#F8F8F6] rounded-2xl p-4"><div className="text-[#777] text-xs mb-1">شماره تماس</div><div dir="ltr" className="font-bold text-right">{a.phone||"—"}</div></div>
              <div className="bg-[#F8F8F6] rounded-2xl p-4"><div className="text-[#777] text-xs mb-1">تلفن کاری</div><div dir="ltr" className="font-bold text-right">{a.workPhone||"—"}</div></div>
              <div className="bg-[#F8F8F6] rounded-2xl p-4"><div className="text-[#777] text-xs mb-1">نوع فعالیت</div><div className="font-bold">{a.activityType}</div></div>
            </div>
            <p className="text-[11px] text-[#aaa] mt-3">اطلاعات تماس این پروفایل نمونه و ساختگی است (داده آزمایشی سامانه).</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-[24px] border p-6 lg:p-8">
            <h2 className="font-black text-xl mb-4">درباره {a.businessName}</h2>
            <p className="leading-9 text-[#444] text-[15px]">{a.description||a.businessDesc}</p>
            <h3 className="font-black text-lg mt-7 mb-3">بیوگرافی هنرمند</h3>
            <p className="leading-9 text-[#444] text-[15px]">{a.bio}</p>
          </section>
          <section className="bg-white rounded-[24px] border p-6 lg:p-8">
            <h2 className="font-black text-xl mb-5">گالری نمونه‌کارها <span className="text-sm text-[#777] font-normal">({gallery.length} تصویر — روی هر تصویر کلیک کنید)</span></h2>
            <GalleryLightbox images={gallery.map((g:any)=>({src:g.imageUrl,caption:g.caption}))} />
          </section>
        </div>
        <aside className="space-y-6">
          <section className="bg-[#292929] text-white rounded-[24px] p-6 text-center">
            <h3 className="font-black">QR Code پروفایل</h3>
            <p className="text-white/65 text-xs leading-6 mt-2">با اسکن این کد، مستقیماً به همین پروفایل منتقل شوید. مناسب چاپ روی کارت ویزیت و بسته‌بندی.</p>
            {qr && <div className="bg-white rounded-3xl p-4 w-fit mx-auto my-5"><img src={qr} alt={`QR ${a.businessName}`} className="w-44 h-44"/></div>}
            <div className="text-sm font-bold">{a.businessName}</div>
            <div className="text-[11px] text-white/50 mt-1" dir="ltr">{url}</div>
            <div className="flex gap-2 justify-center mt-5">
              <a href={qr} download={`qr-${a.slug}.png`} className="bg-[#F2C744] text-black font-black text-sm px-5 py-2.5 rounded-full">دانلود PNG</a>
<a href={qr} target="_blank" className="border border-white/40 font-bold text-sm px-5 py-2.5 rounded-full">چاپ / مشاهده</a>
            </div>
          </section>
          <section className="bg-white rounded-[24px] border p-6">
            <h3 className="font-black mb-4">اطلاعات تماس</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between"><span className="text-[#777]">موبایل</span><span dir="ltr" className="font-bold">{a.phone}</span></li>
              <li className="flex justify-between"><span className="text-[#777]">تلفن کاری</span><span dir="ltr" className="font-bold">{a.workPhone||"—"}</span></li>
              <li className="flex justify-between"><span className="text-[#777]">اینستاگرام</span><span className="font-bold" dir="ltr">@{a.instagram||"—"}</span></li>
              <li className="flex justify-between"><span className="text-[#777]">منطقه</span><span className="font-bold">{region?.name}</span></li>
              <li className="flex justify-between"><span className="text-[#777]">دسته</span><span className="font-bold">{category?.name}</span></li>
            </ul>
          </section>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="text-[24px] font-black mb-6">کسب‌وکارهای مشابه</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{similarFallback.map((x:any)=><ArtistCard key={x.id} artist={x}/>)}</div>
      </section>
    </main>
  );
}
