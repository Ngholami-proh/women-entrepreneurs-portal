import Link from "next/link";
import { MapPin, Eye, Star, ArrowLeft } from "lucide-react";

export default function ArtistCard({ artist }: { artist: any }) {
  return (
    <article className="bg-white rounded-[24px] overflow-hidden border border-gray-100 shadow-[0_6px_30px_rgba(0,0,0,0.05)] hover:shadow-[0_16px_40px_rgba(221,175,38,0.18)] hover:-translate-y-1 transition group flex flex-col">
      <div className="relative h-52 overflow-hidden">
        <img src={artist.avatarUrl} alt={`${artist.firstName} ${artist.lastName} - ${artist.businessName}`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        {artist.isFeatured && <span className="absolute top-3 right-3 bg-[#F2C744] text-black text-[11px] font-black px-3 py-1 rounded-full flex items-center gap-1 shadow"><Star className="w-3 h-3 fill-black"/> منتخب</span>}
        <span className="absolute bottom-3 right-3 bg-white/95 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1"><MapPin className="w-3 h-3 text-[#DDAF26]"/> {artist.regionName || "—"}</span>
        <span className="absolute bottom-3 left-3 bg-black/55 text-white text-[11px] px-2 py-1 rounded-full flex items-center gap-1"><Eye className="w-3 h-3"/> {artist.viewCount}</span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-black text-[16px]">{artist.firstName} {artist.lastName}</h3>
            <p className="text-[13px] text-[#DDAF26] font-bold mt-0.5">{artist.businessName}</p>
          </div>
          <span className="shrink-0 text-[11px] bg-amber-50 text-[#8a6d0b] border border-amber-100 px-2.5 py-1 rounded-full font-bold">{artist.categoryName || "سایر"}</span>
        </div>
        <p className="text-[13px] text-[#777] leading-6 mt-3 line-clamp-2 flex-1">{artist.bio}</p>
        <Link href={`/artists/${artist.slug}`} className="mt-4 flex items-center justify-center gap-2 bg-[#292929] text-white py-2.5 rounded-full text-[13px] font-bold hover:bg-[#F2C744] hover:text-black transition">مشاهده پروفایل <ArrowLeft className="w-4 h-4"/></Link>
      </div>
    </article>
  );
}
export function ArtistCardSkeleton(){
  return <div className="bg-white rounded-[24px] overflow-hidden border"><div className="h-52 skeleton"/><div className="p-5 space-y-3"><div className="h-4 skeleton rounded w-2/3"/><div className="h-3 skeleton rounded w-1/2"/><div className="h-3 skeleton rounded"/><div className="h-10 skeleton rounded-full"/></div></div>
}
