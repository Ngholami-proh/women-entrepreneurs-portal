import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir:"./tests", timeout:60000, expect:{timeout:10000}, workers:1, fullyParallel:false,
  use:{baseURL:process.env.PLAYWRIGHT_BASE_URL||"http://127.0.0.1:3000",viewport:{width:1440,height:1100},headless:true,launchOptions:{args:["--no-sandbox"]},trace:"retain-on-failure",screenshot:"only-on-failure"},
});
