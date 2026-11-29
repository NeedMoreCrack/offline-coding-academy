# v0.5.5.5 第三方來源與授權取證

本版只新增取證工具，不修改 VM、Runtime、CI 或主站授權。所有輸出放在 `.work/compliance/`，不得直接發布。`BLOCKED` 是預期狀態，沒有自動解除部署的功能。

## Windows 使用流程

先確認 Node.js、Windows tar.exe 可用，保留現有 runtime。若 manifest 改變，重新執行 `node labs/linux/audit.mjs`。

```powershell
node --test labs/linux/compliance.test.mjs
node labs/linux/compliance/collect-sources.mjs --plan
node labs/linux/compliance/collect-sources.mjs --collect --origin=bash
node labs/linux/compliance/collect-licenses.mjs
node labs/linux/compliance/generate-notices.mjs
```

先檢查 `.work/compliance/source-lock.json` 的 Bash 結果。若 `PENDING` / `PARTIAL`，保留報告，不要改用 HEAD 或略過雜湊。工具只查固定 commit 的 GitHub Alpine mirror APKBUILD 與 GitLab path archive；HTTP redirect、404 以外錯誤、未支援的格式都可能需要人工處理。實際網路端點相容性尚待本機驗證。若 Bash 成功再執行：

```powershell
node labs/linux/compliance/collect-sources.mjs --collect
node labs/linux/compliance/verify-sources.mjs
node labs/linux/compliance/collect-licenses.mjs
node labs/linux/compliance/generate-notices.mjs
```

全量收集可能需要大量網路與磁碟空間，逐組寫入 lock；可用 --origin=名稱 重跑單組。重新收集會覆蓋該組結果，未完成的組保留 PENDING；舊檔案可能留在磁碟，不得將整個目錄視作已驗證的發布包。每個網路檔案有大小限制（來源 256 MiB、recipe 64 MiB），超過限制需人工處理。工具只讀取 archive 中指定檔案，不將 archive 解壓到工作目錄，不執行 APKBUILD。請勿在不可信的 audit / 工作目錄上執行。

## 輸出與意義

- source-inventory.json: 按 origin + commit 去重的完整 APK 清單。
- source-lock.json: 固定 commit 的 recipe URL、archive hash、已收集且 SHA512 符合的檔案，及未完成原因。CHECKSUMS_VERIFIED 只表示靜態 checksum 清單中的檔案取得成功，不保證 recipe 的所有來源、條件式分支、外部建置依賴或對應原始碼完整。
- source-verification.json: 重新讀取本機 recipe 和來源檔校驗，缺少任何組時 exit 1。此版本不驗證獨立信任根，不驗證所有 recipe archive 內檔案的上游身分。
- license-inventory.json: 從現有 notices 複製並驗證 3 份文件；各來源組建立空目錄，可人工放入實際授權、copyright、notice 等原始文字，再重跑工具登錄雜湊。不會把 metadata 當作授權正文，也不會將存在檔案判定為合規。
- THIRD-PARTY-NOTICES.txt: 清單草稿，非正式授權聲明或原始碼提供承諾。

## 仍需人工處理

1. 核對每組 APKBUILD 的 source 宣告、條件、版本、patch、config、建置腳本及授權文本，包含沒有靜態 sha512sums 或 distfiles 找不到的元件。OR / AND 表達式須按實際授權處理。
2. 獨立處理 netboot vmlinuz 的精確 kernel source/config/patch，以及 SeaBIOS/VGABIOS 的實際原始碼、build provenance。v86 與 xterm 的版本、內含第三方授權、來源對應也需確認。
3. 決定對應原始碼發布方式及持續可取得性，完成安全隔離、Pages headers、PWA scope、manifest trust anchor、專案本身授權。禁止把生成資料直接當作部署許可。

參考：https://github.com/alpinelinux/aports 、https://www.gnu.org/licenses/gpl-faq.html 。

## v0.5.5.5.1 相容性修正

先使用不含副檔名的 GitLab archive GET，再嘗試 `.tar.gz`；兩者均失敗時使用 GitHub 固定 commit 的目錄 API 與 raw 檔案，逐一保存並記錄 hash。GitHub fallback 不產生假的 archive；verify-sources 支援新舊兩種 recipe 格式。HTTP 429 停止當輪收集，請遵守 Retry-After 再執行。來源檔可重用 SHA-512 一致的本機快取。Bash 原始碼與 vendor patch 支援 GNU 官方備援（依實際版本與 checksum 名稱），其他動態來源仍依靜態 checksum 清單及 Alpine distfiles，無法解析者保留未完成。只允許明列 HTTPS 主機的有限 redirect；沒有執行遠端腳本。靜態版本無法對應時拒絕，需人工稽核。GitHub API 未使用 token，仍可能受速率限制。所有結果依然 BLOCKED；本機 hash 不是完整對應原始碼認證。先重跑 Bash，不必重建 runtime。舊的 PENDING lock 會更新。

## v0.5.5.5.2 剩餘來源修正

只對已人工核對的 alpine-base 3.24.4-r0 / commit 105b835acd9971b9770fb61f5a1ddcc133c180dc 允許 `RECIPE_ONLY_VERIFIED`（無外部 source/checksum 宣告）。其他缺少 checksum 的套件仍拒絕。驗證器重讀 recipe 與來源計畫，不把 recipe-only 當作有 SHA512 的來源。允許底線起始的安全檔名，仍拒絕路徑及 Windows 保留名稱。OpenSSL 優先使用 APKBUILD 指定的 GitHub release archive，再使用原有 mirrors；允許明列的 GitHub release asset HTTPS redirect host，單次請求 timeout 600 秒（僅 OpenSSL 來源檔），維持 256 MiB 上限及 SHA512 驗證。這些改動不解除 BLOCKED。

```powershell
node --test labs/linux/compliance.test.mjs
node labs/linux/compliance/collect-sources.mjs --collect --origin=alpine-base
node labs/linux/compliance/collect-sources.mjs --collect --origin=musl
node labs/linux/compliance/collect-sources.mjs --collect --origin=openssl
node labs/linux/compliance/verify-sources.mjs
```

不要清除既有 .work/compliance；單組更新保留其他 lock records。全部 hash 通過也不是授權合規認證。
