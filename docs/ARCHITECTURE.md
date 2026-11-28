# 系統架構

純前端 Vue 3 / TypeScript / Vite 靜態站點，不使用遠端編譯 API。Monaco 提供程式碼編輯；課程與範例位於 `src/courses/data.json`；資料結構與演算法由 Vue 元件及 SVG 呈現。

```mermaid
flowchart TD
 A[Vue App / Monaco] --> B[HTML CSS preview]
 A --> C[execute.worker.ts]
 A --> D[Clang worker.js]
 C --> E[QuickJS / TS / Pyodide / PGlite]
 D --> F[Clang / LLD / MemFS / WASI]
 E --> G[Terminal / query result]
 F --> G
 A --> H[LocalStorage]
 I[Service Worker / Workbox] --> J[Cache Storage]
```

目前由 App.vue 協調執行、逾時及結果呈現；並非已完成獨立 Runtime Manager 或 OfflineResourceManager 服務層。Clang 使用獨立 module Worker，其他執行環境使用既有 Worker，HTML/CSS 由 iframe 預覽。學習進度、草稿及偏好保存在本機。大型 Clang 資源採按需快取，其餘依現有 Workbox precache 規則準備。

開發／CI 階段使用 Node、pnpm 及準備腳本產出靜態執行資源；一般使用者僅需相容瀏覽器。Worker 與 WASM 不是完整安全沙箱。
