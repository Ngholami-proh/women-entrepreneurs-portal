"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import { BookOpen, ChevronLeft, ChevronRight, Search, List, Grid2X2, ZoomIn, ZoomOut, Maximize, Minimize, Share2, X, Check, RotateCcw, MousePointer2, MoveHorizontal } from "lucide-react";
import CatalogPage from "./CatalogPage";
import type { CatalogDocument } from "@/lib/catalog-types";
import { fa, normalizePersian } from "@/lib/catalog-types";

type Props={document:CatalogDocument;initialPage?:number;preview?:boolean;};
export default function CatalogViewer({document,initialPage=1,preview=false}:Props){
  const {catalog,pages}=document; const total=pages.length;
  const initialIndex=Math.max(0,pages.findIndex(p=>p.pageNumber===initialPage));
  const [current,setCurrent]=useState(initialIndex); const currentRef=useRef(initialIndex);
  const [portrait,setPortrait]=useState(false); const [width,setWidth]=useState(1000); const [zoom,setZoom]=useState(1); const [ready,setReady]=useState(false);
  const [panel,setPanel]=useState<"list"|"thumbnails"|null>(null); const [query,setQuery]=useState(""); const [toast,setToast]=useState(""); const [fullscreen,setFullscreen]=useState(false); const [fallbackFull,setFallbackFull]=useState(false);
  const stageRef=useRef<HTMLDivElement>(null); const viewerRef=useRef<HTMLDivElement>(null); const bookRef=useRef<any>(null); const requested=useRef<number|null>(null); const orientationRef=useRef(false);
  const physicalPages=useMemo(()=>[...pages].reverse(),[pages]);
  const pageElements=useMemo(()=>physicalPages.map(p=><CatalogPage key={p.id} page={p} catalog={catalog} total={total} artistCount={document.artists.length} categoryCount={new Set(document.artists.map(a=>a.categoryName)).size} regionCount={new Set(document.artists.map(a=>a.regionName)).size} preview={preview}/>),[physicalPages,catalog,total,preview,document.artists]);
  const baseWidth=portrait?Math.min(420,Math.max(260,width-24)):Math.min(420,Math.max(280,(width-64)/2));
  const pageWidth=baseWidth*zoom; const pageHeight=pageWidth*590/420;
  const bookWidth=pageWidth*(portrait?1:2);
  const startPhysical=total-1-initialIndex;
  const results=useMemo(()=>{const q=normalizePersian(query);return q?pages.filter(p=>p.artist&&(normalizePersian(`${p.artist.firstName} ${p.artist.lastName} ${p.artist.businessName} ${p.artist.categoryName}`).includes(q))):pages;},[query,pages]);

  const notify=useCallback((message:string)=>{setToast(message);setTimeout(()=>setToast(""),2600);},[]);
  const writeUrl=useCallback((index:number)=>{const url=new URL(window.location.href);url.searchParams.set("page",String(pages[index]?.pageNumber||1));if(catalog.slug!=="women-city-1405")url.searchParams.set("catalog",catalog.slug);window.history.replaceState(null,"",url.toString());},[pages,catalog.slug]);
  const updateCurrent=useCallback((index:number)=>{const safe=Math.max(0,Math.min(total-1,index));currentRef.current=safe;setCurrent(safe);writeUrl(safe);},[total,writeUrl]);
  const onFlip=useCallback((e:any)=>{const physical=Number(e.data);const logical=total-1-physical-(orientationRef.current?0:1);const desired=requested.current; if(desired!==null){requested.current=null;updateCurrent(desired);}else updateCurrent(logical);},[total,updateCurrent]);

  useEffect(()=>{
    const resize=()=>{const mobile=window.innerWidth<768;setPortrait(mobile);orientationRef.current=mobile;if(stageRef.current)setWidth(stageRef.current.clientWidth);};
    resize(); const observer=new ResizeObserver(resize); if(stageRef.current)observer.observe(stageRef.current); window.addEventListener("resize",resize);return()=>{observer.disconnect();window.removeEventListener("resize",resize);};
  },[]);
  useEffect(()=>{setReady(false);const timer=setInterval(()=>{const flip=bookRef.current?.pageFlip?.();if(flip?.getPageCount?.()){clearInterval(timer);setReady(true);const ui=flip.getUI?.();if(ui)ui.swipeTimeout=800;const p=total-1-currentRef.current;requested.current=currentRef.current;flip.turnToPage?.(p);}},80);const timeout=setTimeout(()=>{clearInterval(timer);setReady(true);},1800);return()=>{clearInterval(timer);clearTimeout(timeout);};},[portrait,zoom,total]);
  useEffect(()=>{const handler=()=>setFullscreen(!!window.document.fullscreenElement);window.document.addEventListener("fullscreenchange",handler);return()=>window.document.removeEventListener("fullscreenchange",handler);},[]);

  const goTo=useCallback((index:number)=>{const safe=Math.max(0,Math.min(total-1,index));requested.current=safe;updateCurrent(safe);const flip=bookRef.current?.pageFlip?.();if(flip){flip.turnToPage(total-1-safe);}setPanel(null);},[total,updateCurrent]);
  const next=useCallback(()=>{if(currentRef.current>=total-1)return;const target=currentRef.current+1;if(!portrait&&Math.floor((total-1-currentRef.current)/2)===Math.floor((total-1-target)/2)){goTo(target);return;}const flip=bookRef.current?.pageFlip?.();if(flip){requested.current=null;flip.flipPrev("bottom");}else updateCurrent(target);},[total,portrait,goTo,updateCurrent]);
  const prev=useCallback(()=>{if(currentRef.current<=0)return;const target=currentRef.current-1;if(!portrait&&Math.floor((total-1-currentRef.current)/2)===Math.floor((total-1-target)/2)){goTo(target);return;}const flip=bookRef.current?.pageFlip?.();if(flip){requested.current=null;flip.flipNext("bottom");}else updateCurrent(target);},[total,portrait,goTo,updateCurrent]);
  useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches("input,textarea,select"))return;if(e.key==="ArrowLeft"){e.preventDefault();next();}if(e.key==="ArrowRight"){e.preventDefault();prev();}if(e.key==="Escape"){setPanel(null);setFallbackFull(false);}};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[next,prev]);
  async function toggleFullscreen(){if(window.document.fullscreenElement){await window.document.exitFullscreen();return;}if(fallbackFull){setFallbackFull(false);return;}try{await viewerRef.current?.requestFullscreen();}catch{setFallbackFull(true);}}
  async function share(){const url=new URL(window.location.href);url.searchParams.set("page",String(pages[current].pageNumber));if(catalog.slug!=="women-city-1405")url.searchParams.set("catalog",catalog.slug);try{if(navigator.share){await navigator.share({title:catalog.title,url:url.toString()});return;}await navigator.clipboard.writeText(url.toString());notify("لینک این صفحه کپی شد");}catch{try{await navigator.clipboard.writeText(url.toString());notify("لینک کپی شد");}catch{notify("لینک صفحه در نوار آدرس آماده اشتراک‌گذاری است");}}}
  const pageLabel=pages[current]?.pageNumber||1;
  const selected=pages[current];

  return <div ref={viewerRef} className={`catalog-viewer ${fallbackFull?"catalog-fallback-full":""}`} dir="rtl">
    <div className="catalog-toolbar">
      <div className="catalog-toolbar-brand"><span><BookOpen size={21}/></span><div><b>کاتالوگ دیجیتال</b><small>{portrait?"نمایش تک‌صفحه":"نمایش دو صفحه • راست‌به‌چپ"}</small></div></div>
      <div className="catalog-toolbar-search"><Search size={17}/><input value={query} onChange={e=>{setQuery(e.target.value);if(e.target.value)setPanel("list");}} placeholder="جستجوی هنرمند یا کسب‌وکار..." aria-label="جستجوی هنرمند در کاتالوگ"/><button onClick={()=>{setPanel(panel==="list"?null:"list");}} title="فهرست صفحات"><List size={18}/></button></div>
      <div className="catalog-toolbar-actions"><button onClick={()=>setPanel(panel==="thumbnails"?null:"thumbnails")} title="نمایش Thumbnail صفحات" className={panel==="thumbnails"?"active":""}><Grid2X2 size={19}/></button><button onClick={share} title="اشتراک‌گذاری لینک کاتالوگ"><Share2 size={19}/></button><button onClick={toggleFullscreen} title={fullscreen||fallbackFull?"خروج از تمام‌صفحه":"تمام‌صفحه"}>{fullscreen||fallbackFull?<Minimize size={19}/>:<Maximize size={19}/>}</button></div>
    </div>

    <div className="catalog-stage" ref={stageRef}>
      <div className="catalog-stage-grain"/>
      <div className="catalog-stage-label"><span/>نسخه دیجیتال کاتالوگ چاپی<span/></div>
      {!ready&&<div className="catalog-loading"><div className="catalog-loading-book"><BookOpen size={35}/></div><span>در حال آماده‌سازی صفحات کاتالوگ...</span></div>}
      <div className={`book-frame ${ready?"book-ready":""}`} style={{width:bookWidth,height:pageHeight}} dir="ltr">
        <HTMLFlipBook key={`${portrait}-${zoom}`} ref={bookRef} width={420} height={590} size="stretch" minWidth={280} maxWidth={420*zoom} minHeight={393} maxHeight={590*zoom} drawShadow flippingTime={850} usePortrait={portrait} startZIndex={10} autoSize={false} maxShadowOpacity={0.55} showCover={false} mobileScrollSupport={false} clickEventForward={true} useMouseEvents swipeDistance={25} showPageCorners disableFlipByClick={false} startPage={startPhysical} onFlip={onFlip} onInit={()=>setReady(true)} className="catalog-flipbook" style={{width:bookWidth,height:pageHeight}} renderOnlyPageLengthChange={true}>
          {pageElements}
        </HTMLFlipBook>
      </div>
      <div className="catalog-hint"><MousePointer2 size={14}/><span>برای ورق زدن، گوشه صفحه را بکشید یا روی آن کلیک کنید</span><MoveHorizontal size={17}/></div>
      {panel&&<aside className="catalog-drawer"><div className="drawer-heading"><b>{panel==="thumbnails"?"تصاویر صفحات":"فهرست هنرمندان"}</b><button onClick={()=>setPanel(null)} title="بستن"><X size={19}/></button></div><div className="drawer-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="نام هنرمند یا کسب‌وکار..."/></div><div className="drawer-results">{results.length?results.map(p=><button key={p.id} className={`drawer-item ${current===pages.indexOf(p)?"selected":""}`} onClick={()=>goTo(pages.indexOf(p))}>{panel==="thumbnails"&&<img src={p.artist?.avatarUrl||catalog.coverImage} alt="" loading="lazy"/>}<div><b>{p.artist?`${p.artist.firstName} ${p.artist.lastName}`:p.kind==="cover"?"جلد کاتالوگ":p.kind==="blank"?"یادداشت هنری":"پشت جلد"}</b><small>{p.artist?.businessName||catalog.title}</small></div><span>{fa(p.pageNumber)}</span></button>):<p className="drawer-empty">هنرمندی با این نام پیدا نشد.</p>}</div></aside>}
    </div>

    <div className="catalog-bottom-toolbar"><div className="catalog-page-controls"><button onClick={prev} disabled={current<=0} title="صفحه قبلی"><ChevronRight size={21}/><span>قبلی</span></button><div className="catalog-page-status"><select value={pageLabel} onChange={e=>goTo(pages.findIndex(p=>p.pageNumber===Number(e.target.value)))} aria-label="انتخاب شماره صفحه">{pages.map(p=><option key={p.id} value={p.pageNumber}>{fa(p.pageNumber)}{p.artist?` — ${p.artist.firstName} ${p.artist.lastName}`:p.kind==="cover"?" — جلد":p.kind==="blank"?" — یادداشت هنری":" — پشت جلد"}</option>)}</select><span>از {fa(total)} صفحه</span></div><button onClick={next} disabled={current>=total-1} title="صفحه بعدی"><span>بعدی</span><ChevronLeft size={21}/></button></div><div className="catalog-zoom"><button onClick={()=>setZoom(z=>Math.max(.75,+(z-.25).toFixed(2)))} disabled={zoom<=.75} title="کوچک‌نمایی"><ZoomOut size={18}/></button><button onClick={()=>setZoom(1)} title="بازنشانی بزرگ‌نمایی"><span>{Math.round(zoom*100)}٪</span></button><button onClick={()=>setZoom(z=>Math.min(1.5,+(z+.25).toFixed(2)))} disabled={zoom>=1.5} title="بزرگ‌نمایی"><ZoomIn size={18}/></button><button onClick={()=>goTo(0)} title="بازگشت به جلد"><RotateCcw size={17}/></button></div></div>
    <div className="catalog-reader-note"><span><span className="live-dot"/> اطلاعات صفحات مستقیماً از پروفایل هنرمندان خوانده می‌شود</span><span>{selected?.artist?`${selected.artist.firstName} ${selected.artist.lastName} • ${selected.artist.businessName}`:"برای شروع، صفحه را ورق بزنید"}</span></div>
    {toast&&<div className="catalog-toast"><Check size={17}/>{toast}</div>}
  </div>;
}
