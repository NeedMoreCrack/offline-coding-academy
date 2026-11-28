# Offline Coding Academy v0.4.1 增量更新

以已交付 v0.4 的 Vue 專案為基礎。先備份目前分支及 `.clang-lab`，**不要重新執行舊版 prepare-clang-lab.ps1**，以免覆蓋手動修補。此包不包含 README.md、LICENSE、package.json、lockfile、workspace 設定、.gitignore 或 GitHub Actions，因此不會覆蓋這些本機檔案。若曾自行修改同名 src 檔案，請先比較差異。

## 1. Windows 已完成 Clang Lab 的使用者

解壓縮覆蓋至專案根目錄 `D:\offline-coding-academy`。保留 `.clang-lab/upstream`、`.clang-lab/site`、`node_modules`。

```powershell
node scripts/prepare-clang-runtime.mjs
pnpm dev
```

第一個指令由已下載並測試成功的資源產生 `public/runtimes/clang-v1/`。`pnpm dev` 也會自動執行準備流程。此路徑不需要重新下載大型編譯器。選擇 C 或 C++，按執行。

## 2. 全新 Clone / 缺少資源時（開發者）

```powershell
pnpm install --frozen-lockfile
node scripts/prepare-clang-runtime.mjs --bootstrap
pnpm dev
```

bootstrap 需要網路、Git、tar、Node，支援 Windows/Linux x64 自動建置 MemFS。上游固定標籤 v0.1.0、來源文字 SHA256 比對、二進位檔大小及檔頭檢查、發布者提供 digest 時驗證新下載檔案。已存在的本機資源不是重新下載，也未固定所有發布資源的 SHA256；正式公開前應補齊完整雜湊清單。原始碼或版本不符會停止，不會默默套用不同版本。WASI SDK 33 僅在缺少 memfs 時下載；一般網站訪客不需要它。

## 3. 正式建置及測試

停止 5173/4173 預覽伺服器後執行：

```powershell
pnpm build
pnpm exec vitest run
pnpm exec playwright test e2e/clang.spec.ts --project=chromium
pnpm exec playwright test
```

Playwright 會自行啟動 preview 並建置。新測試尚未實際跑過，請保存報告。離線測試先等待 Service Worker 控制頁面、線上執行一次 C 或 C++，待資源快取完成，再以瀏覽器 Offline 模式重整並重新編譯。一般使用者不需要 Node、GCC、Clang、WASI SDK 或遠端編譯服務。

## 4. GitHub Actions

`prepare-runtimes.mjs` 在 `CI=true` 時自動傳入 `--bootstrap`，原本的 `pnpm build` 流程會下載缺少的固定版本資源並編譯 memfs。這段在 Linux CI 尚未實跑。可先在 feature 分支進行 CI build，不要部署到公開 Pages，直到測試及授權確認完成。若想手動顯示此階段，可在 `pnpm build` 之前增加 `node scripts/prepare-clang-runtime.mjs --bootstrap`；不是必要設定。

`.gitignore` 請確認存在：

```gitignore
/.clang-lab/
/public/runtimes/
/public/licenses/
```

不要提交 `node_modules`、生成資源或 WASI SDK。此次維持 package.json 及 lockfile，畫面顯示 v0.4.1；待驗收後再自行更新 README、package version 與 Git tag。

## 5. 第三方來源與授權

- https://github.com/cppstudio-io/wasm-clang-runtime/tree/v0.1.0
- https://github.com/cppstudio-io/wasm-clang-runtime/releases/tag/v0.1.0
- https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-33

`tools/clang-runtime/upstream-patch.json` 包含上游 `shared.js` 的兩個方法之差異，來源 `wasm-clang-runtime` v0.1.0（原 `shared.js` 的著作權：2020 WebAssembly Community Group participants，Apache-2.0；保留其檔頭，並加入修改說明）。準備腳本將上游 LICENSE、LICENSE.llvm、NOTICE 複製到靜態發布目錄，並附 MODIFICATIONS.txt。此舉不等同完整授權稽核；公開散布之前仍須核對 LLVM、libc++、wasi-libc、compiler-rt、stb、memfs 與 sysroot 中的第三方授權/聲明及相容性，補充 THIRD_PARTY_NOTICES.md。先使用本機與獨立開發分支測試。

詳見 `docs/CHANGELOG-v0.4.1.md`。
