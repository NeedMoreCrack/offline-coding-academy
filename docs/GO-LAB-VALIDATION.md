# Go Lab 實測紀錄

- Linux x86_64，Go 1.23.2，Node 22.16.0。
- 使用交付的 prepare-go-lab.mjs 建置成功，60 個套件封存檔及兩個 WASM 工具，合計 71,439,778 bytes（約 68.13 MiB）。
- 使用交付的 test-go-lab.mjs 進行真實 WebAssembly 編譯、連結、執行測試；九項全部通過。
- 無限迴圈測試由 Node 子程序外部計時中止，不代表已驗證瀏覽器 Worker 終止。
- Chromium 實際頁面測試因本環境 `net::ERR_BLOCKED_BY_ADMINISTRATOR` 無法進入本機網址；Firefox、Windows、Service Worker、Cache Storage、瀏覽器逾時及離線重載待使用者驗證。
- 尚未整合正式網站，未執行正式網站回歸測試；原始碼未改動既有主網站。

## Node 驗收輸出

```text
PASS Hello World / fmt {"ok":true,"stage":"run","exitCode":0,"stdout":"Hello Go!\n","stderr":"","wasmBytes":2378097,"version":"go1.23.2"}
PASS 標準輸入 / fmt.Scan {"ok":true,"stage":"run","exitCode":0,"stdout":"300\n","stderr":"","wasmBytes":2578653,"version":"go1.23.2"}
PASS Slice / Map / sort / Pointer {"ok":true,"stage":"run","exitCode":0,"stdout":"[5 20 30] 100\n","stderr":"","wasmBytes":2398529,"version":"go1.23.2"}
PASS Struct / Generics / slices {"ok":true,"stage":"run","exitCode":0,"stdout":"1 Tom 30\n","stderr":"","wasmBytes":2397206,"version":"go1.23.2"}
PASS Goroutine / Channel {"ok":true,"stage":"run","exitCode":0,"stdout":"42\n","stderr":"","wasmBytes":2378971,"version":"go1.23.2"}
PASS JSON / strings {"ok":true,"stage":"run","exitCode":0,"stdout":"[\"GO\"]\n","stderr":"","wasmBytes":2829225,"version":"go1.23.2"}
PASS 型別錯誤（預期編譯失敗） {"ok":false,"stage":"compile","exitCode":2,"stdout":"/work/main.go:2:23: cannot use \"hello\" (untyped string constant) as int value in variable declaration\n","stderr":""}
PASS 非零結束代碼 {"ok":false,"stage":"run","exitCode":7,"stdout":"","stderr":"","wasmBytes":1972603,"version":"go1.23.2"}
PASS 無限迴圈（預期中止） {"ok":false,"stage":"timeout","phase":"run"}
9/9 PASS (Node WASM engine; not browser E2E)

```
