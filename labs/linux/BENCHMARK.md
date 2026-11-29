# v0.5.5.2 — Linux Runtime Benchmark（Windows）

先依 `MEMORY-MANAGEMENT.md` 重新製作 Guest 並完成 smoke。保持 `serve.mjs` 運作。使用原專案 Playwright、Windows PowerShell 及 CIM；不需要新增 npm 相依套件或管理員權限。

```powershell
node --test labs/linux/benchmark-metrics.test.mjs
node labs/linux/benchmark.mjs chromium --resets=10
node labs/linux/benchmark.mjs firefox --resets=10
```

先跑 2 次檢查工具，再用相同的 headless 10 次重置比較舊報告，最後 `--resets=30 --headed=1` 壓力測試及實際背景分頁。瀏覽器請依序執行，不要同時跑；headed 執行時不要切換測試視窗。其他選項：`--timeout=120000`（10000～300000 ms，頁面內部仍有 120 秒開機保護）、`--idle=5000`（2000～60000 ms）。

報告存於 `.work/benchmark-<browser>-<timestamp>.json`，schema 2。128 MiB 已移除，只測 256/512。256 MiB 測試連續重置並確認 marker 消失。每個配置啟動新的瀏覽器程序，避免上一配置留下的程序配置器影響，舊報告配置間共用瀏覽器，因此跨版本基線比較有方法差異。

- RSS/Working Set：加總瀏覽器程序樹，含共享頁面重複計算，不是獨占實體 RAM。Private MiB：加總 CIM `PrivatePageCount`，為私有已提交記憶體，不是私有實體 RSS；任一程序缺值則整組 private 指標為 null。
- 停止後約 2/10/30/60 秒取樣，報告另記錄實際 elapsedMs（包含 CIM 開銷）；不強制 GC。停止 CPU 在約 10～60 秒間測量。100% 表示一個邏輯核心，程序變動可能低估。
- 背景 CPU 只在取樣前後皆為 hidden 時輸出；否則 null，不能解讀為 0%。headless 可能永遠 visible。即使前後 hidden 也不代表整段皆 hidden。
- Bash/Git 時間含序列埠、Playwright 等待，不等於純 CPU 時間。離散取樣不等於峰值；30 次重置也不能證明完全沒有洩漏。
- 比較第 1～10 次及 30 次重置的 private/RSS 趨勢、停止 60 秒後相對同一配置 baseline 的差額、停止 CPU、開機及 Git/Bash 延遲。不以任意 RSS 門檻宣稱通過記憶體安全驗收。

第三方授權、BIOS 來源與安全隔離稽核未完成；勿公開分發生成的 Linux Runtime。

## Schema 3
新增失敗步驟、重置次數、VM 階段與瀏覽器事件；詳見 [STABILITY.md](STABILITY.md)。
