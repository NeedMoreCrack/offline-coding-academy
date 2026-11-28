# Clang WASM Runtime

使用 wasm-clang-runtime v0.1.0、Clang 22 / LLD、WASI Sysroot 及 MemFS。WASI SDK 33 僅用於開發／CI 建置 MemFS；網站訪客不需安裝原生 Clang。

```mermaid
flowchart TD
 A[Monaco Editor] --> B[Web Worker]
 B --> C[MemFS + Sysroot]
 C --> D[Clang: C17 or C++23]
 D --> E[LLD]
 E --> F[WASM execution]
 F --> G[Terminal]
```

C 使用 `-x c -std=c17`，排除 C++ 標頭路徑及 libc++ / libc++abi；C++ 使用 `-x c++ -std=c++23`。每次執行建立 Worker 與虛擬檔案系統。輸出清除 ANSI 並限制長度，保留詳細編譯資訊。初始化及編譯連結 120 秒、使用者程式執行 5 秒；不是完整資源隔離或安全沙箱。

`node scripts/prepare-clang-runtime.mjs --bootstrap` 會取得固定上游標籤、檢查來源文字 SHA256、資源大小與 WASM 檔頭，依需要下載 WASI SDK 編譯 memfs，套用修補並生成 `public/runtimes/clang-v1/`。下載的 Release 資源在提供 digest 時驗證 SHA256；既有資源與所有發行檔尚未建立完整固定雜湊清單。

原始碼修補位於 `tools/clang-runtime/upstream-patch.json`；Worker 位於 `tools/clang-runtime/worker.js`。一般與相容版資源依 WebAssembly 功能探測選用。

獨立 Clang Lab 為歷史實驗用途，不是現行一般開發流程。過去遇到缺少 memfs、無副檔名 WASM 被 Vite 當 JS、C 模式誤用 C++、簡體提示等問題，正式整合已處理。C++ 例外處理、完整多檔案及原生 OS API 尚未完整支援。授權請見根目錄第三方聲明。
