"use client";
import { useState } from "react";
import { X, ChevronRight, ChevronLeft } from "lucide-react";
export default function GalleryLightbox({images}:{images:{src:string,caption?:string}[]}){
  const [idx,setIdx]=useState<number|null>(null);
  if(!images.length) return <p className="text-[#777] text-sm">هنوز تصویری در گالری ثبت نشده است.</p>;
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {images.map((im,i)=>(
          <button key={i} onClick={()=>setIdx(i)} className="relative rounded-2xl overflow-hidden h-44 group text-right">
            <img src={im.src} alt={im.caption||`نمونه کار ${i+1}`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/>
            <span className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent text-white text-[11px] px-3 py-2 pt-6">{im.caption}</span>
          </button>
        ))}
      </div>
      {idx!==null && (
        <div className="fixed inset-0 z-[100] bg-black/92 backdrop-blur flex items-center justify-center p-4" onClick={()=>setIdx(null)}>
          <button className="absolute top-4 left-4 text-white bg-white/15 w-11 h-11 rounded-full grid place-items-center"><X/></button>
          <button onClick={e=>{e.stopPropagation(); setIdx((idx-1+images.length)%images.length)}} className="absolute right-3 text-white bg-white/15 w-11 h-11 rounded-full grid place-items-center z-10"><ChevronRight/></button>
          <div className="max-w-4xl w-full" onClick={e=>e.stopPropagation()}>
            <img src={images[idx].src} alt={images[idx].caption} className="w-full max-h-[78vh] object-contain rounded-3xl"/>
            <div className="text-center text-white mt-4"><div className="font-bold">{images[idx].caption}</div><div className="text-white/60 text-sm mt-1">{(idx+1).toLocaleString("fa-IR")} از {images.length.toLocaleString("fa-IR")}</div></div>
          </div>
          <button onClick={e=>{e.stopPropagation(); setIdx((idx+1)%images.length)}} className="absolute left-3 text-white bg-white/15 w-11 h-11 rounded-full grid place-items-center z-10"><ChevronLeft/></button>
        </div>
      )}
    </>
  );
}
