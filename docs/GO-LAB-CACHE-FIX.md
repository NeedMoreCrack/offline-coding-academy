# Go Lab 快取檢查回饋修正

覆蓋 ZIP 後，在 PowerShell 執行：

```powershell
Copy-Item .\tools\go-lab\app.js .\.go-lab\site\app.js -Force
Copy-Item .\tools\go-lab\sw.js .\.go-lab\site\sw.js -Force
```

伺服器啟動時，在頁面 Console 執行 `await (await navigator.serviceWorker.getRegistration()).update()`，再普通重新整理。保留原快取名稱及二進位資源。

修正檢查次數、時間、檢查中與錯誤回饋；不變更編譯器。尚未完成瀏覽器驗收。
