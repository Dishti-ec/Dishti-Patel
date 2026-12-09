import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir:'./tests',
  timeout:60000,
  use:{
    headless:true,
    launchOptions:{ executablePath:'C:/Users/disht/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe' }
  }
});
