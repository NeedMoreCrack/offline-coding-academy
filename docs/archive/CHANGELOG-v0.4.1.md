# v0.4.1 — Clang WASM 整合預覽

- 將已在獨立 Clang Lab 驗證的 C17、C++23 編譯與連結參數固化到建置腳本。
- 主網站的 Monaco Editor 支援 C/C++ 單檔編譯、stdin、輸出、結束代碼、原始診斷。
- 繁體中文階段提示、合併輸出、不逐字插入換行，預設隱藏底層編譯指令。
- C/C++ 使用獨立 module Worker，每次執行建立新虛擬檔案系統；可停止、初始化與編譯合計逾時 120 秒、執行階段 5 秒。
- 編譯器資源採版本化路徑、延遲載入及 Workbox CacheFirst；首次執行需要先取得資源。
- Windows/Linux x64 開發端可由上游固定標籤及 WASI SDK 33 準備資源；CI 在 CI=true 時會自動準備缺少的資源。
- 新增 C/C++ E2E 測試（八組功能、無限迴圈、非零結束代碼、Chromium 離線）。
- Python、PostgreSQL、JS/TS、HTML/CSS 的既有執行器不變。仍保留 62 堂課（v0.4 基礎）。

## 已驗證與待驗證

獨立 Clang Lab 的八組測試由使用者在 Windows 瀏覽器實測通過；不代表本次主網站整合已通過。此更新包不含實際 Clang/LLD/MemFS/sysroot 二進位檔，也未在交付環境完成 Vue 型別檢查、Vite build、真實 WASM/E2E 或 CI 重新建置。請先本機驗收再合併部署。

## 已知限制

單檔 WASI 環境、無原生作業系統 API；目前 sysroot 為 noeh 變體，C++ throw/catch 不保證可用。stdin 以先輸入資料再執行為主，不是互動式終端。上游 stdout/stderr 共用輸出，UTF-8 跨寫入邊界及非 ASCII stdin 仍有上游限制。Worker 逾時不等於完整安全沙箱或硬性記憶體配額。快取可能被瀏覽器清除，首次離線未下載資源時無法編譯。
