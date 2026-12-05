"use client";
import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
export default function CatalogImage({src,alt,className="",eager=false}:{src:string;alt:string;className?:string;eager?:boolean}) {
  const ref=useRef<HTMLDivElement>(null); const [visible,setVisible]=useState(eager); const [loaded,setLoaded]=useState(false); const [failed,setFailed]=useState(false);
  useEffect(()=>{ if(visible)return; const node=ref.current; if(!node)return; const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setVisible(true);observer.disconnect();}},{rootMargin:"200px"}); observer.observe(node); return()=>observer.disconnect(); },[visible]);
  return <div ref={ref} className={`catalog-image ${className} ${loaded?"is-loaded":""}`}>
    {!loaded&&!failed&&<span className="catalog-image-loader" aria-hidden="true"/>}
    {visible&&src&&!failed&&<img src={src} alt={alt} loading={eager?"eager":"lazy"} decoding="async" onLoad={()=>setLoaded(true)} onError={()=>setFailed(true)} draggable={false}/>}
    {failed&&<div className="catalog-image-error"><ImageOff size={22}/><span>تصویر در دسترس نیست</span></div>}
  </div>;
}
