# v0.5.5.3 — Worker stability and diagnostics

基準：v0.5.5.2。Chromium 第 9 次 reset 逾時，serialTail 空白；Firefox 完成 10 次。原因尚未確定，這不是已證實的修復。

- 保留 Dedicated Worker、Guest revision 2、Runtime cache v2、256/512 MiB。沒有修改 Guest 或二進位檔，不必 prepare。
- 新 Worker 回報 worker-script-loaded 後才送 boot；每個 session 只送一次，舊 session 回呼忽略。終止時解除 handler 並 terminate。
- 追蹤 checking-cache、loading-terminal、worker-created、worker-script-loaded、boot-dispatched、worker-boot-received、v86-library-loaded、runtime-loaded（emulator-ready）、emulator-run-requested、emulator-started（run 呼叫完成）、first-serial、guest-ready。emulator-started 並不證明 guest 已開始執行。
- 開機總期限 120 秒；階段期限 45 秒，emulator/serial 階段 90 秒，但不得超過總期限。失敗保留 failedStage、事件及 serial，停止 Worker，不自動重試。事件最多 80 筆。
- Benchmark schema 3：failedStep、failedIteration、diagnostics、serialTail、browserEvents（最多 100 筆），保存 page error、console warning/error、HTTP 錯誤、request failure、worker 建立與關閉。改用 100ms timer polling，避免僅依賴 RAF。背景測試仍須真正 hidden 才記錄。
- Service Worker shell v3；只清理舊 Linux shell，不清 runtime v2（既有 v1 清理保留）。更新時保持連線、關閉舊分頁、重新啟動 serve，再重新整理直到顯示 v0.5.5.3。必要時在開發者工具 unregister localhost 的舊 SW 並重新整理；不必清除其他 Runtime。

## 驗收

```powershell
node --test labs/linux/image-manifest.test.mjs labs/linux/benchmark-metrics.test.mjs labs/linux/boot-state.test.mjs labs/linux/worker-lifecycle.test.mjs
node labs/linux/serve.mjs
```

另一個 PowerShell：

```powershell
node labs/linux/smoke.mjs chromium
node labs/linux/smoke.mjs firefox
node labs/linux/benchmark.mjs chromium --resets=10
node labs/linux/benchmark.mjs firefox --resets=10
```

兩者 10/10 才做 30 次，同樣先使用 headless 比較：

```powershell
node labs/linux/benchmark.mjs chromium --resets=30
node labs/linux/benchmark.mjs firefox --resets=30
```

失敗請保留 JSON，不重跑覆蓋證據。報告存於 labs/linux/.work/。未證實 Chromium root cause；不應將診斷強化視為已消除偶發錯誤。Windows CIM、真實瀏覽器與完整 Guest 尚未在交付環境測試。第三方授權及安全隔離稽核尚未完成，不公開部署 Runtime。
