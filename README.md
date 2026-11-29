# Offline Coding Academy

![Version](https://img.shields.io/badge/version-0.5.4-blue)
![Vue](https://img.shields.io/badge/Vue-3-42b883)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.3-3178c6)
![WebAssembly](https://img.shields.io/badge/WebAssembly-WASM-654ff0)
![Status](https://img.shields.io/badge/status-Development_Preview-orange)
![Backend](https://img.shields.io/badge/Backend-Not_Required-green)

## 線上體驗（Live Demo）

**[Offline Coding Academy](https://needmorecrack.github.io/offline-coding-academy/)**

開啟瀏覽器即可學習，不需要安裝語言工具鏈、註冊帳號、API Key 或遠端編譯服務。完成必要資源快取後，可使用已準備好的離線執行環境。

## 專案介紹

Offline Coding Academy 是以繁體中文為主、面向零基礎學習者的純前端程式設計學習平台。結合課程、Monaco Editor、真實瀏覽器端執行環境及互動式資料結構圖解，讓學習者在同一個工作區理解概念、修改程式、觀察結果。

目前開發版為 **v0.5.4 演算法深化（待本機與正式站驗收）**；v0.5.1 Go 1.27.4 已由維護者測試並發布，原始碼公開；專案自身的正式開源授權尚待擁有者決定。第三方元件仍適用其各自授權。

## 功能特色

- 全站 381 堂課程、598 個語言範例（全站唯一課程 ID，非各語言課程數加總）。
- 九種已整合的可執行或預覽模式；C/C++ 與 Go 使用真實編譯器。v0.5.3 本機回歸 96 通過、2 略過；v0.5.4 待回歸驗收。
- 13 種語言／技術導覽、用途、職涯方向與各自課程順序；資料結構與演算法獨立入口。
- Linux Server 與 Git 為規劃入口，目前不提供執行環境。
- IDE 風格介面、可調整工作區比例與編輯器字體、高度、專注編輯模式。
- 標準輸入、輸出、編譯診斷及程式結束代碼（依執行環境而異）。
- 資料結構互動圖解、演算法步驟、部分課程練習及測資。
- 本機學習進度、草稿與介面偏好保存。
- PWA 離線支援、Clang 與 Go 手動下載／清除及進度、快取明細與獨立網站連線探測。
- 全站介面文字大小設定（Monaco 與 Terminal 維持獨立字體設定；SVG 圖解維持比例）。

## 語言支援

| 語言 | 執行環境 | 狀態 |
|---|---|---|
| HTML | Browser | 可預覽 |
| CSS | Browser | 可預覽 |
| JavaScript | QuickJS WASM | 可執行 |
| TypeScript | TypeScript Compiler + QuickJS | 可編譯及執行 |
| Python | Pyodide | 可執行 |
| PostgreSQL | PGlite | 可執行 |
| C | Clang 22 / WASI | C17 可編譯及執行 |
| C++ | Clang 22 / WASI | C++23 可編譯及執行 |
| Rust | — | 教學模式 |
| Go | Go 1.27.4 GC Compiler + Linker / js/wasm | 整合候選，待驗收（1.23.2 Lab 已初步驗證） |
| Java | — | 教學模式 |
| Kotlin | — | 教學模式 |
| MySQL | — | 教學模式 |

教學模式不會偽造編譯或執行結果。HTML/CSS 是瀏覽器預覽，不等同一般程式執行器。詳細限制見 [語言支援](docs/LANGUAGE-SUPPORT.md)。

## 課程內容

| 類別 | 主題示例 |
|---|---|
| 程式基礎 | 二進位、十六進位、變數、型別、運算子、條件、迴圈、函式、字串、除錯、stdin |
| 資料結構 | Array、Linked List、Stack、Queue、HashMap、HashSet、BST、Heap、Graph |
| 演算法 | Big-O、線性搜尋、二分搜尋、排序、雙指標、滑動視窗、BFS、DFS、遞迴、DP |
| C 專題 | main、printf、scanf、sizeof、多層指標、malloc/free、struct |
| C++ 專題 | iostream、vector、reference、RAII、unique_ptr、map、class |
| Go 專題 | Slice、Struct、Goroutine、Channel；共用課程含 stdin、泛型與排序 |
| 資料庫 | SQL、CRUD、JOIN、GROUP BY、Index、Transaction、ACID、鍵與正規化 |

## 技術架構

| 分類 | 技術 |
|---|---|
| 前端 | Vue 3、TypeScript 6、Vite、pnpm |
| 編輯器 | Monaco Editor |
| 執行環境 | QuickJS、TypeScript Compiler、Pyodide、PGlite、Clang 22、LLD、WASI、MemFS；Go GC Compiler / Linker（候選） |
| 背景執行 | Web Worker / WebAssembly |
| 視覺化與本機狀態 | SVG、LocalStorage |
| 離線 | PWA、Service Worker、Workbox、Cache Storage |
| 測試 | Vitest、Playwright |
| 部署 | GitHub Actions、GitHub Pages |

## 本機開發

已使用 Node.js 26.13.1、pnpm 12.23.0 進行開發；這不是最低版本保證。全新建置需要網路、Git、tar、完整 Go 1.27.4 工具鏈（開發及 CI 使用，訪客不需安裝）。Clang 自動 bootstrap 目前支援 Windows/Linux x64。

```bash
git clone https://github.com/NeedMoreCrack/offline-coding-academy.git
cd offline-coding-academy
pnpm install --frozen-lockfile
node scripts/prepare-clang-runtime.mjs --bootstrap
node scripts/prepare-go-runtime.mjs
node scripts/test-go-runtime.mjs
pnpm dev
```

開啟 http://localhost:5173 。已具備 `.clang-lab` 資源的開發者可重用它，不必重下載。一般網站訪客無須安裝上述工具。

```bash
pnpm build
pnpm preview
```

正式預覽：http://localhost:4173 。輸出位於 `dist/`，不支援 `file://` 直接開啟。完整說明見 [開發指南](docs/DEVELOPMENT.md)。

## 離線使用

1. 線上開啟正式網站或 production preview，等待 Service Worker 啟用，必要時重新整理。
2. 首次執行 C 或 C++，取得 Clang 大型資源。
3. 點擊「檢查離線狀態」，確認 MemFS、Sysroot 及任一完整 Clang/LLD 組合已快取。非同步寫入可能晚於執行結束，必要時再次檢查。
4. 中斷網路，普通重新整理網頁，再以新程式碼測試。

右上角「離線資源」可展開管理面板；Clang 可選擇一般版、相容版或兩組，下載後等待 Cache.put 完成，亦可清除本網站 Clang 二進位快取。Go 也可在此面板下載、取消、清除自己的二進位資源；大型 Go 資源不預快取。其餘既有語言仍由預快取管理。檢查按鈕本身只讀取快取。4/6 若為完整組合即可，不要求兩種編譯器變體都存在。瀏覽器可能清除網站資料，離線可用性不保證永久保留。詳見 [離線使用指南](docs/OFFLINE.md)。

## 測試狀態

正式驗收範圍為 Playwright Chromium 與 Firefox（主要對應 Chrome 與 Firefox），不加入 WebKit。v0.5.0 已由使用者完成 Vitest 8 通過、Playwright 32 通過／2 略過／0 失敗，並驗證正式站斷網偵測。

v0.5.1 候選版：舊 Go 1.23.2 Lab 已有 9/9 瀏覽器測試回報；新整合介接層在 1.23.2 Node WASM 暫存環境 9/9 通過。Go 1.27.4、Vue/Vite 完整建置及雙瀏覽器新測試尚未執行，不得視為已發布。

v0.4.2 本機驗收（2026-11-29）：Vitest 5 通過；Playwright 26 通過、2 略過、0 失敗。Chromium 14/14，Firefox 12 通過、2 略過。已驗證 C/C++ 編譯、標準輸入、錯誤診斷、逾時及離線按鈕；Chromium 離線編譯與 Python 離線執行通過。Firefox C/C++ 正式網站斷網實測成功（v0.4.1），兩項 Firefox 離線自動化案例仍略過。v0.4.2 正式網站已確認 C/C++ 執行與快取明細。

```bash
pnpm exec playwright install chromium firefox
node scripts/test-go-runtime.mjs
pnpm exec vitest run
pnpm exec playwright test e2e/go.spec.ts
pnpm exec playwright test
pnpm audit
```

既有 PGlite 建置警告尚待處理；先前的 audit 結果不能代替本次或未來的安全檢查。詳見 [測試指南](docs/TESTING.md)。

## 專案結構（主要檔案）

```text
offline-coding-academy/
├── .github/workflows/        # GitHub Pages 部署
├── docs/                    # 開發與技術文件
├── e2e/                     # Playwright 測試
├── public/runtimes/         # 建置生成資源，不納入 Git
├── scripts/                 # Runtime 準備腳本
├── src/
│   ├── components/          # 編輯器與視覺化
│   ├── courses/data.json     # 課程與範例
│   ├── runtimes/            # 執行器與診斷
│   ├── __tests__/
│   └── App.vue
├── tools/clang-runtime/     # 上游修補與 Worker
├── tools/clang-lab/         # 歷史實驗環境
├── vite.config.ts
├── pnpm-lock.yaml
├── CHANGELOG.md
├── THIRD_PARTY_NOTICES.md
└── README.md
```

## 文件與開發規劃

- [版本紀錄](CHANGELOG.md)
- [架構說明](docs/ARCHITECTURE.md)
- [開發指南](docs/DEVELOPMENT.md)
- [Clang Runtime](docs/CLANG-RUNTIME.md)
- [開發路線](docs/ROADMAP.md)
- [Go Runtime](docs/GO-RUNTIME.md)
- [Go / Rust 編譯器研究](docs/COMPILER-RESEARCH.md)
- [v0.5.0 驗收指南](docs/V0.5.0-VALIDATION.md)
- [貢獻指南](CONTRIBUTING.md)
- [安全性說明](SECURITY.md)
- [第三方授權聲明](THIRD_PARTY_NOTICES.md)

Go 候選版驗收後，下一階段優先研究 Rust 真實離線編譯能力及語言專屬教材；Java、Kotlin、MySQL 尚未整合。現有執行器不支援完整原生 OS API，也不構成完整安全沙箱，請僅執行可信程式碼。

## 授權

本專案自身授權尚未正式指定，不因 GitHub Repository 公開而自動授予一般重新散布或修改權利。第三方授權及來源取得方式請參閱 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。完整第三方授權稽核仍待完成。

### v0.5.2.3 教材
Java 43、Rust 36、Kotlin 36 堂。三者仍為教學模式，需本機工具鏈執行。新增 Java/Kotlin 範例原生測試 60/60；Rust 26 個新增範例尚未編譯驗證。

### v0.5.2.4 SQL
PostgreSQL、MySQL 各 43 堂。PostgreSQL 使用 PGlite，每次重建；MySQL 8.0+ 為本機教學模式。並行隔離、鎖需兩個連線實測。SQLite 共通語法煙霧測試 26 項通過，非 PostgreSQL/MySQL 實測。

### v0.5.3 資料結構
33 堂，32 種教學模型。新增操作歷史、播放速度、自訂資料及平衡樹插入旋轉、多路樹分裂。詳細限制見 docs/DATA-STRUCTURES.md。

### v0.5.4 演算法
52 堂、八大分類，獨立 TypeScript 步進模型，支援自訂圖形、字串與數值輸入。限制與操作方式見 [演算法文件](docs/ALGORITHMS.md)。
