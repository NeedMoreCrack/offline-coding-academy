# 測試與驗收

```bash
pnpm exec playwright install chromium firefox
pnpm exec vitest run
pnpm exec playwright test
pnpm exec playwright test e2e/clang.spec.ts --project=chromium
pnpm exec playwright test e2e/offline-status.spec.ts
pnpm exec playwright show-report
```

執行 E2E 前關閉占用 4173 的 preview；Playwright 會建置並啟動伺服器。

## v0.4.2 本機報告（2026-11-29）

| 測試 | 通過 | 略過 | 失敗 |
|---|---:|---:|---:|
| Vitest | 5 | 0 | 0 |
| Chromium | 14 | 0 | 0 |
| Firefox | 12 | 2 | 0 |
| 合計 | 31 | 2 | 0 |

Vitest 419 ms、E2E 約 2 分鐘。報告包含 Vue 型別檢查及 Vite build 成功；PGlite 的 node:module externalized、direct eval 及大型 chunk 警告仍存在。

C/C++ 測試包含 Hello World、拒絕 C++ 語法、malloc/free、scanf、vector、cin、標準巨集、無限迴圈中止、非零退出代碼。另包含 Chromium Clang/Python 離線與雙瀏覽器離線按鈕回饋、入門範例與預覽。

Firefox 略過 Clang cached offline compilation 與 offline reload and Python execution。v0.4.1 Firefox 正式站 C/C++ 斷網已有手動驗收，v0.4.2 正式站線上 C/C++ 與六個快取明細已手動確認；不把略過案例算作通過。

## 發布前

- 檢查型別、build、單元測試與 E2E。
- 確認 GitHub Actions、正式網站版本與子路徑資源。
- 線上準備資源、確認 Service Worker、斷網普通重新整理、執行新程式。
- 執行 `pnpm audit` 並稽核非 npm WASM 資源及第三方授權；過往 audit 結果非本次證明。

## v0.5.0 新增測試（尚未執行完整套件）

`src/__tests__/offlineResourceManager.spec.ts` 驗證組合配對、子目錄 URL、下載檔頭與大小。`e2e/foundation.spec.ts` 驗證網路狀態（線上、離線、本站無法連線、恢復）、字體持久化、明確寫入 Clang 快取、Chromium 斷網編譯及清除範圍。Firefox 仍須手動做真實斷網驗收。既有 5 項 Vitest 及 28 項 Playwright 測試均保留，預期新增 3 項單元測試與 6 項瀏覽器案例；實際結果以本機測試為準。
