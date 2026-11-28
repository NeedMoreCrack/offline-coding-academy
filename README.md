## Live Demo

🌐 [Offline Coding Academy](https://needmorecrack.github.io/offline-coding-academy/)

無須安裝、無須註冊、無須後端伺服器，開啟瀏覽器即可開始學習。

支援瀏覽器端程式碼執行，完成資源快取後可離線使用。

# Offline Coding Academy

![Version](https://img.shields.io/badge/version-0.3.0-blue)
![Vue](https://img.shields.io/badge/Vue-3-42b883)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178c6)
![WebAssembly](https://img.shields.io/badge/WebAssembly-WASM-654ff0)
![Status](https://img.shields.io/badge/status-Development_Preview-orange)
![Backend](https://img.shields.io/badge/Backend-Not_Required-green)

## 專案介紹

Offline Coding Academy 是一個以繁體中文為主的開源程式設計學習平台，
主要針對完全沒有程式設計基礎的學習者設計。

透過互動式教學、程式碼編輯器、瀏覽器端執行環境、
資料結構圖解及演算法動畫，降低程式設計的學習門檻。

本專案採用純前端架構，透過 WebAssembly 在瀏覽器內執行程式碼，
不需要遠端編譯服務，也不需要使用者安裝對應的程式語言或資料庫。

> 目前為 v0.3.0 開發預覽版本，部分功能仍在開發中。

## 專案特色

- 繁體中文教學內容
- 針對零基礎學習者設計
- 純前端架構
- 不需要後端伺服器
- 不需要註冊帳號
- 不需要 API Key
- 不需要遠端編譯服務
- 支援瀏覽器端程式碼執行
- 支援 PWA 離線使用
- Monaco Editor 程式碼編輯器
- 資料結構互動式圖解
- 演算法步驟與動畫展示
- 本機學習進度及程式碼草稿保存
- 支援標準輸入與輸出
- 支援程式碼練習及測試案例
- 支援 PostgreSQL 查詢與結果表格

## 程式語言支援

| 語言 | 執行環境 | 支援狀態 |
|---|---|---|
| HTML | Browser | ✅ 可執行 |
| CSS | Browser | ✅ 可預覽 |
| JavaScript | QuickJS WASM | ✅ 可執行 |
| TypeScript | TypeScript Compiler + QuickJS | ✅ 可編譯與執行 |
| Python | Pyodide | ✅ 可執行 |
| PostgreSQL | PGlite | ✅ 可執行 |
| C | 尚未整合 | 🚧 教學模式 |
| C++ | 尚未整合 | 🚧 教學模式 |
| Rust | 尚未整合 | 🚧 教學模式 |
| Go | 尚未整合 | 🚧 教學模式 |
| Java | 尚未整合 | 🚧 教學模式 |
| Kotlin | 尚未整合 | 🚧 教學模式 |
| MySQL | 尚未整合 | 🚧 教學模式 |

教學模式僅提供課程內容及程式碼範例，
不會模擬編譯成功或偽造程式執行結果。

## 技術架構

| 分類 | 技術 |
|---|---|
| 前端框架 | Vue 3 |
| 開發語言 | TypeScript |
| 建置工具 | Vite |
| 套件管理 | pnpm |
| 程式碼編輯器 | Monaco Editor |
| JavaScript Runtime | QuickJS WASM |
| TypeScript Compiler | TypeScript 6 |
| Python Runtime | Pyodide |
| PostgreSQL Runtime | PGlite |
| 資料結構視覺化 | SVG |
| 背景執行 | Web Worker |
| 本機資料儲存 | LocalStorage |
| 離線功能 | PWA / Service Worker / Workbox |
| 單元測試 | Vitest |
| 瀏覽器測試 | Playwright |
| 部署平台 | GitHub Pages |

## 課程內容

目前包含 49 堂共通概念課程。

### 電腦與程式設計基礎

- 什麼是程式
- 二進位與十六進位
- 變數與資料型別
- 運算子與運算順序
- 條件判斷
- 迴圈
- 函式
- 字串與索引
- 作用域與常數
- 錯誤與除錯
- 標準輸入與輸出

### 資料結構

- Array
- Linked List
- Stack
- Queue
- HashMap
- HashSet
- Tree
- Binary Search Tree
- Heap
- Graph

### 演算法

- Big-O 時間與空間複雜度
- Linear Search
- Binary Search
- Bubble Sort
- Insertion Sort
- Two Pointers
- Sliding Window
- BFS
- DFS
- Dynamic Programming
- Recursion

### 資料庫

- SQL 基礎語法
- CRUD
- JOIN
- GROUP BY
- HAVING
- Index
- Transaction
- ACID
- Primary Key
- Foreign Key
- 資料庫正規化

## 開發環境

目前已使用以下環境進行開發及測試：

| 工具 | 版本 |
|---|---|
| Node.js | 26.13.1 |
| pnpm | 12.23.0 |
| TypeScript | 6.0.3 |
| Monaco Editor | 0.58.0 |
| QuickJS Emscripten | 0.32.0 |
| Pyodide | 314.0.8 |
| PGlite | 0.6.1 |

上述版本為目前已使用的開發環境，
並非經過完整驗證的最低版本需求。

建議使用 Chrome、Edge 或 Firefox 等現代瀏覽器。

## 本機開發

安裝 Node.js、Git 及 pnpm。

若尚未安裝 pnpm：

```bash
npm install -g pnpm@12.23.0
```

Clone 專案後，進入專案根目錄：

```bash
cd offline-coding-academy
pnpm install --frozen-lockfile
pnpm dev
```

開啟瀏覽器：

http://localhost:5173

首次安裝相依套件需要網路連線。

啟動及建置時，專案會自動準備必要的
WebAssembly、Python 標準函式庫及其他執行資源。

不需要手動安裝 Python、PostgreSQL 或其他語言執行環境。

## 正式建置

```bash
pnpm build
```

建置完成後，靜態網站將產生於：

```text
dist/
```

啟動正式建置預覽：

```bash
pnpm preview
```

開啟：

http://localhost:4173

注意：不支援直接使用 file:// 開啟 dist/index.html。

## 離線使用

本專案透過 Service Worker 與 Cache Storage
保存網站及程式語言執行環境。

1. 開啟正式建置版本。
2. 等待 Service Worker 完成安裝及快取。
3. 必要時重新整理網頁。
4. 中斷網際網路連線。
5. 重新開啟或重新整理網站。
6. 使用已快取的課程及執行環境。

首次使用需要取得網站及執行資源。

瀏覽器可能因儲存空間不足或使用者清除網站資料，
而移除已下載的離線資源。

目前 Chromium 的離線重新載入及 Python 執行
已通過自動化測試。

其他執行環境的完整離線驗證仍在進行中。

## 自動化測試

### 單元測試

```bash
pnpm exec vitest run
```

### End-to-End 測試

首次使用 Playwright 時，需安裝測試用瀏覽器：

```bash
pnpm exec playwright install chromium firefox
```

執行測試：

```bash
pnpm exec playwright test
```

顯示瀏覽器操作過程：

```bash
pnpm exec playwright test --headed
```

查看測試報告：

```bash
pnpm exec playwright show-report
```

Playwright 會自動建置專案及啟動預覽伺服器。

執行測試前，請確認 Port 4173 未被其他程序占用。

## 測試狀態

v0.3 開發環境驗證結果：

| 測試項目 | 結果 |
|---|---|
| TypeScript 型別檢查 | ✅ Passed |
| Vite Production Build | ✅ Passed |
| Vitest | ✅ 2 Passed |
| Chromium 語言入門範例與預覽 | ✅ Passed |
| Chromium 離線 Python | ✅ Passed |
| Firefox 語言入門範例與預覽 | ✅ Passed |
| Firefox 離線測試 | ⏭ Skipped |
| pnpm audit | ✅ No known vulnerabilities |

測試結果僅代表目前已執行的測試案例，
不代表所有功能、瀏覽器及安全性皆已完整驗證。

## 相依套件安全檢查

```bash
pnpm audit
```

目前透過 pnpm-workspace.yaml 的 overrides 設定，
修補 glob 與 minimatch 的已知安全漏洞。

該設定屬於暫時性的相依套件修補方案，
未來將依照上游套件更新情況調整。

## 專案結構

```text
offline-coding-academy/
├── .github/
│   └── workflows/
├── e2e/
├── public/
│   └── runtimes/       # 自動產生，不納入 Git
├── scripts/
│   └── prepare-runtimes.mjs
├── src/
│   ├── components/
│   ├── courses/
│   ├── runtimes/
│   ├── router/
│   ├── stores/
│   ├── __tests__/
│   ├── App.vue
│   ├── main.ts
│   └── style.css
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── THIRD_PARTY_NOTICES.md
└── README.md
```

## 開發路線圖

### Phase 1：基礎平台

- [x] Vue 3 專案架構
- [x] Monaco Editor
- [x] 繁體中文基礎課程
- [x] HTML / CSS 預覽
- [x] JavaScript Runtime
- [x] TypeScript Compiler
- [x] Python Runtime
- [x] PostgreSQL Runtime
- [x] 資料結構互動圖解
- [x] 演算法動畫
- [x] 本機學習進度
- [x] PWA 基礎架構
- [x] Chromium 離線 Python 測試

### Phase 2：多語言執行環境

- [ ] C Compiler
- [ ] C++ Compiler
- [ ] Rust Compiler
- [ ] Go Compiler
- [ ] Java Compiler
- [ ] Kotlin Compiler
- [ ] MySQL Runtime
- [ ] 各語言獨立離線資源管理

### Phase 3：完整教學系統

- [ ] 各語言獨立學習路線
- [ ] 更多資料結構互動動畫
- [ ] Pointer 與記憶體視覺化
- [ ] HashMap Collision 視覺化
- [ ] Tree / Heap / Graph 動畫
- [ ] Quick Sort / Merge Sort
- [ ] Dijkstra / KMP
- [ ] 進階 Dynamic Programming
- [ ] 完整多語言練習題
- [ ] 編譯器錯誤繁體中文解析
- [ ] SQL ER Diagram
- [ ] SQL Execution Plan

### Phase 4：平台改善

- [ ] 多檔案程式碼編輯
- [ ] 可拖曳 IDE 面板
- [ ] 字體大小與主題設定
- [ ] 快捷鍵設定
- [ ] IndexedDB 資料管理
- [ ] 學習進度匯入與匯出
- [ ] 完整離線測試
- [ ] 執行環境安全性強化
- [ ] 第三方授權完整稽核
- [ ] GitHub Pages 正式部署

## 安全性與已知限制

本專案目前仍處於開發階段。

- Web Worker 不等同於完整的安全沙箱。
- Python JS Bridge 可能存取 Worker 環境。
- 請勿執行來源不明或不理解的程式碼。
- Python 與 SQL 查詢可能消耗大量記憶體。
- 執行逾時不代表具有精確的記憶體隔離。
- QuickJS 具有額外的 VM 記憶體及執行時間限制。
- HTML / CSS 使用不允許腳本的 sandbox iframe。
- PostgreSQL 資料庫目前每次執行皆重新建立。
- TypeScript 執行器目前以單檔 script 為主。
- 尚未支援完整的非同步 JavaScript Event Loop。
- 尚未支援完整的多檔案專案與 LSP。
- 演算法動畫不會追蹤任意使用者程式碼的執行過程。
- 部分已安裝套件尚未實際使用。
- 第三方套件的授權稽核尚未全部完成。

## 貢獻

歡迎透過 GitHub Issues 或 Pull Requests 提供：

- Bug 回報
- 教學內容修正
- 程式碼範例
- 新增程式語言支援
- 資料結構與演算法動畫
- 效能改善
- 離線功能改善
- 安全性改善
- 使用者介面改善

## License

專案自身的授權以 Repository 根目錄的 LICENSE 為準。

第三方套件、編譯器、執行環境及 WebAssembly
資源仍遵循各自的授權協議。

詳細資訊請參閱：

- [Third Party Notices](./THIRD_PARTY_NOTICES.md)

## Project Vision

Free Education.
Open Source.
Offline First.
Learn by Doing.
