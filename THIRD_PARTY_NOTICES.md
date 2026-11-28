# 第三方授權與來源聲明

適用於 v0.5.1 整合候選版。此文件為授權索引及稽核待辦，**不是完整的第三方授權集合或 SBOM，亦非已完成合規的證明**。專案自有原始碼的授權由擁有者另行決定；不得以專案授權取代下列元件原始條款。

## 主要元件及來源

| 元件 | 授權資訊／需核對項目 | 上游來源 |
|---|---|---|
| Vue、Monaco Editor、Vite 等前端套件 | 以實際安裝版本附帶 LICENSE / NOTICE 為準 | [Vue](https://github.com/vuejs/core)、[Monaco](https://github.com/microsoft/monaco-editor)、[Vite](https://github.com/vitejs/vite) |
| TypeScript 6.0.3 | Apache-2.0；保留標準庫及第三方聲明 | [TypeScript](https://github.com/microsoft/TypeScript) |
| QuickJS Emscripten 0.32.0 | 核對封裝套件、QuickJS 及 WASM 內含元件的授權 | [quickjs-emscripten](https://github.com/justjake/quickjs-emscripten) |
| Pyodide 314.0.8 | MPL-2.0；CPython、標準庫及內含元件各有授權，須核對對應來源及散布義務 | [Pyodide](https://github.com/pyodide/pyodide) |
| PGlite 0.6.1 | Apache-2.0 / PostgreSQL License；核對內含 PostgreSQL 與其他元件 | [PGlite](https://github.com/electric-sql/pglite) |
| wasm-clang-runtime v0.1.0 | 上游 Apache-2.0 聲明；內含 LLVM 等其他授權 | [固定版本原始碼](https://github.com/cppstudio-io/wasm-clang-runtime/tree/v0.1.0)、[Release](https://github.com/cppstudio-io/wasm-clang-runtime/releases/tag/v0.1.0) |
| Clang、LLD、LLVM、libc++、compiler-rt | LLVM 專案以 Apache-2.0 with LLVM Exceptions 為主要授權，具體檔案及內含第三方內容須逐項核對 | [LLVM](https://github.com/llvm/llvm-project) |
| WASI SDK 33、wasi-libc、Sysroot | 核對 SDK 及實際發布 sysroot 的各項授權與來源，不能視為單一授權 | [WASI SDK 33](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-33)、[wasi-libc](https://github.com/WebAssembly/wasi-libc) |
| MemFS、stb_sprintf | 依固定上游版本原始碼檔頭及附帶聲明核對 | [Runtime 原始碼](https://github.com/cppstudio-io/wasm-clang-runtime/tree/v0.1.0/src) |

| Go 1.27.4（候選） | Go 上游 BSD-style LICENSE 與 PATENTS；實際標準庫、工具鏈內含第三方內容須逐項核對 | [Go 原始碼](https://github.com/golang/go/tree/go1.27.4)、[官方授權](https://go.dev/LICENSE) |

其他直接及間接 npm 依賴以 `package.json`、`pnpm-lock.yaml` 與各套件實際授權文件為準。

## Clang 修改與發布資源

上游 shared.js 保留其原始著作權及授權檔頭。此專案的修改包含 C/C++ 編譯與連結分離、模組匯出及 Worker 介接；修改內容位於 `tools/clang-runtime/upstream-patch.json`、`tools/clang-runtime/worker.js` 及 `scripts/prepare-clang-runtime.mjs`。

建置腳本將上游 LICENSE、LICENSE.llvm、NOTICE 複製為 `public/runtimes/clang-v1/` 下的 `LICENSE.txt`、`LICENSE.llvm.txt`、`NOTICE.txt`，並產生 `MODIFICATIONS.txt`。這些檔案隨正式網站發布。`tools/clang-runtime/LICENSE.upstream.txt` 保留於原始碼中。

## 尚待完成的稽核

- 產生直接及間接依賴的完整版本、授權與來源清單。
- 核對所有發布 WASM、Python 標準庫、Sysroot、LLVM、libc++、wasi-libc、compiler-rt、stb、MemFS 的對應原始碼與完整聲明。
- 依適用授權提供必要的授權全文、著作權、修改說明及對應來源取得方式；僅列出 GitHub 連結未必足夠。
- 確認發布產物 `dist/` 包含所需的聲明；不要刪除已存在的上游 LICENSE 或 NOTICE。
- 由專案擁有者確認自有原始碼授權及著作權標示。

目前準備腳本只涵蓋部分授權資料，公開部署已存在不代表稽核完成。應優先補足上述事項。

## Go WASM 資源

候選準備腳本 `scripts/prepare-go-runtime.mjs` 使用固定 Go 1.27.4 完整工具鏈建置 `cmd/compile`、`cmd/link` 及標準函式庫封存檔；原版 `wasm_exec.js` 由同版本 GOROOT 複製。`public/runtimes/go-1.27.4/assets/LICENSE`、`PATENTS` 隨站點產物發布。舊 1.23.2 Lab 的授權檔仍保留於 `tools/go-runtime/go1.23.2/`。

新候選版尚未實際產生目標二進位、完成內含第三方元件稽核或驗證正式發布產物；不能將此索引視為完整散布合規證明。
