# Changelog

記錄已完成的功能與修正；新版本統一維護於此。版本號為網站版本，不代表 npm 套件已發布。

## [Unreleased]

- 研究 Rust 真實瀏覽器端執行環境。
- 深化語言專屬教材與互動圖解。
- 完善離線資源管理、第三方授權稽核及 Firefox 離線自動化測試。

## [0.5.1] — 整合候選，未發布

- 新增 Go GC Compiler / Linker js/wasm 主站 Worker、stdin、編譯診斷、退出代碼及分階段逾時。
- 固定目標 Go 1.27.4；建置時複製相符 wasm_exec.js 與上游聲明。資源清單記錄 SHA-256 與長度。
- Go 二進位按需下載及獨立快取；使用內容雜湊 URL，下載驗證後明確等待寫入。新增下載、取消、清除、進度及明細。
- 新增 3 堂 Go 專題、6 個 Go 範例；全站 65 堂、247 個範例。
- 新增 Node 9 項測試、Chromium / Firefox 各 10 項 E2E（含離線驗收），不新增 WebKit。
- 既有 Go 1.23.2 Lab 與新介接層暫存 Node 測試 9/9 通過；目標 1.27.4 及完整建置、瀏覽器與授權驗收待完成。

## [0.5.0] — 已部署

### Added

- 網路狀態獨立探測本站靜態資源，排除 Service Worker precache 與 HTTP cache；事件、焦點、20 秒輪詢與手動重試。
- C/C++ 手動下載、取消、選擇編譯器組合、等待寫入完成與限定範圍清除；逐檔進度及錯誤提示。
- 其他語言已知 precache 檔案明細（唯讀，非完整驗收）。
- 14–22 px 介面字體設定，保留編輯器獨立設定及既有偏好。
- 新增單元及 E2E 測試；Rust / Go 候選方案研究。

### Verified

- Vitest 8 通過；Playwright 32 通過、2 略過、0 失敗；正式站斷網偵測已由使用者確認。

### Limitations

- 既有 Runtime 與語言教材不變；Rust / Go 仍為教學模式。
- 其他語言個別下載／清除、完整資源雜湊、跨分頁同步尚待完成。

## [0.4.2] — 2026-11-29

### Fixed

- 離線檢查按鈕提供檢查中、完成、失敗、檢查次數及時間。
- 展開 Clang 六項資源快取明細，顯示例外及完整組合狀態。
- 防止並行重複檢查；不修改 Runtime 或 Workbox 快取規則。

### Verified

- Vitest 5 passed；Playwright 26 passed、2 skipped、0 failed。
- Chromium 與 Firefox 的離線按鈕回歸測試通過。
- GitHub Pages 已部署，C/C++ 線上執行及 6/6 快取明細已手動確認。

## [0.4.1]

### Added

- Clang 22、LLD、MemFS、WASI sysroot 整合至主網站。
- C17 / C++23 編譯模式與連結函式庫分離。
- 標準輸入、退出代碼、詳細編譯資訊、繁體中文階段提示、ANSI 清理。
- Clang 初始化與編譯連結 120 秒限制，執行階段 5 秒限制。
- 按需載入大型編譯器及 Workbox CacheFirst 快取。
- Windows/Linux x64 bootstrap、上游修補、自動建置資源與授權檔複製。

### Verified

- 獨立實驗室 8/8 測試符合預期。
- Playwright 24 passed、2 skipped；Chromium 離線編譯通過。
- 正式 GitHub Pages 上 C/C++ 執行與 Firefox 斷網編譯手動通過。

## [0.4.0]

### Added

- 全寬工作區、可調整面板與字體、專注編輯模式及本機偏好。
- 新增 13 堂課程及 14 個範例，全站 62 堂、241 個範例。
- C/C++ 語言專題、資料結構視覺化及錯誤解釋。
- 獨立 Clang Lab（當時尚未整合主網站）。

## [0.3.0]

### Added

- Vue 3、Monaco Editor、繁體中文課程與本機學習進度。
- HTML/CSS 預覽、JavaScript、TypeScript、Python、PostgreSQL 執行環境。
- 49 堂課程、227 個範例、資料結構及演算法圖解。
- PWA、Vitest、Playwright、GitHub Pages 部署。
