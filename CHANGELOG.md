# Changelog

記錄已完成的功能與修正；新版本統一維護於此。版本號為網站版本，不代表 npm 套件已發布。

## [Unreleased]

- 研究 Rust / Go 真實瀏覽器端執行環境。
- 深化語言專屬教材與互動圖解。
- 完善離線資源管理、第三方授權稽核及 Firefox 離線自動化測試。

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
