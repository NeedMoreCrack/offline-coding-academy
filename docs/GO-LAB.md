# Go WASM Lab（v0.5.1 開發實驗）

## 目的

使用 Go 官方 GC compiler 與 linker 編譯為 `js/wasm`，在 Web Worker 內使用記憶體檔案系統，將使用者輸入的單檔 Go 程式編譯為真正的 WebAssembly，然後執行。沒有遠端編譯服務；Node 靜態伺服器只提供檔案。

本實驗不修改正式網站、不新增 npm 相依套件、不改變 v0.5.0 的版本號。Go 仍是正式網站的教學模式。

## 準備（Windows PowerShell）

需要 Node.js（既有專案環境）及 Go 1.21 以上的啟動工具鏈，並使用 Go 官方的工具鏈選擇機制取得固定 `go1.23.2`。若未安裝 Go，請由 https://go.dev/dl/ 安裝。首次取得指定工具鏈可能需要網路。1.23.2 是本次實驗環境已驗證的版本，不是建議上線版本；正式整合前需要評估仍受維護的 Go 版本、安全更新與授權。

```powershell
cd D:\offline-coding-academy
git switch main
git pull --ff-only origin main
git switch -c feature/v0.5.1
# 解壓縮增量包至根目錄
go version
node scripts/prepare-go-lab.mjs
node scripts/test-go-lab.mjs
node scripts/serve-go-lab.mjs
```

若分支已建立，使用 `git switch feature/v0.5.1`。若 PowerShell 找不到 go，先確認安裝與 PATH。腳本固定版本，不接受任意工具鏈替換，以免混用 WASM glue 與函式庫。首度編譯 GC 與 linker 可能耗時，Go build cache 可加速後續建置。若失敗，保留完整輸出。

將 `/.go-lab/` 加入 `.gitignore`，不要提交產生的二進位檔。開啟 http://127.0.0.1:5175/ （與正式網站及 Clang Lab 不同 origin）。

## 驗收

1. 點擊「編譯並執行」；預設 Hello Go!，結束代碼 0，並顯示產生的 WASM 大小。
2. 點擊「準備離線資源」，等待 62/62（Go 1.23.2 實測套件數）及 Service Worker 已控制頁面。可點擊檢查快取。首次下載為 localhost 靜態檔案，不耗用 GitHub Pages 流量。
3. 點擊「執行全部驗收」，取得九項測試報告。
4. 驗證離線：停止本機靜態伺服器（Ctrl+C），而不是僅拔網路線；普通 F5 重新整理原本頁面，再執行全部驗收。需要測試實際瀏覽器 Cache Storage 及 Service Worker。
5. 點擊「複製驗收報告」，提供 Chromium / Firefox 兩個瀏覽器的結果。若離線重載失敗，先恢復伺服器，不必清除其他網站資料。

測試涵蓋 fmt、stdin、Slice、Map、Pointer、Struct、Generics、Goroutine、Channel、JSON、編譯錯誤、非零退出與無限迴圈。執行全部驗收時，每次建立新 Worker；準備/編譯/連結上限 120 秒，程式階段上限 5 秒（瀏覽器驗證待完成）。

## 架構

- 建置：`GOOS=js GOARCH=wasm CGO_ENABLED=0 go build cmd/compile` 與 `cmd/link`；`go list -export -deps` 取得所需目標套件封存檔，生成 manifest。
- 編譯：`compile -p main -importcfg /work/importcfg -o /work/main.a /work/main.go`。
- 連結：`link -importcfg /work/importcfg -o /work/main.wasm /work/main.a`。
- 執行：`WebAssembly.validate` 檢查輸出，使用相同 Go SDK 的 `wasm_exec.js` 執行。
- 離線：獨立 Cache Storage `oca-go-lab-v1`；明確等待 `cache.put` 完成；Service Worker 快取靜態介面；工具載入優先讀本地快取。
- 若重新建置實驗室，且曾使用舊版 Lab，請清除該實驗室 origin 的 Cache Storage / Service Worker 再測試，避免混用測試資源。

## 限制與授權

單檔 `package main`；僅提供所選標準函式庫與傳遞依賴，並非完整 `go build`、Go Modules、Cgo、任意原生系統 API。Goroutine 不等於真正的多執行緒。此實驗不是可信任程式碼隔離沙箱，`syscall/js` 可能接觸 Worker 內的瀏覽器 API；僅在獨立 localhost origin 執行可信任程式。輸出上限 1 MiB，記憶體檔案單檔上限 128 MiB，並非全域 RAM 限制。

Go 工具鏈及 `wasm_exec.js` 使用 Go 上游授權，準備腳本複製 SDK 的 LICENSE 與 PATENTS（若存在）；完整相依套件、散布及安全稽核尚未完成。正式發布前需完成稽核與更新受維護的工具鏈。

參考：
- https://github.com/ccbrown/wasm-go-playground （原始方案 import 有限）
- https://github.com/progrium/wasm-go-playground （Go 1.21.1、部分標準函式庫）
- https://github.com/Yeicor/static-go-playground （已封存，僅供技術參考）
- https://go.dev/dl/

本實驗的檔案系統與介接程式為本次獨立實作，未直接複製上述 playground 的前端或編譯資源。詳細 Node 實測結果見 GO-LAB-VALIDATION.md。
