import { db } from "@/db";
import { registrationRequests, categories, regions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { approveRequest, rejectRequest } from "@/lib/actions";
import { CheckCircle, XCircle } from "lucide-react";
import ConfirmForm from "@/components/ConfirmForm";
export const dynamic="force-dynamic";
export default async function AdminRequests({searchParams}:{searchParams:Promise<any>}){
  const sp=await searchParams; const filter=String(sp.status||"pending");
  const all=await db.select().from(registrationRequests).orderBy(desc(registrationRequests.createdAt));
  const rows=filter==="all"?all:all.filter((r:any)=>r.status===filter);
  const cats=await db.select().from(categories); const regs=await db.select().from(regions);
  const catName=(id:any)=>cats.find((c:any)=>c.id===id)?.name||"—"; const regName=(id:any)=>regs.find((r:any)=>r.id===id)?.name||"—";
  return (
    <main>
      <h1 className="text-[24px] font-black">مدیریت درخواست‌های ثبت‌نام</h1>
      <p className="text-[#777] text-sm mt-1 mb-5">با تأیید هر درخواست، پروفایل هنرمند و حساب کاربری او به‌صورت خودکار ساخته می‌شود.</p>
      <div className="flex gap-2 mb-5 flex-wrap">
        {[["pending","در انتظار تأیید"],["approved","تأیید شده"],["rejected","رد شده"],["all","همه"]].map(([v,l])=>(
          <a key={v} href={`/admin/requests?status=${v}`} className={`px-4 py-2 rounded-full text-sm font-bold ${filter===v?"bg-[#292929] text-white":"bg-white border hover:border-[#F2C744]"}`}>{l} ({v==="all"?all.length:all.filter((r:any)=>r.status===v).length.toLocaleString("fa-IR")})</a>
        ))}
      </div>
      <div className="space-y-4">
        {rows.map((r:any)=>(
          <article key={r.id} className="bg-white rounded-[24px] border p-5 lg:p-6">
            <div className="flex flex-wrap gap-4 items-start">
              <img src={r.avatarUrl||"https://images.pexels.com/photos/7585576/pexels-photo-7585576.jpeg?auto=compress&cs=tinysrgb&w=300"} alt="" className="w-16 h-16 rounded-2xl object-cover"/>
              <div className="flex-1 min-w-[220px]">
                <div className="flex flex-wrap items-center gap-2"><h2 className="font-black text-[17px]">{r.firstName} {r.lastName}</h2><span className="text-[#DDAF26] font-bold text-sm">{r.businessName}</span>
                <span className={`text-[11px] font-black px-2.5 py-1 rounded-full ${r.status==="pending"?"bg-amber-100 text-amber-800":r.status==="approved"?"bg-green-100 text-green-700":"bg-red-100 text-red-700"}`}>{r.status==="pending"?"در انتظار تأیید":r.status==="approved"?"تأیید شده":"رد شده"}</span></div>
                <div className="text-[13px] text-[#777] mt-1.5 leading-7">{catName(r.categoryId)} • {regName(r.regionId)} • <span dir="ltr">{r.phone}</span>{r.email?<> • <span dir="ltr">{r.email}</span></>:""}{r.instagram?<> • اینستاگرام: <span dir="ltr">@{r.instagram}</span></>:""} • {new Date(r.createdAt).toLocaleDateString("fa-IR")}</div>
                {r.description && <p className="text-sm leading-7 text-[#444] mt-2">{r.description}</p>}
                {r.experience && <p className="text-xs text-[#777] mt-1">سابقه: {r.experience}</p>}
                {r.status==="rejected" && r.rejectReason && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2 mt-2">دلیل رد: {r.rejectReason}</p>}
                {Array.isArray(r.galleryUrls) && r.galleryUrls.length>0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">{(r.galleryUrls as string[]).map((u:string,i:number)=><img key={i} src={u} alt={`نمونه ${i+1}`} className="w-20 h-16 object-cover rounded-xl"/>)}</div>
                )}
              </div>
            </div>
            {r.status==="pending" && (
              <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t items-end">
                <ConfirmForm action={approveRequest} message="این درخواست تأیید و پروفایل هنرمند منتشر شود؟">
                  <input type="hidden" name="id" value={r.id}/>
                  <button className="bg-green-600 hover:bg-green-700 text-white font-black text-sm px-6 py-2.5 rounded-full flex items-center gap-1.5"><CheckCircle className="w-4 h-4"/> تأیید و انتشار پروفایل</button>
                </ConfirmForm>
                <form action={rejectRequest} className="flex gap-2 flex-wrap items-center">
                  <input type="hidden" name="id" value={r.id}/>
                  <input name="reason" placeholder="دلیل رد (اختیاری)..." className="bg-[#F8F8F6] border border-gray-200 rounded-full py-2.5 px-4 text-sm w-[220px]"/>
                  <button className="bg-red-50 text-red-600 border border-red-100 font-bold text-sm px-5 py-2.5 rounded-full flex items-center gap-1.5"><XCircle className="w-4 h-4"/> رد درخواست</button>
                </form>
              </div>
            )}
          </article>
        ))}
        {rows.length===0 && <div className="bg-white rounded-3xl border border-dashed p-14 text-center text-[#777]">درخواستی با این وضعیت وجود ندارد.</div>}
      </div>
    </main>
  );
}
