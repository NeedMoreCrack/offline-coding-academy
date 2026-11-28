import { test, expect } from '@playwright/test'

test('offline check provides feedback on every click', async ({ page }) => {
  await page.goto('/')
  const button=page.getByRole('button',{name:'檢查離線狀態',exact:true})
  const status=page.getByTestId('offline-check-status')
  await expect(status).toContainText(/第 \d+ 次檢查(?:完成|失敗)/)
  await button.click()
  const details=page.getByRole('region',{name:'離線資源明細'})
  await expect(details).toBeVisible()
  await expect(details.getByRole('row')).toHaveCount(7)
  await expect(button).toBeEnabled()
  const previous=Number((await status.innerText()).match(/第 (\d+) 次/)?.[1])
  expect(previous).toBeGreaterThan(0)
  await button.click()
  await expect.poll(async()=>Number((await status.innerText()).match(/第 (\d+) 次/)?.[1])).toBeGreaterThan(previous)
  await details.getByRole('button',{name:'關閉明細'}).click()
  await expect(details).toHaveCount(0)
})
