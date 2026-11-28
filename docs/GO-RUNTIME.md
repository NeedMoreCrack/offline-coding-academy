# Go Runtime — v0.5.1 整合候選

## 版本與驗收邊界

舊 Go 1.23.2 Lab 已在 Windows 建置，使用者回報 9/9 瀏覽器案例及 62/62 二進位資源快取成功。正式站候選選用 Go 1.27.4（2026-11-10，包含編譯器及 linker 安全修正；[官方發布紀錄](https://go.dev/doc/devel/release)）。**1.27.4 尚未在製作環境實際建置或執行**：網路 DNS 無法連至 go.dev / npm registry。新介接層使用 1.23.2 暫存副本的 Node WASM 測試 9/9；此結果不是新版工具鏈或瀏覽器測試。

## Windows 準備

從 https://go.dev/dl/ 安裝完整 Go 1.27.4 Windows amd64 發行版（若已有舊版，依官方安裝程序升級，重新開啟 PowerShell）。一般網站訪客不需要 Go。工具鏈自動下載可能缺少 wasm_exec.js，準備腳本會拒絕混用其他版本。舊 Lab 不受修改。

```powershell
go version
node scripts/prepare-go-runtime.mjs
node scripts/test-go-runtime.mjs
npm pkg set version=0.5.1
pnpm build
pnpm exec vitest run
pnpm exec playwright test e2e/go.spec.ts
pnpm exec playwright test
```

若 `wasm_exec.js` 找不到，檢查 `go env GOROOT`，確認完整發行版已安裝且 PATH 正確。不得將 Go 1.23.2 介接檔拿來搭配 1.27.4。`--force` 會重建資源；一般 build 會先檢查已有 manifest、二進位大小與 SHA-256 並重用。生成的 `public/runtimes/` 不提交 Git。CI 固定 Go 版本並在部署前執行 Node 9 項測試。

## Runtime

1. Worker 讀取資源 manifest，從版本化、內容雜湊 URL 下載或使用已快取二進位；檢查大小、SHA-256、WASM 檔頭。
2. 記憶體 FS 放置單一 main.go、預編譯套件與 importcfg。
3. 透過同版本 wasm_exec.js 執行官方 `cmd/compile`、`cmd/link`，產生 main.wasm。
4. 驗證並執行產物，傳回 stdout、stderr、退出代碼及階段。初始化、編譯、連結限 300 秒；執行限 5 秒；輸出上限 1 MiB。使用者可停止 Worker。

僅提供預選標準函式庫及其相依套件（fmt、os、bufio、strings、sort、slices、maps、math、strconv、encoding/json、sync、time、runtime、errors、bytes、io）。套件實際數量與容量由 1.27.4 生成 manifest 確定。未支援任意第三方 Go Modules、多檔案、cgo、完整原生 OS API；goroutine 不代表原生多核心。Go 的 syscall/js 可接觸 Worker JS API，並非安全沙箱。

## 發布門檻

- 目標版 Node 九項全部通過；完整 Vue 型別檢查、Vite Build 與 Vitest 通過。
- Playwright Chromium / Firefox 的 Go 九項執行與離線資源案例通過，完整舊功能回歸。Firefox 若模擬離線不支援，記錄原因並手動驗收。
- Preview 中準備 Go 資源，停止 preview 伺服器後普通 F5，修改程式並執行；正式站部署後實體斷網重測。
- 驗證首次開站不下載 Go 大型二進位，清除 Go 不影響 Clang、核心快取；核對 `dist/` 大小與上游授權文件。
- 目標工具鏈及第三方授權／安全稽核尚未完成，暫勿合併至 main 或公開宣稱 Go 1.27.4 已支援。
