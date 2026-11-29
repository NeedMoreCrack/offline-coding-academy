# v0.5.5.2 Linux Server WASM Lab（實驗版）

獨立於 Vue 主站的真實 x86 Linux 開機實驗。這不是 JavaScript 模擬指令。v0.5.5 已通過雙瀏覽器 smoke；v0.5.5.2 的 Worker 架構須重新驗收。本機建置須先取得 v86、BIOS、Alpine kernel 及 APK 套件。Docker 僅用於**製作** initramfs；瀏覽器執行不需要 Docker、後端或 API Key。所有網頁執行資源在同一 origin，由獨立 Service Worker 管理。

## Windows / PowerShell

從專案根目錄執行（Docker Desktop 啟動並切換 Linux containers；需 Node/npm、Git、tar.exe、網路及支援 linux/386 的 Docker）。

```powershell
docker version
docker run --rm --platform linux/386 alpine:3.24.4 apk --print-arch
node labs/linux/prepare.mjs
node labs/linux/serve.mjs
```

開啟 `http://127.0.0.1:4185/`（不要改用 localhost，兩者快取不同）。按「下載並驗證資源」，完成後「啟動 / 重置」。建議先 256 MiB，若 OOM 或無法開機則 512 MiB；128 MiB 因 initramfs 空間不足已移除。不要在 Windows 主站的 npm 專案新增相依套件。首次下載可能耗時，請看終端與建置輸出。

`prepare.mjs` 用 npm pack 取得固定版本、Docker BuildKit local exporter 產生 guest initramfs、官方 Alpine 固定版本 netboot 核心、GitHub BIOS 檔案。產生 `site/runtime/manifest.json`，記錄版本、BIOS commit、npm integrity、檔案大小與 SHA-256。`.work/` 及 `site/runtime/` 已在 Lab 專屬 `.gitignore` 排除。APK 安裝版本由 v3.24 repository 當時內容決定，記錄於 `apk-installed.txt`；尚非 bit-for-bit 可重現。若 npm metadata 無 gitHead，腳本會解析 BIOS upstream HEAD 並明示，記錄 commit；重跑可設定 `$env:OCA_V86_BIOS_COMMIT = '<之前記錄的40位commit>'`。kernel 來源 HTTPS 固定版本，hash 是下載後計算的完整性記錄，不是獨立官方簽章驗證。

## 手動驗收

1. 預期看到真實 Linux kernel log、`OCA_GUEST_READY user=student` 及 Bash prompt；`uname -a`、`cat /etc/alpine-release`、`id`、`bash --version`。
2. `mkdir ~/lab; cd ~/lab; echo hello > a.txt; cat a.txt`；`touch /etc/denied` 應 permission denied；`ps -ef`、`top`、`vim`、`nano`、`git --version`。
3. `ip route` 不應有 default route。此版不配置 relay 或 9p/host disk，不宣稱已證明不可逃逸；root 練習僅限 guest。root 需要勾選後重開；student 不應任意提權。沒有 sudo 課程，後續再加入受控 sudo。
4. 停止或重置後檔案消失。重置是整個 VM 銷毀重建，不是清除主機檔案。RAM FS 沒有持久化磁碟，也沒有 systemd/OpenRC 服務啟動流程。
5. 完成快取後，用 DevTools Offline 或停止本機 server 再重新整理同一網址，啟動 VM 並執行指令。清除 Linux 快取後應不能啟動，其他網站快取不受影響。
6. Chromium 與 Firefox 各驗一次，先不要使用其他瀏覽器。初版終端固定 80x24，窄螢幕水平捲動，不是正式手機版 UI。

## 自動化實機驗收

保持 `serve.mjs` 執行，另一個 PowerShell：

```powershell
node labs/linux/smoke.mjs chromium
node labs/linux/smoke.mjs firefox
```

這個腳本使用專案原本的 Playwright 安裝。每個瀏覽器各自下載、設為 offline、重載、啟動、檢查真實輸出、重置、root lab、清快取。每次開機最多等待 240 秒，失敗會輸出末端序列埠 log。這不是主站 E2E，不改原本 118 PASS / 2 SKIP 的基準。本更新尚未在交付端跑過真實 guest。

## 技術與限制

- v86 0.5.473（BSD 2-clause，另含第三方程式碼）；xterm.js 5.5.0（固定成熟 API，非宣稱最新）；Alpine 3.24.4 x86 / kernel 6.18.60-0-lts。原 v0.5.5 已實際開機；新版 Worker 相容性待驗收。Alpine 3.24.4 linux/386 Docker image 經查詢及驗證後固定 digest。
- x86 CPU 由 v86 WASM 模擬，不使用宿主機 Shell 或 SSH。kernel + initramfs 直接開機；guest init 掛載 proc/sys/dev，建立 student Bash session。沒有桌面、host mount、外部 relay、真實遠端 Git 或任意主機網路 API。網路隔離仍需實機確認；沒有對抗性安全稽核。
- Cache Storage 明確按需下載，逐檔驗證 SHA-256 和大小，manifest 最後寫入。重新開機檢查檔案存在，不重新 hash。下載中斷不應留下 committed manifest；同一 origin 請只用一個 Lab 分頁。新版 Worker 按每次 VM 啟動獨立建立；停止時終止 Worker。shell/runtime 快取升至 v2，舊版專屬快取在新版 SW activate 時刪除。清除快取不會清除主站。
- 本機 server 只聽 127.0.0.1，提供靜態檔案及 CSP；正式 GitHub Pages 整合尚未做。沒有 CI 變更。
- 授權：npm 授權與 v86 upstream LICENSE 由準備腳本收集；Alpine APK 清單保留以便追溯。SeaBIOS/VGABIOS、Linux kernel、BusyBox、GNU 工具、Git 等個別授權、對應原始碼及再散布義務需完成正式稽核後才能公開發佈 runtime。這份 ZIP 只含自寫 Lab source，不附第三方二進位檔，也不表示完成授權合規。請勿將生成的 runtime 推到 GitHub Pages。
- 官方參考：https://github.com/copy/v86 、https://github.com/copy/v86/blob/master/examples/serial.html 、https://dl-cdn.alpinelinux.org/alpine/v3.24/releases/x86/netboot-3.24.4/ 、https://hub.docker.com/_/alpine 、https://xtermjs.org/ 。

## 交付端實際檢查

5 個 JS/MJS 檔案 `node --check`、2 個 Shell 檔案 `sh -n` 已通過；GNU cpio 可讀取自製 newc 測試封包，包含一般檔案、符號連結、console/null 字元裝置。Docker 與網路在交付容器不可用，Chromium localhost 導航被環境政策 `ERR_BLOCKED_BY_ADMINISTRATOR` 阻擋，因此未完成瀏覽器快取測試，更未進行真實 Linux 開機測試。

## v0.5.5.2 升級

先停止舊 Lab server、關閉舊 Lab 分頁。詳見 `MEMORY-MANAGEMENT.md`。新版 guestRevision=2，必須執行 prepare，再重新啟動 server 及下載 Runtime。

## v0.5.5.3
Worker 啟動診斷及新版 Benchmark：見 [STABILITY.md](STABILITY.md)。Guest revision 2 不變。
