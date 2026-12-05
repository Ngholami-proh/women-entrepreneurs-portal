"use client";
import { forwardRef } from "react";
import Link from "next/link";
import { ArrowUpLeft, MapPin, Phone, AtSign, Sparkles, Star, Flower2 } from "lucide-react";
import CatalogImage from "./CatalogImage";
import type { CatalogPageData, CatalogInfo } from "@/lib/catalog-types";
import { fa } from "@/lib/catalog-types";

type Props={page:CatalogPageData;catalog:CatalogInfo;total:number;artistCount?:number;categoryCount?:number;regionCount?:number;preview?:boolean;};
const CatalogPage=forwardRef<HTMLElement,Props>(function CatalogPage({page,catalog,total,artistCount,categoryCount,regionCount,preview=false},ref){
  const a=page.artist;
  const hard=page.kind==="cover"||page.kind==="back";
  return <article ref={ref} className={`catalog-page catalog-${page.kind} template-${page.template}`} data-density={hard?"hard":"soft"} data-page-number={page.pageNumber} dir="rtl">
    <div className="page-frame"/>
    {page.kind==="cover" && <>
      <div className="cover-top"><span>پورتال زنان کارآفرین</span><Flower2 size={22}/><span>نسخه دیجیتال</span></div>
      <div className="cover-title"><span className="cover-kicker">هنر، خلاقیت و اقتصاد خانگی</span><h2>{catalog.coverTitle||catalog.title}</h2><p>{catalog.coverSubtitle}</p><div className="gold-rule"><span/><Sparkles size={17}/><span/></div></div>
      <div className="cover-photo"><CatalogImage src={catalog.coverImage} alt="زنان هنرمند در حال بافتنی" eager/><div className="cover-photo-border"/></div>
      <div className="cover-caption">داستان زنان، هنر دست‌ها و آینده شهر</div>
      <div className="cover-stats"><div><b>{fa(artistCount??total-2)}</b><span>هنرمند و کسب‌وکار</span></div><div><b>{fa(regionCount??14)}</b><span>منطقه شهرداری</span></div><div><b>{fa(categoryCount??10)}</b><span>حوزه هنری</span></div></div>
      <div className="cover-bottom"><span>کاتالوگ چاپی • نسخه تعاملی</span><span>۱۴۰۵</span></div>
    </>}
    {page.kind==="artist" && a && <div className="artist-page-inner">
      <div className="artist-page-top"><span><Flower2 size={15}/> بانوان کارآفرین شهر</span><span>{page.featured?<><Star size={12} fill="currentColor"/> هنرمند منتخب</>:"کاتالوگ دیجیتال"}</span></div>
      <div className="artist-page-heading"><div><Link href={`/artists/${a.slug}`} target={preview?"_blank":undefined} className="artist-page-name">{a.firstName} {a.lastName}</Link><h3>{a.businessName}</h3></div><span className="artist-page-badge"><MapPin size={12}/>{a.regionName}</span></div>
      <div className="artist-page-category"><span>{a.categoryName}</span><span>هنر دست‌ساز • تولید محلی</span></div>
      <Link href={`/artists/${a.slug}`} target={preview?"_blank":undefined} className="artist-main-photo" aria-label={`مشاهده پروفایل ${a.firstName} ${a.lastName}`}><CatalogImage src={a.images[(page.part||1)-1]?.imageUrl||a.avatarUrl} alt={`${a.businessName} — نمونه کار`}/><span className="photo-label">نمونه کارهای دست‌ساز</span></Link>
      <div className="artist-thumbnails">{[0,1].map((i)=>{const image=a.images[((page.part||1)+i)%Math.max(1,a.images.length)];return <Link key={i} href={`/artists/${a.slug}`} target={preview?"_blank":undefined} aria-label={`تصویر نمونه کار ${i+1}`}><CatalogImage src={image?.imageUrl||a.avatarUrl} alt={image?.caption||a.businessName}/></Link>;})}</div>
      <section className="artist-intro"><h4><span/>معرفی کسب‌وکار</h4><p>{a.shortDescription||a.description||"اطلاعات معرفی کسب‌وکار به‌زودی تکمیل می‌شود."}</p></section>
      <div className="artist-contact"><div className="artist-contact-details"><span><Phone size={12}/><b dir="ltr">{a.phone||"—"}</b></span>{a.instagram&&<span><AtSign size={12}/><b dir="ltr">@{a.instagram}</b></span>}<span className="sample-contact">اطلاعات تماس نمونه و ساختگی است</span></div><div className="artist-qr"><CatalogImage src={`/api/qr/${encodeURIComponent(a.slug)}`} alt={`QR پروفایل ${a.firstName} ${a.lastName}`}/><span>اسکن پروفایل</span></div></div>
      <div className="artist-page-footer"><Link href={`/artists/${a.slug}`} target={preview?"_blank":undefined}>مشاهده اطلاعات بیشتر <ArrowUpLeft size={13}/></Link><span>{fa(page.pageNumber)}{(page.parts||1)>1?` / ${fa(page.part||1)}`:""}</span></div>
    </div>}
    {page.kind==="blank" && <div className="blank-page"><Flower2 size={64}/><h2>هنر در دست‌های شما</h2><p>هر کسب‌وکار، داستانی از خلاقیت و تلاش است.</p><span>بانوان کارآفرین شهر</span></div>}
    {page.kind==="back" && <>
      <div className="back-brand"><Flower2 size={30}/><span>بانوان کارآفرین شهر</span></div>
      <div className="back-title"><h2>{catalog.backTitle}</h2><div className="gold-rule"><span/><Sparkles size={18}/><span/></div></div>
      <div className="back-photo"><CatalogImage src={catalog.backImage} alt="زنان کارآفرین شهر"/></div>
      <p className="back-description">{catalog.backDescription}</p>
      <div className="back-qr"><CatalogImage src={`/api/qr/catalog?catalog=${encodeURIComponent(catalog.slug)}`} alt="QR کاتالوگ دیجیتال"/><div><b>کاتالوگ همیشه همراه شما</b><span>با اسکن کد، نسخه دیجیتال را ببینید</span></div></div>
      <div className="back-footer"><span>حمایت از اقتصاد خانگی و هنر زنان شهر</span><span>{fa(page.pageNumber)}</span></div>
    </>}
  </article>;
});
export default CatalogPage;
