"use client";
export default function ErrorPage({error,reset}:{error:Error;reset:()=>void}){
  return (
    <main className="max-w-xl mx-auto px-4 py-20 text-center">
      <h1 className="text-[28px] font-black">خطایی رخ داد</h1>
      <p className="text-[#777] leading-8 mt-3">متأسفانه در پردازش درخواست مشکلی پیش آمد. لطفاً دوباره تلاش کنید.</p>
      <p className="text-xs text-red-500 mt-2" dir="ltr">{error.message}</p>
      <button onClick={reset} className="mt-6 bg-[#F2C744] font-black px-7 py-3 rounded-full text-sm">تلاش دوباره</button>
    </main>
  );
}
