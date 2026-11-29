import { test, expect } from '@playwright/test'
test('language starter programs and preview', async ({page})=>{
  test.setTimeout(120000)
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('JavaScript 學習導覽')
  for(const lang of ['JavaScript','TypeScript','Python','SQL (PostgreSQL)','HTML','CSS']){
    await page.getByLabel('程式語言').selectOption(lang);await page.getByRole('button',{name:'開始第一堂課',exact:true}).click()
    await page.getByRole('button',{name:lang==='HTML'||lang==='CSS'?'▶ 預覽':'▶ 執行',exact:true}).click()
    await expect(page.locator('.terminal .section-head')).toContainText(lang==='HTML'||lang==='CSS'?'PREVIEW':'SUCCESS',{timeout:25000})
    if(['JavaScript','TypeScript','Python'].includes(lang))await expect(page.locator('.terminal pre')).toContainText('Hello World!')
    if(lang==='SQL (PostgreSQL)')await expect(page.locator('table')).toContainText('Bob')
  }
})
test('offline reload and Python execution',async ({page,context,browserName})=>{
  test.skip(browserName!=='chromium','Offline service worker acceptance in Chromium')
  test.setTimeout(120000)
  await page.goto('/')
  await page.evaluate(async()=>{await navigator.serviceWorker.ready})
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller),{timeout:60000}).toBe(true)
  await context.setOffline(true)
  try {await page.reload();await page.getByLabel('程式語言').selectOption('Python');await page.getByRole('button',{name:'開始第一堂課',exact:true}).click();await page.getByRole('button',{name:'▶ 執行',exact:true}).click();await expect(page.locator('.terminal pre')).toContainText('Hello World!',{timeout:25000})} finally {await context.setOffline(false)}
})
