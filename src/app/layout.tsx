import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSession } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "بانوان کارآفرین شهر | پورتال معرفی کسب‌وکارهای زنان",
  description: "جستجو و معرفی هنرمندان و کسب‌وکارهای زنان کارآفرین شهر؛ بافتنی، عروسک‌سازی، صنایع دستی و محصولات خانگی در مناطق شهرداری.",
  keywords: ["زنان کارآفرین","صنایع دستی","کسب و کار خانگی","هنرمندان زن","بانوان کارآفرین شهر"],
  openGraph: { title: "بانوان کارآفرین شهر", description: "توانمندی زنان، سرمایه‌ای برای آینده شهر", type: "website", locale: "fa_IR" },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  let user: any = null;
  try { await ensureSeeded(); user = await getSession(); } catch(e){ console.error(e); }
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-[#F8F8F6] text-[#292929] antialiased min-h-screen flex flex-col">
        <Header user={user} />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
