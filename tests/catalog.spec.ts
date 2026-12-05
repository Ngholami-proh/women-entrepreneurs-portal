import { test, expect } from "@playwright/test";

test("desktop: real flip, page selection, search and profile links",async({page})=>{
  await page.goto("/catalog"); await expect(page.locator(".stf__wrapper.--landscape")).toBeVisible();
  await expect(page.locator(".catalog-page")).toHaveCount(32); await expect(page.locator(".catalog-page.--simple")).toHaveCount(2);
  await expect(page.locator(".catalog-cover.--simple")).toBeVisible();
  await page.getByTitle("صفحه بعدی").click(); await expect(page).toHaveURL(/page=2/); await expect(page.locator(".catalog-page-status select")).toHaveValue("2");
  await page.locator(".catalog-page-status select").selectOption("10"); await expect(page).toHaveURL(/page=10/);
  await page.getByRole("textbox",{name:"جستجوی هنرمند در کاتالوگ"}).fill("مهناز"); await expect(page.locator(".catalog-drawer")).toBeVisible();
  await page.locator(".drawer-item").filter({hasText:"مهناز قاسمی"}).click(); await expect(page).toHaveURL(/page=2/);
  await page.getByRole("link",{name:"مهناز قاسمی",exact:true}).click(); await expect(page).toHaveURL(/\/artists\//); await expect(page.locator("h1")).toContainText("مهناز قاسمی");
});

test("mouse corner click and drag flip the physical book",async({page})=>{
  await page.goto("/catalog");await expect(page.locator(".stf__wrapper.--landscape")).toBeVisible();
  const box=await page.locator(".book-frame").boundingBox(); if(!box)throw new Error("Book missing");
  await page.mouse.click(box.x+8,box.y+box.height-8);await expect(page).toHaveURL(/page=3/);
  await page.goto("/catalog");await expect(page.locator(".stf__wrapper.--landscape")).toBeVisible();await page.waitForTimeout(400);
  const b=await page.locator(".book-frame").boundingBox();if(!b)throw new Error("Book missing");
  await page.mouse.move(b.x+12,b.y+b.height-25);await page.mouse.down();await page.mouse.move(b.x+b.width*.65,b.y+b.height-35,{steps:20});await page.mouse.up();await expect(page).toHaveURL(/page=3/);
});

test("mobile portrait and real touch swipe",async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,baseURL:process.env.PLAYWRIGHT_BASE_URL||"http://127.0.0.1:3000"});const page=await context.newPage();
  await page.goto("/catalog?page=2");await expect(page.locator(".stf__wrapper.--portrait")).toBeVisible();await expect(page.locator(".catalog-page.--simple")).toHaveCount(1);
  const box=await page.locator(".book-frame").boundingBox();if(!box)throw new Error("Book missing");const client=await context.newCDPSession(page);const y=box.y+box.height*.65;
  await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+20,y}]});
  for(let i=1;i<=8;i++)await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:box.x+20+(box.width-40)*i/8,y}]});
  await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await expect(page).toHaveURL(/page=3/);await context.close();
});

test("zoom, thumbnails and fullscreen controls",async({page})=>{
  await page.goto("/catalog");await expect(page.locator(".stf__wrapper.--landscape")).toBeVisible();const before=(await page.locator(".book-frame").boundingBox())!.width;
  await page.getByTitle("بزرگ‌نمایی",{exact:true}).click();await expect(page.locator(".catalog-zoom")).toContainText("125");await expect.poll(async()=>(await page.locator(".book-frame").boundingBox())!.width).toBeGreaterThan(before);
  await page.getByTitle("نمایش Thumbnail صفحات").click();await expect(page.locator(".catalog-drawer")).toBeVisible();await expect(page.locator(".drawer-item img").first()).toBeVisible();await page.getByTitle("بستن",{exact:true}).click();
  await page.getByTitle("تمام‌صفحه",{exact:true}).click();await expect.poll(()=>page.evaluate(()=>!!window.document.fullscreenElement||!!window.document.querySelector(".catalog-fallback-full"))).toBe(true);await page.getByTitle("خروج از تمام‌صفحه",{exact:true}).click();await expect.poll(()=>page.evaluate(()=>!!window.document.fullscreenElement||!!window.document.querySelector(".catalog-fallback-full"))).toBe(false);
});

test("QR endpoint returns PNG",async({request})=>{
  const response=await request.get("/api/qr/mhnazghasmybaft-hay-mhnaz-1");expect(response.status()).toBe(200);expect(response.headers()["content-type"]).toContain("image/png");expect((await response.body()).length).toBeGreaterThan(200);
});

test("admin: create catalog, add artists, reorder, descriptions and cleanup",async({page})=>{
  await page.request.post("/api/auth/login",{data:{email:"admin@example.com",password:"Admin123!Demo"}});await page.goto("/admin/catalog");await expect(page.locator("h1")).toContainText("مدیریت کاتالوگ دیجیتال");
  const title=`کاتالوگ تست ${Date.now()}`;await page.locator('input[name="title"]').fill(title);await page.locator('input[name="coverImage"]').fill("https://images.pexels.com/photos/6532059/pexels-photo-6532059.jpeg?auto=compress&cs=tinysrgb&w=900");await page.getByRole("button",{name:"ایجاد کاتالوگ",exact:true}).click();await expect(page).toHaveURL(/\/admin\/catalog\/\d+/);
  await page.locator('select[name="artistId"]').selectOption({index:1});await page.locator('select[name="pageCount"]').selectOption("2");await page.getByRole("button",{name:"افزودن به کاتالوگ",exact:true}).click();await expect(page.locator("article.border")).toHaveCount(1);
  await page.locator('select[name="artistId"]').selectOption({index:1});await page.getByRole("button",{name:"افزودن به کاتالوگ",exact:true}).click();await expect(page.locator("article.border")).toHaveCount(2);
  const firstName=await page.locator("article.border").first().locator(".font-black.text-sm").innerText();await page.getByTitle("پایین بردن",{exact:true}).first().click();await expect(page.locator("article.border").first().locator(".font-black.text-sm")).not.toHaveText(firstName);
  await page.locator("article.border").first().locator('input[name="pageNumber"]').fill("3");await page.locator("article.border").first().getByRole("button",{name:"ذخیره صفحه",exact:true}).click();await expect(page.locator("article.border").first().locator('input[name="pageNumber"]')).toHaveValue("2");
  await page.getByRole("button",{name:"ویرایش شرح کسب‌وکار",exact:true}).first().click();const short=await page.locator('textarea[name="shortDescription"]').inputValue();await page.locator('textarea[name="shortDescription"]').fill(short);await page.getByRole("button",{name:"ذخیره شرح کسب‌وکار",exact:true}).click();await expect(page.getByText("شرح کسب‌وکار ذخیره شد و در کاتالوگ و پروفایل به‌روز می‌شود.")).toBeVisible();
  await page.goto("/admin/catalog");page.on("dialog",d=>d.accept());await page.locator("article").filter({hasText:title}).getByRole("button",{name:"حذف",exact:true}).click();await expect(page.locator("article").filter({hasText:title})).toHaveCount(0);
});
