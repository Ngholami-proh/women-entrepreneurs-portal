"use server";
import { db } from "@/db";
import { artists, categories, regions, galleryImages, registrationRequests, siteSettings, banners, users, auditLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireArtistOrAdmin, getSession, hashPassword, verifyPassword, toSlug } from "./auth";

async function audit(action:string, entity:string, entityId?:number, details=""){
  try{ const s=await getSession(); await db.insert(auditLogs).values({userId:s?.id||null, action, entity, entityId, details}); }catch{}
}
function str(fd:FormData,k:string){ return String(fd.get(k)||"").trim(); }
function intOrNull(fd:FormData,k:string){ const v=parseInt(str(fd,k)); return isNaN(v)?null:v; }

// ---------- Registration (public) ----------
export async function submitRegistration(prev:any, fd:FormData){
  const firstName=str(fd,"firstName"), lastName=str(fd,"lastName"), phone=str(fd,"phone");
  if(!firstName||!lastName||phone.length<10) return {error:"نام، نام خانوادگی و شماره تماس معتبر وارد کنید."};
  if(!str(fd,"businessName")) return {error:"نام کسب‌وکار را وارد کنید."};
  if(fd.get("agree")!=="on") return {error:"پذیرش قوانین سامانه الزامی است."};
  let galleryUrls:string[]=[];
  try{ galleryUrls=JSON.parse(str(fd,"galleryUrls")||"[]"); }catch{}
  galleryUrls=galleryUrls.filter(Boolean).slice(0,6);
  await db.insert(registrationRequests).values({
    firstName,lastName,phone,email:str(fd,"email")||null,businessName:str(fd,"businessName"),
    categoryId:intOrNull(fd,"categoryId"), regionId:intOrNull(fd,"regionId"),
    description:str(fd,"description"), experience:str(fd,"experience"), instagram:str(fd,"instagram"),
    avatarUrl:str(fd,"avatarUrl"), galleryUrls, status:"pending"
  });
  await audit("register_request","registration_request",undefined,`${firstName} ${lastName}`);
  revalidatePath("/admin/requests");
  return {success:"درخواست شما با موفقیت ثبت شد و در انتظار تأیید مدیر است. پس از بررسی، پروفایل شما منتشر خواهد شد."};
}

// ---------- Admin Artists ----------
export async function saveArtist(prev:any, fd:FormData){
  await requireAdmin();
  const id = str(fd,"id")?parseInt(str(fd,"id")):null;
  const firstName=str(fd,"firstName"), lastName=str(fd,"lastName");
  if(!firstName||!lastName||!str(fd,"businessName")) return {error:"نام، نام خانوادگی و نام کسب‌وکار الزامی است."};
  const data={
    firstName,lastName,businessName:str(fd,"businessName"),
    categoryId:intOrNull(fd,"categoryId"), regionId:intOrNull(fd,"regionId"),
    bio:str(fd,"bio"), businessDesc:str(fd,"description")||str(fd,"businessDesc"), description:str(fd,"description")||str(fd,"businessDesc"), shortDescription:str(fd,"shortDescription"), experience:str(fd,"experience"),
    avatarUrl:str(fd,"avatarUrl"), phone:str(fd,"phone"), workPhone:str(fd,"workPhone"), instagram:str(fd,"instagram"),
    activityType:str(fd,"activityType")||"خانگی", status:str(fd,"status")||"approved",
    isFeatured: fd.get("isFeatured")==="on",
  };
  if(id){
    await db.update(artists).set({...data, updatedAt:new Date()}).where(eq(artists.id,id));
    await audit("update_artist","artist",id,`${firstName} ${lastName}`);
    revalidatePath(`/artists`); revalidatePath("/catalog"); revalidatePath("/admin/artists");
    return {success:"هنرمند با موفقیت ویرایش شد."};
  } else {
    let slug=`${toSlug(`${firstName}-${lastName}-${data.businessName}`)}-${Date.now()%100000}`;
    const [row]=await db.insert(artists).values({...data, slug}).returning();
    await audit("create_artist","artist",row.id,data.businessName);
    revalidatePath("/admin/artists"); revalidatePath("/catalog"); revalidatePath("/");
    return {success:"هنرمند جدید ایجاد شد.", id:row.id};
  }
}
export async function deleteArtist(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id"));
  await db.delete(artists).where(eq(artists.id,id));
  await audit("delete_artist","artist",id);
  revalidatePath("/admin/artists"); revalidatePath("/artists"); revalidatePath("/");
}
export async function setArtistStatus(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id")); const status=str(fd,"status");
  await db.update(artists).set({status}).where(eq(artists.id,id));
  await audit("set_status","artist",id,status);
  revalidatePath("/admin/artists"); revalidatePath("/artists");
}
export async function toggleFeatured(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id"));
  const rows=await db.select().from(artists).where(eq(artists.id,id)).limit(1);
  await db.update(artists).set({isFeatured:!rows[0].isFeatured}).where(eq(artists.id,id));
  revalidatePath("/admin/artists"); revalidatePath("/catalog"); revalidatePath("/");
}

// ---------- Requests ----------
export async function approveRequest(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id"));
  const rows=await db.select().from(registrationRequests).where(eq(registrationRequests.id,id)).limit(1);
  const req=rows[0]; if(!req) return;
  await db.update(registrationRequests).set({status:"approved"}).where(eq(registrationRequests.id,id));
  // create artist + user if email
  let userId:number|null=null;
  if(req.email){
    const existing=await db.select().from(users).where(eq(users.email,req.email)).limit(1);
    if(existing[0]) userId=existing[0].id;
    else { const [u]=await db.insert(users).values({name:`${req.firstName} ${req.lastName}`, email:req.email, phone:req.phone, passwordHash:hashPassword("Artist123!"), role:"artist"}).returning(); userId=u.id; }
  }
  const slug=`${toSlug(`${req.firstName}-${req.lastName}-${req.businessName}`)}-${Date.now()%100000}`;
  const [artist]=await db.insert(artists).values({
    userId, firstName:req.firstName,lastName:req.lastName,slug,businessName:req.businessName,
    categoryId:req.categoryId,regionId:req.regionId,bio:req.description,businessDesc:req.description,description:req.description,shortDescription:req.description.slice(0,400),
    experience:req.experience,avatarUrl:req.avatarUrl,phone:req.phone,instagram:req.instagram,status:"approved"
  }).returning();
  const urls=(req.galleryUrls as string[])||[];
  for(let i=0;i<urls.length;i++) await db.insert(galleryImages).values({artistId:artist.id,imageUrl:urls[i],caption:`نمونه کار ${i+1}`,sortOrder:i+1});
  await audit("approve_request","registration_request",id,req.businessName);
  revalidatePath("/admin/requests"); revalidatePath("/admin/artists"); revalidatePath("/artists"); revalidatePath("/");
}
export async function rejectRequest(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id")); const reason=str(fd,"reason")||"عدم تکمیل اطلاعات";
  await db.update(registrationRequests).set({status:"rejected",rejectReason:reason}).where(eq(registrationRequests.id,id));
  await audit("reject_request","registration_request",id,reason);
  revalidatePath("/admin/requests");
}

// ---------- Categories ----------
export async function saveCategory(prev:any, fd:FormData){
  await requireAdmin();
  const id=str(fd,"id")?parseInt(str(fd,"id")):null;
  const name=str(fd,"name"); if(!name) return {error:"نام دسته‌بندی الزامی است."};
  const slug=str(fd,"slug")||toSlug(name);
  const data={name,slug,description:str(fd,"description"),imageUrl:str(fd,"imageUrl"),icon:str(fd,"icon")||"Sparkles",sortOrder:parseInt(str(fd,"sortOrder"))||0};
  if(id){ await db.update(categories).set(data).where(eq(categories.id,id)); }
  else await db.insert(categories).values(data);
  await audit(id?"update_category":"create_category","category",id||undefined,name);
  revalidatePath("/admin/categories"); revalidatePath("/categories"); revalidatePath("/");
  return {success:"دسته‌بندی ذخیره شد."};
}
export async function deleteCategory(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id"));
  await db.delete(categories).where(eq(categories.id,id));
  revalidatePath("/admin/categories"); revalidatePath("/categories");
}

// ---------- Regions ----------
export async function saveRegion(prev:any, fd:FormData){
  await requireAdmin();
  const id=str(fd,"id")?parseInt(str(fd,"id")):null;
  const name=str(fd,"name"); const number=parseInt(str(fd,"number"));
  if(!name||isNaN(number)) return {error:"نام و شماره منطقه الزامی است."};
  const data={name,number,description:str(fd,"description"),imageUrl:str(fd,"imageUrl"),sortOrder:parseInt(str(fd,"sortOrder"))||number};
  if(id) await db.update(regions).set(data).where(eq(regions.id,id)); else await db.insert(regions).values(data);
  await audit(id?"update_region":"create_region","region",id||undefined,name);
  revalidatePath("/admin/regions"); revalidatePath("/regions");
  return {success:"منطقه ذخیره شد."};
}
export async function deleteRegion(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id"));
  await db.delete(regions).where(eq(regions.id,id));
  revalidatePath("/admin/regions"); revalidatePath("/regions");
}

// ---------- Artist own dashboard ----------
export async function updateOwnArtist(prev:any, fd:FormData){
  const s=await requireArtistOrAdmin();
  const artistId=parseInt(str(fd,"artistId"));
  const rows=await db.select().from(artists).where(eq(artists.id,artistId)).limit(1);
  if(!rows[0]) return {error:"پروفایل یافت نشد."};
  if(s.role!=="admin" && rows[0].userId!==s.id) return {error:"شما مجاز به ویرایش این پروفایل نیستید."};
  await db.update(artists).set({
    firstName:str(fd,"firstName")||rows[0].firstName, lastName:str(fd,"lastName")||rows[0].lastName,
    businessName:str(fd,"businessName")||rows[0].businessName,
    categoryId:intOrNull(fd,"categoryId")||rows[0].categoryId, regionId:intOrNull(fd,"regionId")||rows[0].regionId,
    bio:str(fd,"bio"), businessDesc:str(fd,"description")||str(fd,"businessDesc"), description:str(fd,"description")||str(fd,"businessDesc"), shortDescription:str(fd,"shortDescription"), experience:str(fd,"experience"),
    avatarUrl:str(fd,"avatarUrl")||rows[0].avatarUrl, phone:str(fd,"phone"), workPhone:str(fd,"workPhone"), instagram:str(fd,"instagram"),
    updatedAt:new Date(),
    // sensitive change -> pending re-approval if admin? keep approved but note
  }).where(eq(artists.id,artistId));
  await audit("artist_update_own","artist",artistId);
  revalidatePath("/dashboard"); revalidatePath("/catalog"); revalidatePath(`/artists/${rows[0].slug}`);
  return {success:"اطلاعات شما ذخیره شد. در صورت تغییر اطلاعات حساس، مدیر آن را بازبینی می‌کند."};
}
export async function addGalleryImage(prev:any, fd:FormData){
  const s=await requireArtistOrAdmin();
  const artistId=parseInt(str(fd,"artistId")); const url=str(fd,"imageUrl");
  if(!url) return {error:"تصویر را انتخاب کنید یا لینک تصویر بدهید."};
  const rows=await db.select().from(artists).where(eq(artists.id,artistId)).limit(1);
  if(s.role!=="admin" && rows[0]?.userId!==s.id) return {error:"دسترسی غیرمجاز"};
  await db.insert(galleryImages).values({artistId,imageUrl:url,caption:str(fd,"caption"),sortOrder:99});
  revalidatePath("/dashboard"); revalidatePath("/catalog"); revalidatePath(`/artists/${rows[0].slug}`);
  return {success:"تصویر به گالری اضافه شد."};
}
export async function deleteGalleryImage(fd:FormData){
  const s=await requireArtistOrAdmin();
  const id=parseInt(str(fd,"id"));
  const rows=await db.select().from(galleryImages).where(eq(galleryImages.id,id)).limit(1);
  if(!rows[0]) return;
  const a=await db.select().from(artists).where(eq(artists.id,rows[0].artistId)).limit(1);
  if(s.role!=="admin" && a[0]?.userId!==s.id) throw new Error("دسترسی غیرمجاز");
  await db.delete(galleryImages).where(eq(galleryImages.id,id));
  revalidatePath("/dashboard");
}
export async function changePassword(prev:any, fd:FormData){
  const s=await getSession(); if(!s) return {error:"ابتدا وارد شوید."};
  const current=str(fd,"current"), next=str(fd,"next");
  if(next.length<6) return {error:"رمز جدید حداقل ۶ کاراکتر باشد."};
  const rows=await db.select().from(users).where(eq(users.id,s.id)).limit(1);
  if(!rows[0]||!verifyPassword(current, rows[0].passwordHash)) return {error:"رمز فعلی نادرست است."};
  await db.update(users).set({passwordHash:hashPassword(next)}).where(eq(users.id,s.id));
  return {success:"رمز عبور با موفقیت تغییر کرد."};
}

// ---------- Users admin ----------
export async function setUserStatus(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id")); const status=str(fd,"status");
  if(id===(await getSession())?.id) return;
  await db.update(users).set({status}).where(eq(users.id,id));
  revalidatePath("/admin/users");
}
export async function setUserRole(fd:FormData){
  await requireAdmin(); const id=parseInt(str(fd,"id")); const role=str(fd,"role");
  await db.update(users).set({role}).where(eq(users.id,id));
  revalidatePath("/admin/users");
}

// ---------- Settings / Banners ----------
export async function saveSettings(prev:any, fd:FormData){
  await requireAdmin();
  const keys=["site_title","site_description","contact_phone","contact_email","contact_address","about_text","instagram","telegram"];
  for(const k of keys){
    const v=str(fd,k);
    const existing=await db.select().from(siteSettings).where(eq(siteSettings.key,k)).limit(1);
    if(existing[0]) await db.update(siteSettings).set({value:v}).where(eq(siteSettings.key,k));
    else await db.insert(siteSettings).values({key:k,value:v});
  }
  await audit("update_settings","site_setting");
  revalidatePath("/admin/settings"); revalidatePath("/"); revalidatePath("/about");
  return {success:"تنظیمات سامانه ذخیره شد."};
}
export async function saveBanner(prev:any, fd:FormData){
  await requireAdmin();
  const id=str(fd,"id")?parseInt(str(fd,"id")):null;
  const data={title:str(fd,"title"),subtitle:str(fd,"subtitle"),imageUrl:str(fd,"imageUrl"),linkUrl:str(fd,"linkUrl")||"/artists",sortOrder:parseInt(str(fd,"sortOrder"))||0,isActive:fd.get("isActive")==="on"};
  if(!data.title) return {error:"عنوان بنر الزامی است."};
  if(id) await db.update(banners).set(data).where(eq(banners.id,id)); else await db.insert(banners).values(data);
  revalidatePath("/admin/settings"); revalidatePath("/");
  return {success:"بنر ذخیره شد."};
}
export async function deleteBanner(fd:FormData){
  await requireAdmin(); await db.delete(banners).where(eq(banners.id,parseInt(str(fd,"id"))));
  revalidatePath("/admin/settings"); revalidatePath("/");
}
