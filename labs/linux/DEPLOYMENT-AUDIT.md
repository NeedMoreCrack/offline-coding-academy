# v0.5.5.4 — 部署前稽核（第一階段）

**BLOCKED：不可公開部署生成的 Linux Runtime。** 本階段不是授權合規證明，不改動 VM/Guest/SW，不變更網站版本。可保存稽核工具原始碼。

## 本機取證
保持現有 runtime，執行 `node --test labs/linux/audit.test.mjs`，再執行 `node labs/linux/audit.mjs`。上傳 `.work/deployment-audit.json`。不必 Docker，不必網路，不解壓到磁碟，不執行 Guest。成功退出只代表取證成功，不代表部署許可。工具核對 manifest 九項資源、解讀 newc 與 APK installed DB，列出版本、授權、origin、aports commit、URL、notice hash。缺欄不猜測。512 MiB 解壓上限。manifest 自身沒有外部信任根。

## 授權待辦
- v86：上游 Simplified BSD，需核對 npm 版本所含授權與第三方 notices（https://github.com/copy/v86）。xterm.js：核對實際 npm 包 MIT 聲明。
- BIOS：固定已測試 snapshot 3d290f2fcdde31e41a70374fc87fc6ba19bc6849，取消浮動 HEAD fallback；不證明對應 npm gitHead 或 SeaBIOS/VGABIOS 的原始碼版本。逐一核對 firmware license、source、patch、build config 和 notices。
- Alpine：不是單一授權；以 installed DB 逐套件核對，包含 base image 與依賴。aports recipes: https://github.com/alpinelinux/aports 。APKBUILD 並非完整原始碼，須取得對應 upstream tarball、patch、build scripts、授權等。kernel 不在 guest APK DB：另核對 netboot kernel 的確切 package build/config/source。GPL/LGPL 等依各版條款提供對應原始碼及其他義務。參考 https://www.gnu.org/licenses/gpl-faq.html 。不得只連最新版原始碼。
- 專案自有程式碼 LICENSE 由作者決定，未擅自套 MIT；主站其他 runtimes 仍須獨立盤點。
- 建立與 runtime manifest digest 綁定的逐元件審核表，保存 source archive、SHA256、license text、copyright、來源 URL、build instructions；確認公開下載與二進位版本配對，持續可取得。未完成不得上線。

## 安全與部署待辦（本次靜態檢查，未通過動態驗收）
- worker 未配置 relay 或 host mounts，guest 無 default route；這不是安全沙箱證明。Worker 同 origin，能存取瀏覽器允許的 API。測試 guest IPv4/IPv6、DNS、host loopback、HTTP/WebSocket 請求監測、無敏感 host 檔案映射；不使用真實秘密。
- 本地 serve.mjs 設 CSP、nosniff；GitHub Pages 實際回應不能假定相同。部署前核對主頁與 worker headers、HTTPS、MIME、CSP、frame policy；若安全需求無法滿足，採獨立 origin 或不公開。HTML meta CSP 不能取代 worker response CSP 或 frame-ancestors。
- nested lab URL 必須在 `/offline-coding-academy/labs/linux/` 下驗證，主站 PWA 不得攔截或 precache lab runtime；確認 nested SW scope、離線導覽、更新、清除快取不影響主站。現在 cache 名稱是 origin-wide；多 lab/tab 同時下載有競爭可能。
- runtime 下載驗證 SHA256 與 size，快取重開只查存在性；manifest 與資源同源，不提供簽章。部署前需固定可信 manifest digest，驗證異常/篡改與多分頁行為。
- 目前 prepare.mjs 的 APK 安裝仍使用浮動 Alpine repository，image digest 固定不足以讓所有依賴可重現。需鎖定實際 APK 版本與 hashes/保存原包及來源，確認 kernel 及 firmware hashes。
- 先前 Chromium 偶發開機逾時尚未定位；30 次重置雙瀏覽器通過不等於零故障。保留診斷。背景節流仍未測得。低階設備未驗證。
- 未修改 CI；不將 runtime 或 .work commit，亦不部署 Pages。完成上述證據後再實作整合與 release gate。
