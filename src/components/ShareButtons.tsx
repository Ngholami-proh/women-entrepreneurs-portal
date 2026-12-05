"use client";
import { useState } from "react";
import { Share2, Link2, Check, Send } from "lucide-react";
export default function ShareButtons({url,title,qr,name}:{url:string,title:string,qr?:string,name?:string}){
  const [copied,setCopied]=useState(false);
  async function copy(){ try{ await navigator.clipboard.writeText(url);}catch{} setCopied(true); setTimeout(()=>setCopied(false),2000); }
  async function share(){ if(navigator.share){ try{ await navigator.share({title,url}); return;}catch{} } copy(); }
  return (
    <div className="flex flex-wrap gap-3">
      <button onClick={share} className="border-2 border-[#292929] font-bold px-5 py-3 rounded-full flex items-center gap-2 text-sm hover:bg-black hover:text-white transition"><Share2 className="w-4 h-4"/> اشتراک‌گذاری</button>
      <button onClick={copy} className="border border-gray-200 bg-white font-bold px-5 py-3 rounded-full flex items-center gap-2 text-sm hover:border-[#F2C744]">{copied?<Check className="w-4 h-4 text-green-600"/>:<Link2 className="w-4 h-4"/>} {copied?"کپی شد!":"کپی لینک"}</button>
      <a href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noreferrer" className="border border-gray-200 bg-white font-bold px-4 py-3 rounded-full flex items-center gap-2 text-sm hover:border-[#F2C744]"><Send className="w-4 h-4"/> تلگرام</a>
    </div>
  );
}
