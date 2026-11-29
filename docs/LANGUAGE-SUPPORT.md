# 語言支援與限制

| 語言 | 執行方式 | 限制 |
|---|---|---|
| HTML / CSS | sandbox iframe 預覽 | 不作一般 JS 執行環境 |
| JavaScript | QuickJS WASM | 非完整瀏覽器 DOM 或 Node.js |
| TypeScript | 編譯後交由 QuickJS | 非任意 npm 專案、非 Node.js |
| Python | Pyodide | 基礎 Python / 標準庫；未提供 pip 或第三方套件管理 UI；JS bridge 非完整安全沙箱 |
| PostgreSQL | PGlite | 瀏覽器內資料庫；目前每次執行重新建立記憶體 DB，不是遠端資料庫 |
| C | Clang 22 / WASI、C17 | 單檔、標準輸入輸出、基礎記憶體操作；非原生 OS API |
| C++ | Clang 22 / WASI、C++23 | 單檔、基本 STL；NoEH 相關限制，例外處理未完整驗證 |
| Go | Go 1.27.4 GC Compiler + Linker，js/wasm | 單檔、部分標準函式庫；不支援任意 Go Modules、cgo、原生 OS API |
| Rust、Java、Kotlin、MySQL | 教學模式 | 尚未提供真實執行器 |

C17 `__STDC_VERSION__` = 201710、C++23 `__cplusplus` = 202302 已驗證。這不代表完整標準庫與所有標準特性皆通過測試。使用可信程式碼；不支援任意本機檔案、原生系統 API 或完整多檔案專案建置。新增語言應使用真實執行器並完成授權及離線驗收，否則維持教學模式。

Go 1.23.2 Lab 已初步驗證 fmt、stdin、Slice、Map、Pointer、Struct、Generics、Goroutine、Channel、JSON。1.27.4 已由維護者完成 Node 9/9 與雙引擎 Go E2E 20/20，並回報正式部署正常。v0.5.2 仍待回歸驗收。驗收範圍為 Chromium 與 Firefox；不保證其他瀏覽器。Go 的 syscall/js 可接觸 Worker 的 JavaScript API，不是完整安全沙箱。
