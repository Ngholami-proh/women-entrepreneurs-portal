import { db } from "@/db";
import { users } from "@/db/schema";
import { desc } from "drizzle-orm";
import { setUserStatus, setUserRole } from "@/lib/actions";
import { Ban, CheckCircle } from "lucide-react";
import ConfirmForm from "@/components/ConfirmForm";
export const dynamic="force-dynamic";
export default async function AdminUsers(){
  const rows=await db.select().from(users).orderBy(desc(users.createdAt));
  return (
    <main>
      <h1 className="text-[24px] font-black mb-1">مدیریت کاربران و نقش‌ها</h1>
      <p className="text-[#777] text-sm mb-5">نقش‌ها: مدیر (دسترسی کامل) • هنرمند (پروفایل خودش) • بازدیدکننده (مشاهده عمومی). کنترل دسترسی در سرور انجام می‌شود.</p>
      <div className="bg-white rounded-[24px] border overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full text-sm min-w-[760px]">
          <thead><tr className="bg-[#F8F8F6] text-[#777] text-[12px]"><th className="text-right p-4">کاربر</th><th className="text-right p-4">نقش</th><th className="text-right p-4">وضعیت</th><th className="text-right p-4">تاریخ عضویت</th><th className="text-right p-4">عملیات</th></tr></thead>
          <tbody className="divide-y">
            {rows.map((u:any)=>(
              <tr key={u.id} className="hover:bg-amber-50/40">
                <td className="p-4"><div className="font-black">{u.name}</div><div className="text-xs text-[#777]" dir="ltr">{u.email}</div>{u.phone && <div className="text-[11px] text-[#999]" dir="ltr">{u.phone}</div>}</td>
                <td className="p-4">
                  <form action={setUserRole} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={u.id}/>
                    <select name="role" defaultValue={u.role} className="bg-[#F8F8F6] border rounded-full py-1.5 px-3 text-[13px] font-bold">
                      <option value="admin">مدیر</option><option value="artist">هنرمند</option><option value="visitor">بازدیدکننده</option>
                    </select>
                    <button className="text-xs bg-[#292929] text-white px-3 py-1.5 rounded-full font-bold">ذخیره نقش</button>
                  </form>
                </td>
                <td className="p-4"><span className={`text-[11px] font-black px-2.5 py-1 rounded-full ${u.status==="active"?"bg-green-100 text-green-700":"bg-red-100 text-red-700"}`}>{u.status==="active"?"فعال":"مسدود"}</span></td>
                <td className="p-4 text-[#777]">{new Date(u.createdAt).toLocaleDateString("fa-IR")}</td>
                <td className="p-4">
                  {u.status==="active" ? (
                    <ConfirmForm action={setUserStatus} message="این کاربر مسدود شود؟"><input type="hidden" name="id" value={u.id}/><input type="hidden" name="status" value="blocked"/><button className="flex items-center gap-1 bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-3.5 py-1.5 rounded-full"><Ban className="w-3.5 h-3.5"/> مسدودسازی</button></ConfirmForm>
                  ) : (
                    <form action={setUserStatus}><input type="hidden" name="id" value={u.id}/><input type="hidden" name="status" value="active"/><button className="flex items-center gap-1 bg-green-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full"><CheckCircle className="w-3.5 h-3.5"/> رفع مسدودی</button></form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {rows.length===0 && <p className="p-10 text-center text-[#777]">کاربری ثبت نشده است.</p>}
      </div>
    </main>
  );
}
