import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Eye } from "lucide-react";
import { getCatalogEditor } from "@/lib/catalog-data";
import CatalogSettingsForm from "@/components/catalog/CatalogSettingsForm";
import CatalogPagesManager from "@/components/catalog/CatalogPagesManager";
export const dynamic="force-dynamic";
export default async function CatalogEditor({params}:{params:Promise<{id:string}>}){
  const {id}=await params;const data=await getCatalogEditor(Number(id));if(!data)notFound();const {catalog,entries,available}=data;
  return <main><nav className="text-[13px] text-[#777] flex items-center gap-1 mb-4"><Link href="/admin/catalog">کاتالوگ‌ها</Link><ChevronRight size={14}/><span className="text-black font-bold">{catalog.title}</span></nav><div className="flex flex-wrap justify-between items-center gap-3 mb-5"><div><h1 className="text-[24px] font-black">ویرایش کاتالوگ</h1><p className="text-[#777] text-sm mt-1">{catalog.title}</p></div><Link href={`/catalog?catalog=${catalog.slug}&preview=1`} target="_blank" className="bg-[#292929] text-white font-bold px-5 py-2.5 rounded-full text-sm flex gap-2 items-center"><Eye size={17}/>پیش‌نمایش کاتالوگ</Link></div><div className="space-y-6"><CatalogSettingsForm catalog={catalog}/><CatalogPagesManager catalog={catalog} entries={entries} available={available}/></div></main>;
}
