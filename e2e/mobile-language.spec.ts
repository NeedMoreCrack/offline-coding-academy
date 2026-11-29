import { test, expect } from '@playwright/test'

test('mobile language disclosure never mounts a native language select', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
const trigger = page.getByRole('button', {
    name: '程式語言',
    exact: true
}).and(
    page.locator('[aria-controls="mobile-language-options"]')
)
  const options = page.getByRole('group', { name: '可選程式語言' })
  await expect(trigger).toBeVisible()
  await expect(page.locator('select[aria-label="程式語言"]')).toHaveCount(0)
  for (let i = 0; i < 3; i++) {
    await trigger.click()
    await expect(options).toHaveCount(1)
    await expect(options.getByRole('button')).toHaveCount(13)
    await trigger.click()
    await expect(options).toBeHidden()
  }
  await trigger.click()
  await options.getByRole('button', { name: 'Python · 可執行', exact: true }).click()
  await expect(options).toBeHidden()
  await expect(trigger).toContainText('Python')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Python 學習導覽')
  await trigger.click()
  await trigger.press('Escape')
  await expect(options).toBeHidden()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.getByRole('button', { name: '介面設定' }).click()
  await expect(options).toBeHidden()
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.getByRole('button', { name: '介面設定' }).click()
  const native = page.locator('select[aria-label="程式語言"]')
  await expect(native).toBeVisible()
  await expect(native).toHaveValue('Python')
  await expect(trigger).toHaveCount(0)
  await native.selectOption('JavaScript')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('JavaScript 學習導覽')
})
