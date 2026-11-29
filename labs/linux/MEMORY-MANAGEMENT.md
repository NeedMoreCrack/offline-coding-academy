# v0.5.5.2 — Linux VM 生命週期

## 修改範圍

- 每個 VM 使用 dedicated classic Web Worker (`site/vm-worker.js`)，以 v86 upstream worker example 為 API 參考；xterm 保留在 UI thread。序列埠以最多 512 bytes / 8ms 批次傳輸。
- Stop、reset、開機失敗、pagehide 都終止 Worker，解除輸入訂閱與舊訊息處理；保留 bounded diagnostics（64 KiB）和失敗時的有限 terminal 輸出。正常停止會 dispose terminal，下一次建立全新 guest。不依賴 `destroy()` 完成或強制 GC。
- 只允許 256/512 MiB。關鍵 init 失敗和 initramfs 寫入錯誤提前停止，完整且符合身份的 ready 行才允許輸入。
- 新 guestRevision=2、兩個 Lab 快取升至 v2、清除舊 v1 Lab 快取；不清主站 Cache Storage。這是刻意不相容的升級，必須重新下載。請只開一個 Lab 分頁。
- Benchmark schema 2；增加 private committed bytes、停止後 30/60s、可選 30 次重置、headed、有效 visibility 判定及每配置獨立瀏覽器程序。

## 升級步驟

1. 保持 `feature/v0.5.5`；先提交原本 Benchmark（如尚未保存，僅 git add 對應原始碼，不 add `.work` 或 runtime）。解壓更新 ZIP 至專案根目錄。若有自訂修改，先比較 diff。
2. 關閉 Lab 分頁，Ctrl+C 停止 Lab server。Docker Desktop Linux Engine 須正常。重新準備 Guest，建議沿用上次已成功開機的 BIOS commit：

```powershell
$env:OCA_V86_BIOS_COMMIT = '3d290f2fcdde31e41a70374fc87fc6ba19bc6849'
node labs/linux/prepare.mjs
(Get-Content labs/linux/site/runtime/manifest.json -Raw | ConvertFrom-Json).guestRevision
```

預期 guestRevision 為 2。此 commit 只是沿用已實測組合，尚未證明與 npm build 同源；APK 可能因 repository 更新而變動。若準備失敗，不能用舊 v1 manifest 假裝 v2。

3. `node labs/linux/serve.mjs`，開啟 http://127.0.0.1:4185/。舊 SW 可能先顯示舊 shell；保持連線，重新整理，直到頁首 v0.5.5.2。如果仍顯示舊版，DevTools Application / Service Workers（Firefox 可用 about:debugging）僅解除此 origin 的 SW 並清除此 Lab 的 cache，再重載。不要清主站或日常瀏覽器全部資料。
4. 點下載並驗證、啟動 256 MiB、執行 `uname -a`、`id`、`git --version`；停止，再啟動、重置。試 512 MiB 和 root 模式。另開 PowerShell 跑測試：

```powershell
node --test labs/linux/image-manifest.test.mjs labs/linux/benchmark-metrics.test.mjs labs/linux/boot-state.test.mjs labs/linux/worker-lifecycle.test.mjs
node labs/linux/smoke.mjs chromium
node labs/linux/smoke.mjs firefox
node labs/linux/benchmark.mjs chromium --resets=10
node labs/linux/benchmark.mjs firefox --resets=10
```

通過後再逐一執行 `node labs/linux/benchmark.mjs chromium --resets=30 --headed=1` 及 Firefox 對應指令。提交新的 JSON 供分析；不要提交生成資源或 `.work`。

## 驗收與限制

本更新在交付端執行 Node 單元測試（含 mock Worker/UI）及語法檢查，不代表真實 v86 0.5.473 在 Chromium/Firefox Worker 內開機已驗證。上游範例：https://raw.githubusercontent.com/copy/v86/master/examples/worker.js 。Worker 終止是明確生命週期界線，不保證 OS Working Set 立即下降，不是完整安全沙箱；仍需兩瀏覽器真實 smoke、效能及安全/授權驗收。正式 Vue 網站未修改，不需更新 package.json。若新版 smoke 失敗，保留 LOG，透過已保存的 Git commit 回退；回退後需重製相容的 v1 Guest 並重新快取。
