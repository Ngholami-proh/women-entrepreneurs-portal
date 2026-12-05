import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { artists, categories, regions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import AdminArtistForm from "@/components/AdminArtistForm";
import { ChevronRight } from "lucide-react";
export const dynamic="force-dynamic";
export default async function EditArtist({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const rows=await db.select().from(artists).where(eq(artists.id,parseInt(id))).limit(1);
  if(!rows[0]) notFound();
  const cats=await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const regs=await db.select().from(regions).orderBy(asc(regions.number));
  return <main><nav className="text-[13px] text-[#777] flex items-center gap-1 mb-4"><Link href="/admin/artists" className="hover:text-black">هنرمندان</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><span className="text-black font-bold">ویرایش {rows[0].firstName} {rows[0].lastName}</span></nav><h1 className="text-[24px] font-black mb-5">ویرایش پروفایل هنرمند</h1><AdminArtistForm artist={rows[0]} categories={cats} regions={regs}/><p className="text-xs text-[#999] mt-4">آدرس عمومی پروفایل: <Link href={`/artists/${rows[0].slug}`} className="text-[#9a7b12] font-bold" dir="ltr">/artists/{rows[0].slug}</Link></p></main>;
}
