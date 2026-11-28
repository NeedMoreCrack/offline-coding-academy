# v0.4 開發預覽增量更新

以先前交付的 v0.3 ZIP 為基礎，不會覆蓋 README、LICENSE、GitHub Actions、package.json、lockfile、.gitignore 或第三方聲明。若你已修改同名 src 檔案，請先比較差異。

1. 建立 feature/v0.4 分支，將 ZIP 中內容覆蓋至專案根目錄。
2. 在 .gitignore 新增 `/.clang-lab/`，避免提交實驗編譯器及上游 clone。
3. `pnpm dev` 直接試用；本版不新增 npm 依賴。
4. `pnpm build`、`pnpm exec vitest run`、`pnpm exec playwright test`（先關閉 4173 的 preview）。
5. 詳見 docs/CLANG-LAB.md；C/C++ 獨立實驗需首次下載上游 WASM，尚未通過實測，正式網站仍為教學模式。
6. 確認 UI、原本六語言及離線測試通過再更新 README、package.json 版本、合併部署。

本次已做 TypeScript 腳本語法轉譯檢查、JS 語法檢查、課程 ID 唯一性檢查及新 C/C++ 範例的本機 GCC/G++ 語法檢查。這不是 Vue 完整型別檢查，也不是 WASM 編譯測試。製作環境無法連線 npm，完整 build/E2E 需要本機驗收。
