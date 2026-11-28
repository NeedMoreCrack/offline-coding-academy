# C/C++ 本機編譯器驗證（v0.4）

此實驗與正式網站分開，不會改變 GitHub Pages 的六種已整合語言。不要在尚未確認授權、安全及相容性前把 `.clang-lab` 部署出去。

候選方案：cppstudio-io/wasm-clang-runtime v0.1.0（Clang 22.1.8）。WASM-OJ 的 browser host 文件明確要求 COOP/COEP/CORP，標準 GitHub Pages 不提供自訂回應標頭，因此先測試獨立 Clang。

- https://github.com/cppstudio-io/wasm-clang-runtime/releases/tag/v0.1.0
- https://github.com/cppstudio-io/wasm-clang-runtime/blob/main/src/compile-worker.js
- https://github.com/wasm-oj/forge

## Windows：準備與啟動

在專案根目錄執行（此步驟需要網路，約 140 MB 的上游二進位檔；實際容量以 release 為準）：

```powershell
pwsh -NoProfile -File .\scripts\prepare-clang-lab.ps1
```

檢查 `.clang-lab/upstream` 原始碼與授權、release 資源及雜湊後，執行：

```powershell
pnpm exec vite .clang-lab/site --config tools/clang-lab-vite.config.mjs --host 127.0.0.1 --port 5174 --strictPort
```

開啟 http://127.0.0.1:5174/ 。只提供本機靜態檔案，不在 Node 或遠端伺服器編譯。使用獨立 origin，避免與正式網站 PWA 或 LocalStorage 混用。此實驗不含 PWA；斷開外部網路時本機靜態伺服器須保持開啟。不要在該 origin 儲存私人資料。

## 驗收

1. C Hello World；C++ vector 範例。必須取得真實 stdout、正常 exit code。
2. C scanf / C++ cin：輸入 10 20，輸出 30。
3. 刪除分號，確認編譯診斷；無限迴圈，確認停止按鈕及逾時。
4. 關閉外部網路（不是阻止 localhost 請求），重新整理後編譯。確認 Network 無外部請求。
5. Chrome 與 Firefox 均測試；記錄耗時與資源使用量。
6. 散布前核對 LLVM、WASI sysroot、memfs、所有上游元件的授權聲明與二進位來源；再設計版本鎖定與離線資源包。

目前此腳本及上游 Worker 協議整合尚未實際執行；下載路徑、release 標籤或 API 若與文件不同，腳本會報錯，請保留原始訊息。不得將此測試視為已完成 C/C++ 支援。
