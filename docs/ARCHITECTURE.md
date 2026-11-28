# 系統架構

純前端 Vue 3 / TypeScript / Vite 靜態站點，不使用遠端編譯 API。Monaco 提供程式碼編輯；課程與範例位於 `src/courses/data.json`；資料結構與演算法由 Vue 元件及 SVG 呈現。

```mermaid
flowchart TD
 A[Vue App / Monaco] --> B[HTML CSS preview]
 A --> C[execute.worker.ts]
 A --> D[Clang worker.js]
 A --> K[Go worker.js - candidate]
 K --> L[Go compiler / linker / MemFS]
 L --> G
 C --> E[QuickJS / TS / Pyodide / PGlite]
 D --> F[Clang / LLD / MemFS / WASI]
 E --> G[Terminal / query result]
 F --> G
 A --> H[LocalStorage]
 I[Service Worker / Workbox] --> J[Cache Storage]
```

目前由 App.vue 協調執行、逾時及結果呈現；並非已完成獨立 Runtime Manager 或 OfflineResourceManager 服務層。Clang 使用獨立 module Worker，其他執行環境使用既有 Worker，HTML/CSS 由 iframe 預覽。學習進度、草稿及偏好保存在本機。大型 Clang 與 Go 候選資源採按需快取，其餘依現有 Workbox precache 規則準備。

開發／CI 階段使用 Node、pnpm 及準備腳本產出靜態執行資源；一般使用者僅需相容瀏覽器。Worker 與 WASM 不是完整安全沙箱。

## v0.5.0 共用服務

`src/composables/useNetworkStatus.ts` 管理連線探測與生命周期，`src/services/offlineResourceManager.ts` 管理 Clang 資源清單、組合配對、快取寫入及限定範圍清除。`public/network-check.txt` 是不預快取的同源探測檔。Vue UI 透過獨立狀態顯示網路與快取，不修改既有執行器。介面字體設定使用 rem，Monaco 和 Terminal 字體獨立。

## v0.5.1 Go 候選層

`src/services/goResources.ts` 透過同源靜態模組連接 Go 資源服務；`tools/go-runtime/integration` 包含 Worker、真實 Go runner、MemFS 與資源驗證。`prepare-go-runtime.mjs` 使用固定官方工具鏈編譯 compile/link WASM 與預編譯套件，產生版本化 manifest。資源 URL 帶內容 SHA-256，Go Cache Storage 與 Clang、Workbox 預快取分離。原有 C/C++、Python 等編譯器本體不變。
