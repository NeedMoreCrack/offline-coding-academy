# 開發與部署指南

## 已測試環境

Node.js 26.13.1、pnpm 12.23.0、TypeScript 6.0.3、Monaco 0.58.0、QuickJS Emscripten 0.32.0、Pyodide 314.0.8、PGlite 0.6.1。v0.4.2 的 Playwright 報告顯示 Vite 建置成功、Vitest 4.1.12 通過。版本為實測或既有專案設定，不是最低需求。

## 首次建置

安裝 Node.js、Git、pnpm、tar 及完整 Go 1.27.4 發行版（[官方下載](https://go.dev/dl/)）；Clang bootstrap 自動建置目前限定 Windows/Linux x64。

```bash
pnpm install --frozen-lockfile
node scripts/prepare-clang-runtime.mjs --bootstrap
node scripts/prepare-go-runtime.mjs
node scripts/test-go-runtime.mjs
pnpm dev
```

若已保留完整 `.clang-lab`，可執行 `node scripts/prepare-clang-runtime.mjs` 重用資源。不要重新執行舊實驗腳本覆蓋已準備資料。

```bash
pnpm build
pnpm preview
```

正式產物在 `dist/`，透過 HTTP(S) 提供服務。dev 預設 5173，preview 預設 4173。Service Worker 的驗證使用正式建置而非 dev。

## CI/CD

GitHub Actions 的既有 Pages 流程呼叫 `pnpm build`；在 `CI=true` 時準備腳本會自動 bootstrap 缺少的 Clang 資源。發布到 GitHub Pages 的子路徑，Vite 使用相對 base (`./`)。v0.5.0 已成功部署。v0.5.1 候選 workflow 新增 setup-go@v5 固定 1.27.4 並在上傳產物前執行 Go Node WASM 驗收。新環境仍需要網路下載工具鏈及依賴。

不要提交 `node_modules/`、`dist/`、`.clang-lab/`、`.go-lab/`、自動生成的 `public/runtimes/`、自動生成的 `public/licenses/`、測試報告及暫存資源。手動維護的授權檔須保留。

## Git 工作流程

```bash
git switch main
git pull --ff-only origin main
git switch -c feature/v0.5
```

功能完成後先跑完整測試，使用 PR 或 fast-forward 合併。不要將 `git checkout origin/main` 當成本機分支切換。發布版本時同步 README、CHANGELOG、畫面版本與 package.json；本次增量更新不覆蓋 package.json，驗收時執行 `npm pkg set version=0.5.1`。

## 文件維護

每次功能修改同步更新相關 docs 與 CHANGELOG 的 Unreleased 區塊，發布時整理成版本區塊。歷史 UPDATE 文件可移入 `docs/archive/`，不要將舊操作指令當作目前安裝指南。

Go 完整安裝版必須包含與工具鏈版本一致的 `lib/wasm/wasm_exec.js`（或 `misc/wasm/wasm_exec.js`）。若自動下載的工具鏈缺少檔案，請安裝完整版本，不得使用其他版本的介接檔。詳見 [Go Runtime](GO-RUNTIME.md)。
