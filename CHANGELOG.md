## v0.5.4（候選版）

- 演算法 22 → 52 堂，全站 381 堂、598 範例。
- 新增 AlgorithmLab 與 52 個主題步進模型，自訂圖形、字串、數值輸入；保留資料結構及 Runtime。
- 30 個新增 Python 參考範例原生輸出比對；1075 組 Node 模型情境通過。完整 Vue/E2E 待驗收。
- 保留 v0.5.3 本機 Array.at 型別修正。

## v0.5.3（候選版）

- 資料結構 17 → 33 堂，全站 351 堂、568 範例。
- 新增 DataStructureLab 與獨立操作模型，保留既有演算法與 Runtime。
- AVL／紅黑樹插入、B/B+ Tree 分裂；平衡樹與多路樹刪除採重建策略。
- 16 個新增 Python 範例原生驗證，1000 組 Node 操作情境驗證；Vue/E2E 待本機。

# Changelog

記錄已完成的功能與修正；新版本統一維護於此。版本號為網站版本，不代表 npm 套件已發布。

## [Unreleased]

- 資料結構與演算法動畫深化；Linux Server、Git 實驗環境；Rust 真實編譯器順延。
- 深化語言專屬教材與互動圖解。
- 完善離線資源管理、第三方授權稽核及 Firefox 離線自動化測試。

## [0.5.2.4] — SQL 教材深化候選

- PostgreSQL/MySQL 各 43 堂；新增 39 個唯一課程、68 個範例。
- 加入正規化、主外鍵、JOIN、視窗、索引、交易與方言。
- SQLite 共通語法煙霧測試 26 項；真實 PGlite/MySQL 與 Vue/E2E 待驗證。

## [0.5.2.3] — Java、Rust、Kotlin 教材深化候選

- Java 43、Rust 36、Kotlin 36 堂；新增 83 堂、86 個範例，全站 296 堂、484 個範例。
- Java 21 與 Kotlin 1.9.0 原生工具鏈共 60/60 輸出比對通過；Rust 26 個範例未編譯。
- 三種語言仍為教學模式；原有 Runtime、動畫、課程 ID、草稿不變。完整 Vue/E2E 待驗收。

## [0.5.2.2] — Python、C、C++、Go 與演算法基礎深化候選

- 四種語言學習路線分別為 37、35、40、38 堂；新增 91 堂語言專屬教材。
- 資料結構 17 堂、演算法 22 堂；新增 17 堂共用教材（Python 參考範例）。
- 新增動態陣列、選擇排序、前綴和、計數排序步進動畫；其他新課程動畫仍待深化。
- 213 堂唯一課程、398 個語言範例；111 個新增範例通過原生工具鏈輸出比對，非瀏覽器 WASM 驗收。
- 保留前端四種技能、原有課程 ID、Runtime、快取及學習紀錄。

## [0.5.2.1] — 教材深化候選

- 移除導覽 1200px 上限；13 種技能的入門課改為專屬標題與解析，保留 intro ID。
- HTML 擴充至 19 堂、CSS 擴充至 17 堂；全站 105 堂、287 個範例。
- CSS 課程提供對應 HTML 預覽素材；保留 iframe sandbox 與 CSP。
- JavaScript、TypeScript 與其餘技能的完整教材深化仍待後續更新。

## [0.5.2] — 教學架構重製候選

- 13 種語言／技術導覽：用途、職涯、先備技能、建議實作、課程順序與實際執行支援狀態。
- 語言選單改為獨立學習路線；資料結構（9 堂）、演算法（13 堂）獨立入口，保留既有動畫及課程 ID。
- 新增 11 堂與 11 個範例，共 76 堂、258 個範例；Linux Server、Git 僅規劃入口。
- 保留草稿、學習完成狀態、Runtime 與離線設定；新增 4 個 Vitest、每引擎 4 個 Playwright 案例並更新舊測試的導航流程。
- 交付時通過資料路線、ID 可達性與 TypeScript 模組檢查；完整建置和雙引擎測試待維護者驗收。

## [0.5.1] — 已發布

- 新增 Go GC Compiler / Linker js/wasm 主站 Worker、stdin、編譯診斷、退出代碼及分階段逾時。
- 固定目標 Go 1.27.4；建置時複製相符 wasm_exec.js 與上游聲明。資源清單記錄 SHA-256 與長度。
- Go 二進位按需下載及獨立快取；使用內容雜湊 URL，下載驗證後明確等待寫入。新增下載、取消、清除、進度及明細。
- 新增 3 堂 Go 專題、6 個 Go 範例；全站 65 堂、247 個範例。
- 新增 Node 9 項測試、Chromium / Firefox 各 10 項 E2E（含離線驗收），不新增 WebKit。
- 維護者回報 Go 1.27.4 Node 9/9、Vitest 9/9、E2E 52 通過／2 略過，正式部署及測試正常。完整第三方授權及安全稽核仍待完成。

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
