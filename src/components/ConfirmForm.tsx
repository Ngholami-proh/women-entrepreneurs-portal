"use client";
import type { ReactNode } from "react";
export default function ConfirmForm({action,message,className,children}:{action:(fd:FormData)=>void|Promise<void>;message:string;className?:string;children:ReactNode}){
  return <form action={action} className={className} onSubmit={e=>{ if(!confirm(message)) e.preventDefault(); }}>{children}</form>;
}
export function LogoutButton(){
  return <button onClick={async()=>{ await fetch("/api/auth/logout",{method:"POST"}); location.href="/"; }} className="w-full flex items-center gap-2 text-sm text-red-300 hover:text-red-200 py-2">خروج از حساب</button>;
}
