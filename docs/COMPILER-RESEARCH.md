# Go / Rust 瀏覽器編譯器可行性研究

2026-11-29 初步公開文件調查。尚未下載、建置或驗證候選工具鏈，不新增依賴或散布第三方資產；Go、Rust 維持教學模式。不能把語言程式能編成 WASM、直譯器或遠端 API 視為已完成瀏覽器端編譯器整合。

| 候選方案 | 文件所述能力 | 待確認 / 風險 |
|---|---|---|
| [ccbrown/wasm-go-playground](https://github.com/ccbrown/wasm-go-playground) | Go gc 工具鏈 WASM、瀏覽器虛擬檔案系統；MIT 專案授權 | README 明列僅支援 runtime import；必須驗證現代 Go、fmt、bufio、strings、標準庫封裝與授權。不能直接當正式環境。 |
| [Yeicor/static-go-playground](https://github.com/Yeicor/static-go-playground) | 可供調查的 Go 靜態編譯器實作 | 需確認版本、標準庫、原始碼建置方式、授權、維護狀態；尚未核驗。 |
| [wasm-oj/forge](https://github.com/wasm-oj/forge) | Go、Rust 等獨立工具鏈，瀏覽器端 compile/run，資源雜湊檢查 | README 要求 COOP / COEP / CORP 跨來源隔離；標準 GitHub Pages 無法直接自訂這些回應標頭。不得直接加入；需先確認相容部署與授權。 |
| [AngelOnFira/weblings](https://github.com/AngelOnFira/weblings) | 修補 rustc、Cranelift、Waffle、WASM linker 與 sysroot；MIT 專案授權 | 驗證 Rust 語言版本、borrow checker、標準函式庫、瀏覽器相容、記憶體及資源再散布條件。 |
| [oligamiq/rubrc](https://github.com/oligamiq/rubrc) | Rustc LLVM backend、Cargo、VFS 及瀏覽器 WASM；MIT OR Apache-2.0 專案授權 | 需要多個預建 WASM 及 VFS 建置流程；需驗證 threads / cross-origin isolation、資源大小、可重現建置與授權。 |

Go 優先研究 `gc` 編譯／連結工具及靜態標準庫封裝，而非直接改用直譯器；Rust 優先驗證能真正拒絕非法借用與 move 的 rustc 方案。上述專案本身的授權不代表所有預建工具鏈、標準庫與依賴均已完成再散布稽核。

## 獨立實驗室驗收門檻

1. 不依賴後端、不上傳 source / stdin；HTTP 只取得版本固定的靜態工具鏈資產。
2. 真實編譯、連結、執行 Hello World，能拒絕語法及型別錯誤；Go 必須至少支援 fmt、bufio、slice、map；Rust 必須驗證 ownership / borrowing、Vec、stdin。
3. 可中止無限迴圈及編譯逾時，記錄記憶體限制、編譯時間及下載體積。
4. Chromium、Firefox 皆可執行；GitHub Pages 子路徑與無自訂標頭的部署可用，資源快取後能斷網編譯。
5. 固定上游版本、提供 checksum / 授權、可重現資源準備流程。達標才進入主網站；不符合時維持教學模式。
