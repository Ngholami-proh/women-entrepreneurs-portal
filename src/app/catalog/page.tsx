import Link from "next/link";
import "./catalog.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronRight, BookOpen, Sparkles, Users, MapPin, ArrowLeft } from "lucide-react";
import { getCatalogDocument, listCatalogs } from "@/lib/catalog-data";
import { getSession } from "@/lib/auth";
import CatalogViewer from "@/components/catalog/CatalogViewer";
import { fa } from "@/lib/catalog-types";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"کاتالوگ دیجیتال ورق‌زن | بانوان کارآفرین شهر",description:"کاتالوگ تعاملی زنان کارآفرین شهر؛ ورق زدن واقعی، جستجوی هنرمند، QR اختصاصی و معرفی کسب‌وکارها.",openGraph:{title:"کاتالوگ دیجیتال بانوان کارآفرین شهر",description:"هنر زنان، سرمایه شهر — کاتالوگ تعاملی با پروفایل‌های متصل به دیتابیس",type:"website",locale:"fa_IR"}};

export default async function CatalogRoute({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const sp=await searchParams; const selector=String(sp.catalog||""); const preview=sp.preview==="1";
  if(preview){const user=await getSession();if(user?.role!=="admin")notFound();}
  const data=await getCatalogDocument(selector||undefined,preview);
  if(!data) return <main className="max-w-3xl mx-auto px-4 py-20 text-center"><BookOpen className="w-14 h-14 mx-auto text-[#DDAF26]"/><h1 className="text-2xl font-black mt-5">کاتالوگ فعالی در دسترس نیست</h1><p className="text-[#777] mt-3 leading-8">مدیر سامانه هنوز کاتالوگی منتشر نکرده است. می‌توانید هنرمندان را در بانک اطلاعاتی مشاهده کنید.</p><Link href="/artists" className="inline-block bg-[#F2C744] font-black px-6 py-3 rounded-full mt-6">مشاهده هنرمندان</Link></main>;
  if(!data.artists.length&&!preview)return <main className="max-w-3xl mx-auto px-4 py-20 text-center"><BookOpen className="w-14 h-14 mx-auto text-[#DDAF26]"/><h1 className="text-2xl font-black mt-5">هنرمندی در این کاتالوگ ثبت نشده است</h1><p className="text-[#777] mt-3 leading-8">مدیر سامانه می‌تواند هنرمندان تأییدشده را از پنل مدیریت به این کاتالوگ اضافه کند.</p><Link href="/artists" className="inline-block bg-[#F2C744] font-black px-6 py-3 rounded-full mt-6">مشاهده بانک هنرمندان</Link></main>;
  const catalogs=(await listCatalogs()).filter(c=>c.isActive);
  let page=Number(sp.page)||1;
  if(sp.artist){const found=data.pages.find(p=>p.artist?.slug===String(sp.artist));if(found)page=found.pageNumber;}
  if(!data.pages.some(p=>p.pageNumber===page))page=1;
  return <main className="catalog-main"><div className="catalog-heading"><nav><Link href="/">خانه</Link><ChevronRight size={14}/><span>کاتالوگ دیجیتال</span></nav><div className="catalog-heading-row"><div><span className="catalog-eyebrow"><Sparkles size={14}/> هنر زنان، سرمایه شهر</span><h1>{data.catalog.title}</h1><p>{data.catalog.description}</p></div><div className="catalog-heading-stats">{catalogs.length>1&&<form action="/catalog" method="get" className="flex gap-2 items-center"><select name="catalog" defaultValue={data.catalog.slug} className="bg-white border rounded-xl px-3 py-2 text-xs">{catalogs.map(c=><option key={c.id} value={c.slug}>{c.title}</option>)}</select><button className="bg-[#F2C744] text-black font-bold px-3 py-2 rounded-xl text-xs">مشاهده</button></form>}<span><Users size={18}/><b>{fa(data.artists.length)}</b> هنرمند</span><span><BookOpen size={18}/><b>{fa(data.pages.length)}</b> صفحه</span><span><MapPin size={18}/> مناطق شهر</span></div></div></div><CatalogViewer document={data} initialPage={page} preview={preview}/><div className="catalog-below"><div><b>کاتالوگی که زندگی می‌کند</b><p>هر صفحه به پروفایل واقعی هنرمند متصل است. با کلیک روی تصویر یا دکمه «مشاهده اطلاعات بیشتر»، به کسب‌وکار او بروید.</p></div><Link href="/artists">مشاهده بانک هنرمندان <ArrowLeft size={17}/></Link></div></main>;
}
