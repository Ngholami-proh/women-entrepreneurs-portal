import { db } from "@/db";
import { users, categories, regions, artists, galleryImages, registrationRequests, siteSettings, banners, profileViews } from "@/db/schema";
import { hashPassword, toSlug } from "./auth";
import { eq, count } from "drizzle-orm";
import { ensureCatalogSeeded } from "./catalog-seed";

const px = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;
const pools: Record<string, number[]> = {
  knitting: [7585576,7585278,7585555,7585265,3945636,7585792,6532059,7585267],
  doll: [18864019,38238529,7356568,25391626,35269755,20665608],
  paint: [8764627,8764472,40751964,8764483,9478267,10331365],
  dot: [8764627,29286721,8764472,29286722,10331365,15440835],
  jewelry: [6262831,8100372,7585694,2897128,37358133,7167035],
  sewing: [39081592,7116999,2973400,39053513,9850820,3563554,6461492],
  handicraft: [29286722,29286721,9736908,34004100,31493649,29287701,15440835],
  art: [7234437,7233969,7234547,7500299,7234518,7234620],
  food: [6150654,4149025,35156661,6254884,35156656,6150645],
  other: [9736908,7234437,7585576,7116999,29286722,6150654],
};
const catDefs = [
  { name: "بافتنی و قلاب‌بافی", slug: "knitting", description: "شال، کلاه، عروسک و اکسسوری‌های بافتنی با نخ‌های طبیعی و رنگ‌های گرم؛ هر قطعه با دست و با عشق بافته می‌شود.", icon: "Scissors" },
  { name: "عروسک‌سازی", slug: "doll", description: "عروسک‌های دست‌ساز روسی، پارچه‌ای و بافتنی برای کودکان و دکوراسیون منزل با جزئیات ظریف.", icon: "Heart" },
  { name: "نقاشی روی پارچه", slug: "paint", description: "نقاشی دستی روی کیف، روسری، مانتو و پارچه‌های تزئینی با طرح‌های ایرانی و مدرن.", icon: "Palette" },
  { name: "نقطه‌کوبی و هنرهای تزئینی", slug: "dot", description: "نقطه‌کوبی روی سفال، شیشه و چوب؛ هنر آرامش‌بخش با نقوش اسلیمی و رنگ‌های زنده.", icon: "Sparkles" },
  { name: "زیورآلات دست‌ساز", slug: "jewelry", description: "گردنبند، گوشواره و دستبندهای دست‌ساز با مهره، سنگ و فلز؛ خاص و متفاوت برای هر سلیقه.", icon: "Gem" },
  { name: "خیاطی و طراحی لباس", slug: "sewing", description: "دوخت لباس کودک و بزرگسال، مانتو، کیف پارچه‌ای و ست‌های خانگی با پارچه‌های مرغوب.", icon: "Shirt" },
  { name: "صنایع دستی", slug: "handicraft", description: "سفال، سرامیک و دست‌سازه‌های سنتی و مدرن برای دکور منزل و هدیه.", icon: "Hand" },
  { name: "محصولات هنری", slug: "art", description: "شمع‌های دست‌ساز، صابون‌های گیاهی و محصولات هنری خوشبو برای خانه و هدیه.", icon: "Flame" },
  { name: "محصولات غذایی خانگی", slug: "food", description: "شیرینی، کوکی، ترشی و محصولات خانگی تازه با مواد اولیه سالم و دستورهای خانوادگی.", icon: "Cookie" },
  { name: "سایر مشاغل خانگی", slug: "other", description: "کسب‌وکارهای خانگی خلاقانه در حوزه‌های متنوع؛ از دکور تا محصولات کاربردی روزانه.", icon: "Home" },
];

type A = [string,string,string,string,string,string]; // first,last,business,catSlug,regionNum,activity
const artistDefs: A[] = [
  ["مهناز","قاسمی","بافت‌های مهناز","knitting","10","خانگی"],
  ["زینب","قربانی‌راد","رنگین‌کمان پارچه","paint","5","کارگاهی"],
  ["مریم","کلانه آقامحمدی","نقطه‌های طلایی مریم","dot","4","خانگی"],
  ["فاطمه","سعیدی‌راد","عروسک‌های روسی فاطمه","doll","14","خانگی"],
  ["سارا","محمدی","ساراباف","knitting","2","خانگی"],
  ["زهرا","احمدی","گل‌سرخ زهرا","sewing","7","کارگاهی"],
  ["مریم","رضایی","زیور طلایی","jewelry","3","آنلاین"],
  ["فاطمه","حسینی","خانه شیرینی فاطمه","food","11","خانگی"],
  ["عالیه","کریمی","سفالینه عالیه","handicraft","6","کارگاهی"],
  ["الهه","مرادی","شمع الهه","art","8","خانگی"],
  ["نرگس","صالحی","نرگس‌باف","knitting","1","خانگی"],
  ["راضیه","کاظمی","راضیه دوز","sewing","12","فروشگاهی"],
  ["سمیرا","عزیزی","سمیرا گالری","paint","9","کارگاهی"],
  ["هدیه","نوری","هدیه دست‌ساز","doll","13","آنلاین"],
  ["پریسا","جلالی","پریسا جواهر","jewelry","2","کارگاهی"],
  ["شیما","رحیمی","شیما پز","food","5","خانگی"],
  ["لیلا","موسوی","لیلاباف","knitting","10","خانگی"],
  ["آمنه","حیدری","آمنه آرت","dot","7","خانگی"],
  ["محدثه","صادقی","محدثه سرامیک","handicraft","4","کارگاهی"],
  ["فرشته","باقری","فرشته شمع","art","14","خانگی"],
  ["سمیه","ابراهیمی","سمیه دوزنده","sewing","6","خانگی"],
  ["نگار","فرهادی","نگار رنگی","paint","3","آنلاین"],
  ["طاهره","قنبری","طاهره خانگی","other","11","خانگی"],
  ["ریحانه","سعادت","ریحانه گالری","jewelry","8","فروشگاهی"],
  ["خدیجه","منتظری","خدیجه پخت","food","12","خانگی"],
  ["عصمت","ولایی","عصمت‌باف","knitting","9","خانگی"],
  ["بتول","نجفی","بتول عروسک","doll","1","خانگی"],
  ["مرضیه","شریفی","مرضیه سفال","handicraft","13","کارگاهی"],
  ["اکرم","محمودی","اکرم آرت","other","5","آنلاین"],
  ["سکینه","رستمی","سکینه دوز","sewing","10","خانگی"],
];
const bios = [
  "سال‌هاست با علاقه و صبر، هنر دست را به محصولی کاربردی و زیبا تبدیل می‌کند. هر اثر با توجه به سلیقه مشتری و با بهترین متریال ساخته می‌شود.",
  "از کودکی به کارهای دستی علاقه داشته و امروز این علاقه را به کسب‌وکاری خانگی تبدیل کرده است. کیفیت، صداقت و رضایت مشتری اصل کار اوست.",
  "با بیش از ده سال تجربه در این حرفه، آموزش‌دیده و دارای نمونه‌کارهای متنوع است. سفارش‌های شخصی و گروهی پذیرفته می‌شود.",
  "هنر او ترکیبی از سنت و مدرنیته است؛ محصولاتی که هم کاربردی‌اند و هم زیبایی خانه را چند برابر می‌کنند.",
];
const regionNames = ["منطقه یک","منطقه دو","منطقه سه","منطقه چهار","منطقه پنج","منطقه شش","منطقه هفت","منطقه هشت","منطقه نه","منطقه ده","منطقه یازده","منطقه دوازده","منطقه سیزده","منطقه چهارده"];

let seedingPromise: Promise<void> | null = null;
export async function ensureSeeded() {
  if (seedingPromise) return seedingPromise;
  seedingPromise = doSeed().finally(()=>{ seedingPromise = null; });
  return seedingPromise;
}
async function doSeed() {
  try {
  const existing = await db.select({ c: count() }).from(categories);
  if (existing[0].c > 0) { await ensureCatalogSeeded(); return; }
  const existingUsers = await db.select({ c: count() }).from(users);
  if (existingUsers[0].c > 0) return;
  // users
  const adminHash = hashPassword("Admin123!Demo");
  const [admin] = await db.insert(users).values({ name: "مدیر سامانه", email: "admin@example.com", phone: "09120000000", passwordHash: adminHash, role: "admin", status: "active" }).returning();
  const [demoArtistUser] = await db.insert(users).values({ name: "مهناز قاسمی", email: "artist@example.com", phone: "09121111111", passwordHash: hashPassword("Artist123!"), role: "artist", status: "active" }).returning();
  // categories
  const catRows: any[] = [];
  for (let i=0;i<catDefs.length;i++){
    const d = catDefs[i];
    const [row] = await db.insert(categories).values({ ...d, imageUrl: px(pools[d.slug][0]), sortOrder: i+1 }).returning();
    catRows.push(row);
  }
  const catBySlug = Object.fromEntries(catRows.map((c:any)=>[c.slug,c]));
  // regions
  const regionImgs = [29286722,7585576,39081592,8764472,6262831,7234437,18864019,6150654,9736908,7116999,8100372,8764627,34004100,3945636];
  const regionRows:any[]=[];
  for(let n=1;n<=14;n++){
    const [row]=await db.insert(regions).values({ name: regionNames[n-1], number:n, description:`بانوان کارآفرین و هنرمندان فعال در ${regionNames[n-1]}؛ محصولات دست‌ساز محلی و کسب‌وکارهای خانگی این منطقه را اینجا بیابید.`, imageUrl: px(regionImgs[n-1]), sortOrder:n }).returning();
    regionRows.push(row);
  }
  const regionByNum = Object.fromEntries(regionRows.map((r:any)=>[r.number,r]));
  // artists
  let idx=0;
  for(const def of artistDefs){
    const [first,last,biz,catSlug,regNum,act]=def;
    const cat = catBySlug[catSlug];
    const reg = regionByNum[parseInt(regNum)];
    const pool = pools[catSlug];
    const avatar = px(pool[idx % pool.length]);
    const slugBase = toSlug(`${first}-${last}-${biz}`);
    const slug = `${slugBase}-${idx+1}`;
    const isFeatured = idx===0||idx===1||idx===3||idx===5||idx===14;
    const [artist]=await db.insert(artists).values({
      userId: idx===0? demoArtistUser.id : null,
      firstName:first, lastName:last, slug, businessName:biz,
      categoryId:cat.id, regionId:reg.id,
      bio: bios[idx%4],
      businessDesc:`«${biz}» با مدیریت ${first} ${last} در ${reg.name} فعالیت می‌کند. ${bios[(idx+1)%4]} سفارش از طریق تماس یا اینستاگرام امکان‌پذیر است و ارسال در سطح شهر انجام می‌شود.`,
      experience:`${3+(idx%12)} سال سابقه فعالیت`,
      avatarUrl: avatar,
      phone:`0912${String(1000000+idx*137).slice(0,7)}`,
      workPhone:`021${String(88000000+idx*1234).slice(0,8)}`,
      instagram:`${toSlug(biz)}.handmade`,
      activityType:act,
      status:"approved", isFeatured, viewCount: 120+idx*47,
      createdAt: new Date(Date.now() - (30-idx)*86400000),
    }).returning();
    // gallery 3-4
    for(let g=0;g<4;g++){
      await db.insert(galleryImages).values({ artistId:artist.id, imageUrl: px(pool[(idx+g)%pool.length]), caption:`نمونه کار ${g+1} از ${biz}`, sortOrder:g+1 });
    }
    // profile views sample
    for(let v=0;v<5;v++) await db.insert(profileViews).values({ artistId:artist.id });
    idx++;
  }
  // pending artists examples (status pending not shown public?) add 2 pending via registration requests below
  // registration requests 5 pending + examples
  const reqNames = [["شادی","مقدم","شادی‌باف","knitting",2],["مینا","کريمي","مینا آرت","paint",6],["رویا","احمدی","رویای شیرین","food",9],["ناهید","صالحی","ناهید دوز","sewing",3],["فریبا","هاشمی","فریبا گالری","jewelry",12]];
  for(let i=0;i<reqNames.length;i++){
    const [f,l,b,cslug,rn]=reqNames[i] as any;
    await db.insert(registrationRequests).values({
      firstName:f,lastName:l,phone:`0912333${String(1000+i*111)}`,email:`${toSlug(b)}@example.com`,
      businessName:b, categoryId:catBySlug[cslug].id, regionId:regionByNum[rn].id,
      description:`درخواست ثبت کسب‌وکار ${b} در سامانه بانوان کارآفرین شهر.`, experience:"۵ سال سابقه",
      instagram:`${toSlug(b)}.handmade`, avatarUrl: px(pools[cslug][1]), galleryUrls:[px(pools[cslug][0]),px(pools[cslug][2])], status:"pending"
    });
  }
  // settings & banners
  const settings: [string,string][] = [
    ["site_title","بانوان کارآفرین شهر"],["site_description","پورتال معرفی و جستجوی کسب‌وکارهای زنان کارآفرین و هنرمندان شهر"],
    ["contact_phone","021-88000000"],["contact_email","info@women-city.example"],["contact_address","تهران، ساختمان شهرداری، طبقه دوم"],
    ["about_text","سامانه «بانوان کارآفرین شهر» نسخه دیجیتال کاتالوگ چاپی معرفی زنان کارآفرین است؛ با هدف حمایت از کسب‌وکارهای خانگی، معرفی هنرمندان و ایجاد دسترسی آسان شهروندان به محصولات دست‌ساز بانوان شهر طراحی شده است."],
    ["instagram","https://instagram.com/women.city"],["telegram","https://t.me/women_city"],
  ];
  for(const [k,v] of settings) await db.insert(siteSettings).values({key:k,value:v});
  await db.insert(banners).values([
    { title:"توانمندی زنان، سرمایه‌ای برای آینده شهر", subtitle:"بانک اطلاعاتی هنرمندان و کسب‌وکارهای زنان کارآفرین شهر", imageUrl: px(6532059), linkUrl:"/artists", sortOrder:1, isActive:true },
    { title:"از هنرمندان شهر خرید کنید", subtitle:"محصولات دست‌ساز با کیفیت، مستقیم از تولیدکننده", imageUrl: px(18864019), linkUrl:"/categories", sortOrder:2, isActive:true },
  ]);
  await ensureCatalogSeeded();
  console.log("Seed done", admin.email);
  } catch (e) {
    // Race with parallel workers: if another worker seeded, ignore duplicate errors.
    console.warn("Seed skipped/duplicate:", (e as Error)?.message?.slice(0,200));
  }
}
