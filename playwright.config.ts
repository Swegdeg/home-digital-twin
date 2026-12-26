import {defineConfig,devices} from '@playwright/test'
export default defineConfig({
 testDir:'./tests/browser',testMatch:'**/*.spec.ts',fullyParallel:true,
 workers:process.env.CI?2:4,
 use:{baseURL:'http://127.0.0.1:5173',headless:true,screenshot:'only-on-failure',trace:'retain-on-failure',launchOptions:{args:['--disable-webgl'],...(process.env.PLAYWRIGHT_CHANNEL?{channel:process.env.PLAYWRIGHT_CHANNEL}:{})}},
 projects:[{name:'desktop-chromium',use:{viewport:{width:1440,height:900}}},{name:'mobile-chromium',use:{...devices['iPhone 13'],defaultBrowserType:'chromium'}},{name:'mobile-landscape-chromium',use:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}}],
 webServer:{command:'node node_modules/vite/bin/vite.js --host 127.0.0.1',url:'http://127.0.0.1:5173/home-digital-twin/',reuseExistingServer:!process.env.CI}
})
