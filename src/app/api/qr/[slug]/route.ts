import { db } from "@/db";
import { artists } from "@/db/schema";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
export const dynamic="force-dynamic";
function getOrigin(req:Request){const u=new URL(req.url);const host=req.headers.get("x-forwarded-host")||req.headers.get("host")||u.host;const proto=req.headers.get("x-forwarded-proto")||u.protocol.replace(":","");return `${proto}://${host}`;}
export async function GET(req:Request,{params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  if(slug==="catalog"){
    const u=new URL(req.url);const origin=getOrigin(req);const catalog=u.searchParams.get("catalog")||"";const target=`${origin}/catalog${catalog?`?catalog=${encodeURIComponent(catalog)}`:""}`;
    const buffer=await QRCode.toBuffer(target,{width:240,margin:1,color:{dark:"#292929",light:"#ffffff"}});
    return new Response(new Uint8Array(buffer),{headers:{"Content-Type":"image/png","Cache-Control":"public,max-age=3600"}});
  }
  const [artist]=await db.select({slug:artists.slug,status:artists.status}).from(artists).where(eq(artists.slug,slug)).limit(1);
  if(!artist||artist.status!=="approved")return Response.json({error:"هنرمند یافت نشد"},{status:404});
  const origin=getOrigin(req); const buffer=await QRCode.toBuffer(`${origin}/artists/${artist.slug}`,{width:240,margin:1,errorCorrectionLevel:"M",color:{dark:"#292929",light:"#ffffff"}});
  return new Response(new Uint8Array(buffer),{headers:{"Content-Type":"image/png","Cache-Control":"public,max-age=3600"}});
}
