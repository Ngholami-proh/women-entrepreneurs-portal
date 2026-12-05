import { ensureSeeded } from "@/lib/seed";
export async function GET(){ await ensureSeeded(); return Response.json({ok:true, message:"Seed انجام شد (در صورت خالی بودن دیتابیس)"}); }
