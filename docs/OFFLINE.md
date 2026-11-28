# 離線使用與快取

網站核心及多種執行環境由 Workbox precache 準備；Clang 的大型 WASM 與 tar 不進入 precache，而採用 `oca-clang-v1` CacheFirst，首次執行時按需取得。`maximumFileSizeToCacheInBytes` 的 50 MiB 設定適用於 precache，不是 Cache Storage 的整體配額。

## 操作

線上開啟正式網站，等待 Service Worker 控制頁面，執行 C/C++，點擊「檢查離線狀態」。按鈕會顯示檢查時間、次數與六項資源，僅讀取快取。Workbox 寫入可能非同步完成，稍後再次檢查即可。中斷網路、普通 F5、修改程式並執行才是真正的離線驗收。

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
- 缺少 Clang：先線上執行一次，重新檢查；目前沒有手動下載與清除管理功能。
- 不要把快取存在等同於完整性、安全性或永久保存；瀏覽器可淘汰資料。

```javascript
console.log(await caches.keys());
console.log(await navigator.storage.estimate());
console.log(Boolean(navigator.serviceWorker.controller));
```

v0.4.1 已在 Chromium 自動化及 Firefox 正式網站手動驗證斷網 C/C++。v0.4.2 新增按鈕回饋測試，Firefox 的兩個離線自動化案例仍略過。全語言、全瀏覽器及清除快取後的首次離線啟動並未全面驗證。
