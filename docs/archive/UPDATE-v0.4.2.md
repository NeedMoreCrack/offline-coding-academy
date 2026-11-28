# v0.4.2 離線狀態修正

基於 v0.4.1 更新包的 App.vue。只替換 App.vue，新增 e2e/offline-status.spec.ts。
不改 Runtime、Workbox、依賴、快取名稱及部署設定。
按鈕顯示檢查中、完成/失敗、時間、次數及六個 Clang 資源明細。
只查詢既有快取，不下載或刪除。
執行 pnpm build 與 pnpm exec playwright test e2e/offline-status.spec.ts，再執行完整測試。
此更新未在完整 Vue/Playwright 環境驗證。
