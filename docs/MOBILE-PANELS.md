# v0.5.4.2 — 手機浮動面板修復

基礎：v0.5.4.1 已通過 38 Vitest、74 E2E（另 2 skip）；CI 下載 Token 修復由使用者維護，本更新不覆蓋任何 CI、Runtime、教材或 package.json。

## 修復
- 原因：手機 CSS 將設定固定在 top:12px，覆蓋設定觸發按鈕；Playwright 曾報 settings panel intercepts pointer events。
- 窄螢幕、短視窗或粗略指標（觸控）改成 header 之後的頁內設定面板；桌面仍為浮動面板。設定標題與 X 不隨內容捲動；原設定按鈕仍可切換。X/ Escape 關閉後還原焦點。點外部關閉時不搶焦點。
- settings / language / resources 共用 activePanel，互斥；桌面原生語言 select 保留。離線資源明細維持頁尾內嵌區塊，不改成 modal；手機點外部或 Escape 可關閉，桌面保留明細直到明確關閉或切換其他面板。明細頂、底部皆可關閉。關閉明細不會取消下載，重新開啟可看進度或取消。
- Clang 下載組合原生 select 不屬於這次語言選單修復，實體手機仍應檢查。

## 驗收
```powershell
npm pkg set version=0.5.4-2
pnpm exec playwright test e2e/mobile-language.spec.ts e2e/mobile-panels.spec.ts --timeout=30000
pnpm exec vitest run
pnpm exec playwright test
```
預期專項 E2E 8 項（每瀏覽器 4）；完整 Vitest 38、E2E 82（Chromium 41、Firefox 41，既有 Firefox 2 skip），合計預期 118 PASS / 2 SKIP。此為預期，不是本次執行結果。

手動檢查實體手機：390/320 窄螢幕、橫直向、22px 介面字體、X、設定按鈕、點外部、語言選單、離線資源明細頂底關閉；下載中關閉再開啟進度不消失。確認 GitHub Pages 部署後版本顯示 v0.5.4.2；如仍顯示舊版，重新整理並確認 Service Worker 更新。

本次容器：TypeScript 語法轉譯與 PostCSS 語法解析通過；系統 Chromium 使用實際 CSS 與代表性靜態 markup 做 12 個尺寸/字體 hit-test，通過。這不是完整 Vue 或實機 E2E。npm registry DNS 不通且缺少專案依賴，完整 Vue type-check、build、Chromium/Firefox Playwright 尚未執行。
