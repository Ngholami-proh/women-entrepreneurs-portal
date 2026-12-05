import { db } from "@/db";
import { categories, regions } from "@/db/schema";
import { asc } from "drizzle-orm";
import AdminArtistForm from "@/components/AdminArtistForm";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
export const dynamic="force-dynamic";
export default async function NewArtist(){
  const cats=await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const regs=await db.select().from(regions).orderBy(asc(regions.number));
  return <main><nav className="text-[13px] text-[#777] flex items-center gap-1 mb-4"><Link href="/admin/artists" className="hover:text-black">هنرمندان</Link><ChevronRight className="w-3.5 h-3.5 rotate-180"/><span className="text-black font-bold">افزودن هنرمند جدید</span></nav><h1 className="text-[24px] font-black mb-5">افزودن هنرمند جدید</h1><AdminArtistForm categories={cats} regions={regs}/></main>;
}
