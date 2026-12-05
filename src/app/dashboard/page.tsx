import { redirect } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { db } from "@/db";
import { artists, categories, regions, galleryImages, registrationRequests } from "@/db/schema";
import { eq, asc, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import ArtistDashboardForms from "@/components/ArtistDashboardForms";
import { Eye, BadgeCheck, Image as ImageIcon, QrCode, ExternalLink, Clock } from "lucide-react";

export const dynamic="force-dynamic";
export const metadata={title:"پنل کاربری هنرمند | بانوان کارآفرین شهر"};

export default async function DashboardPage(){
  const session=await getSession();
  if(!session) redirect("/login");
  if(session.role==="admin") redirect("/admin");
  if(session.role!=="artist") redirect("/login");

  const artistRows=await db.select().from(artists).where(eq(artists.userId,session.id)).limit(1);
  const artist=artistRows[0];
  const cats=await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const regs=await db.select().from(regions).orderBy(asc(regions.number));
  const myRequests=await db.select().from(registrationRequests).where(eq(registrationRequests.phone, "")).limit(0); // placeholder replaced below by email match
  const reqByEmail = session.email ? await db.select().from(registrationRequests).where(eq(registrationRequests.email, session.email)).orderBy(desc(registrationRequests.createdAt)) : [];

  if(!artist){
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-[28px] border p-10 text-center">
          <h1 className="text-[24px] font-black">پروفایل هنرمندی شما هنوز تأیید نشده است</h1>
          {reqByEmail.length? (
            <div className="mt-6 space-y-3 text-right">
              {reqByEmail.map((r:any)=>(
                <div key={r.id} className="bg-[#F8F8F6] border rounded-2xl p-4 flex justify-between flex-wrap gap-2">
                  <div><b>{r.businessName}</b> — {r.firstName} {r.lastName}<div className="text-xs text-[#777] mt-1">{new Date(r.createdAt).toLocaleDateString("fa-IR")}</div></div>
                  <span className={`text-xs font-black px-3 py-1.5 rounded-full h-fit ${r.status==="pending"?"bg-amber-100 text-amber-800": r.status==="approved"?"bg-green-100 text-green-700":"bg-red-100 text-red-700"}`}>{r.status==="pending"?"در انتظار تأیید":r.status==="approved"?"تأیید شده":"رد شده"}{r.rejectReason?` — ${r.rejectReason}`:""}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-[#777] leading-8 mt-4">درخواست ثبت کسب‌وکاری با این حساب یافت نشد. از فرم ثبت‌نام استفاده کنید؛ پس از تأیید مدیر، پروفایل شما اینجا نمایش داده می‌شود.</p>}
          <Link href="/register" className="inline-block mt-7 bg-[#F2C744] font-black px-7 py-3 rounded-full text-sm">ثبت درخواست کسب‌وکار</Link>
        </div>
      </main>
    );
  }

  const gallery=await db.select().from(galleryImages).where(eq(galleryImages.artistId,artist.id)).orderBy(asc(galleryImages.sortOrder));
  const h=await headers(); const host=h.get("host")||"localhost:3000"; const proto=host.includes("localhost")?"http":"https";
  const url=`${proto}://${host}/artists/${artist.slug}`;
  let qr=""; try{ qr=await QRCode.toDataURL(url,{width:280,margin:2}); }catch{}

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div><h1 className="text-[26px] font-black">پنل کاربری هنرمند</h1><p className="text-[#777] text-sm mt-1">سلام {session.name} — پروفایل و گالری کسب‌وکار خود را مدیریت کنید.</p></div>
        <Link href={`/artists/${artist.slug}`} target="_blank" className="bg-[#292929] text-white font-bold px-5 py-2.5 rounded-full text-sm flex items-center gap-2"><ExternalLink className="w-4 h-4"/> مشاهده پروفایل عمومی</Link>
      </div>

      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-3xl border p-5"><div className="flex items-center gap-2 text-[#777] text-sm"><Eye className="w-4 h-4 text-[#DDAF26]"/> بازدید پروفایل</div><div className="text-[26px] font-black mt-2">{artist.viewCount.toLocaleString("fa-IR")}</div></div>
        <div className="bg-white rounded-3xl border p-5"><div className="flex items-center gap-2 text-[#777] text-sm"><ImageIcon className="w-4 h-4 text-[#DDAF26]"/> تصاویر گالری</div><div className="text-[26px] font-black mt-2">{gallery.length.toLocaleString("fa-IR")}</div></div>
        <div className="bg-white rounded-3xl border p-5"><div className="flex items-center gap-2 text-[#777] text-sm"><BadgeCheck className="w-4 h-4 text-[#DDAF26]"/> وضعیت تأیید</div><div className="mt-2"><span className={`text-sm font-black px-3 py-1.5 rounded-full ${artist.status==="approved"?"bg-green-100 text-green-700":artist.status==="pending"?"bg-amber-100 text-amber-800":"bg-gray-100"}`}>{artist.status==="approved"?"تأیید شده و فعال":artist.status==="pending"?"در انتظار تأیید":artist.status}</span></div></div>
        <div className="bg-white rounded-3xl border p-5"><div className="flex items-center gap-2 text-[#777] text-sm"><Clock className="w-4 h-4 text-[#DDAF26]"/> سابقه فعالیت</div><div className="font-black mt-2.5">{artist.experience||"—"}</div></div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2"><ArtistDashboardForms artist={artist} categories={cats} regions={regs} gallery={gallery} /></div>
        <aside className="bg-[#292929] text-white rounded-[24px] p-6 text-center sticky top-24">
          <h3 className="font-black flex items-center justify-center gap-2"><QrCode className="w-5 h-5 text-[#F2C744]"/> QR اختصاصی شما</h3>
          <p className="text-white/65 text-xs leading-6 mt-2">برای چاپ روی کارت ویزیت، بسته‌بندی یا بنر فروشگاه</p>
          {qr && <div className="bg-white rounded-3xl p-4 w-fit mx-auto my-5"><img src={qr} alt="QR پروفایل" className="w-44 h-44"/></div>}
          <div className="font-bold text-sm">{artist.businessName}</div>
          <div dir="ltr" className="text-[11px] text-white/50 mt-1 break-all">{url}</div>
          <a href={qr} download={`qr-${artist.slug}.png`} className="inline-block mt-5 bg-[#F2C744] text-black font-black text-sm px-6 py-2.5 rounded-full">دانلود QR (PNG)</a>
        </aside>
      </div>
    </main>
  );
}
