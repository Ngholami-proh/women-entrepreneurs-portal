import { db } from "@/db";
import { categories, regions } from "@/db/schema";
import { asc } from "drizzle-orm";
import RegisterForm from "@/components/RegisterForm";
import { ensureSeeded } from "@/lib/seed";
export const dynamic="force-dynamic";
export const metadata={title:"ثبت کسب‌وکار | بانوان کارآفرین شهر",description:"فرم ثبت‌نام چندمرحله‌ای زنان کارآفرین و هنرمندان شهر برای انتشار پروفایل و QR اختصاصی."};
export default async function RegisterPage(){
  await ensureSeeded();
  const cats=await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const regs=await db.select().from(regions).orderBy(asc(regions.number));
  return <RegisterForm categories={cats} regions={regs}/>;
}
