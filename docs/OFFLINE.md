# 離線使用與快取

網站核心及多種執行環境由 Workbox precache 準備；Clang 的大型 WASM 與 tar 不進入 precache，而採用 `oca-clang-v1` CacheFirst，首次執行時按需取得。`maximumFileSizeToCacheInBytes` 的 50 MiB 設定適用於 precache，不是 Cache Storage 的整體配額。

## 操作

線上開啟正式網站，等待 Service Worker 控制頁面，執行 C/C++，點擊「檢查離線狀態」。按鈕會顯示檢查時間、次數與六項資源，僅讀取快取。v0.5.0 可從右上角「離線資源」開啟同一面板。Workbox 寫入可能非同步完成，稍後再次檢查即可。中斷網路、普通 F5、修改程式並執行才是真正的離線驗收。

| 資源 | 用途 |
|---|---|
| memfs.wasm | 必要虛擬檔案系統 |
| sysroot22.tar | 必要標準庫 |
| clang22.wasm / lld22.wasm | 一般版完整組合 |
| clang22-noeh.wasm / lld22-noeh.wasm | 相容版完整組合 |

兩個共用檔案加上任一完整、與瀏覽器相容的編譯器組合即可。4/6 不一定缺資源；任意四個檔案則未必足夠。一般版約 95 MB 原始資源，雙組約 143.47 MiB（不含介接 JS；傳輸及儲存容量可能不同）。

## 排查

- 版本仍顯示舊版：檢查 Service Worker 更新、正式建置及重新整理；本機可用另一 port 排除舊 origin 快取。
- 尚未啟用：使用 production preview 或 HTTPS 正式網站，不使用 file://。
- 缺少 Clang：先線上執行一次，重新檢查；v0.5.0 可在離線資源面板選擇目前瀏覽器需要的組合並手動下載。
- 不要把快取存在等同於完整性、安全性或永久保存；瀏覽器可淘汰資料。

```javascript
console.log(await caches.keys());
console.log(await navigator.storage.estimate());
console.log(Boolean(navigator.serviceWorker.controller));
```

v0.4.1 已在 Chromium 自動化及 Firefox 正式網站手動驗證斷網 C/C++。v0.4.2 新增按鈕回饋測試，Firefox 的兩個離線自動化案例仍略過。全語言、全瀏覽器及清除快取後的首次離線啟動並未全面驗證。

## v0.5.0 資源管理

- 「線上」代表探測成功連到本站，而非整個網際網路；「離線」代表瀏覽器回報斷線；「網站無法連線」代表探測失敗或逾時。連線探測不影響既有離線執行。使用同源 `network-check.txt`、唯一查詢參數、`cache: no-store`、Workbox NetworkOnly，該檔案不得預快取。前景每 20 秒檢查，重新取得焦點及網路事件亦觸發；單次探測限制 5 秒。
- 手動下載預設選擇瀏覽器 WASM feature probe 對應的 Clang / LLD 組合。既有快取跳過；新下載檢查預期大小（MemFS 依建置而異）及 WASM 檔頭，非 SHA-256 完整性驗證。每檔網路下載最多 5 分鐘，可取消；已成功寫入的檔案保留。進度百分比按完成檔數計算，單檔另顯示解壓後位元組數。
- 手動下載使用查詢參數避開現有 Clang CacheFirst 路由，再以 canonical URL 寫入 `oca-clang-v1`，明確 `await cache.put()` 與 `cache.match()`；不變更編譯器本體。清除只刪除目前網站的六個 canonical 二進位 URL，不清除網站 precache、草稿、學習進度或其他 origin。清除時需確認；不要在其他分頁同時編譯或下載，以避免再次填入快取。
- Python / PostgreSQL / TypeScript 顯示已知靜態檔案存在狀態；QuickJS 與網站核心共用打包產物，未獨立驗證。Python、PostgreSQL、QuickJS、TypeScript 不提供個別清除／下載，避免破壞 precache。完整可用性仍以斷網重新整理並執行新程式為準。
- 新增功能需在 Chromium / Firefox 與 GitHub Pages 實測，並留意舊 Service Worker 更新。

## v0.5.1 Go 整合候選

- Go 1.27.4 二進位資源不進 Workbox precache；小型 Worker、介接腳本與 manifest 仍預快取。首次編譯或手動下載才取得二進位。
- `oca-go-1.27.4-v1` 使用內容雜湊 URL（`?sha256=...`）；下載及讀取二進位時驗證大小、SHA-256，WASM 另驗證 magic bytes。快取寫入完成才計入進度。
- 清除 Go 快取僅刪除本站該版 Go assets 的 URL，不刪除 Clang、Workbox、學習紀錄或草稿。避免跨分頁同時編譯及清除。
- 手動下載完成後，正式站可實體斷網；localhost 應停止 preview 伺服器，再普通 F5 並執行不同的 Go 程式。新版實測待完成。
- Go 1.27.4 實際容量及套件數以本機 manifest / 建置輸出為準，不能套用 1.23.2 Lab 的 62 個檔案與容量。
