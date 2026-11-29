# v0.5.2 學習路線

`src/courses/paths.ts` 定義 13 個語言／技術 profile、用途、職涯、先備技能及明確課程順序；`src/courses/data.json` 維護課程內容與程式範例。`LearningOverview.vue` 顯示導覽；`App.vue` 管理領域、語言及課程選擇。原有 lesson id、`oca-v3-drafts` 和 `oca-v3-completed` key 維持不變。切換語言回到導覽，開始課程後才顯示編輯器。資料結構及演算法使用所選語言的範例；若從 HTML/CSS/SQL 進入，預設切換 JavaScript。無專屬範例的觀念課仍可閱讀，明確顯示沒有範例；不是每個語言都已有完整教材。

新增 11 堂：HTML 文件與標籤、CSS 選擇器、JS 物件、TS 型別、Python 容器、Java 類別與集合、Rust 借用與 Result、Kotlin Nullable 與 Data Class。所有 76 個課程 ID 可透過至少一個領域進入。資料結構 9 堂、演算法 13 堂；現有動畫保留，未新增完整動畫引擎。Linux Server、Git 僅規劃入口，不執行指令。Runtime、WASM 資源、CI 與第三方相依套件不變。

更新方式：覆蓋 ZIP 內對應檔案，先檢查 git diff（以之前交付的 v0.5.1 更新包為基礎，未直接取得使用者最終 main）。執行 `npm pkg set version=0.5.2`，依 TESTING.md 驗收。若本機另有客製修改，請保留並手動合併。完整 E2E 尚未執行。

## v0.5.2.1

入門課使用 `intro.json` 依技能覆寫標題與內容，保留舊 ID、草稿及進度。HTML 19 堂、CSS 17 堂；CSS 課程使用 `cssFixtures.json` 的固定 HTML 素材。導覽改為完整主內容寬度。其他技能本次僅深化入門課，完整教材仍待後續。原本的 HTML/CSS 草稿不會被覆蓋，可按還原取用新版範例。

## v0.5.2.2

Python 37、C 35、C++ 40、Go 38 堂。新增教材包含語法步驟、完整範例、預期輸出、錯誤及練習。共用基礎課以 coreNotes.json 補充語言差異。資料結構 17 堂、演算法 22 堂，新共用教材以 Python 作為參考實作，其他語言尚無專屬範例時會顯示提示。四種新動畫為獨立模型，非任意程式碼追蹤。未提供完整 35/50+ 主題或所有動畫，後續持續擴充。

## v0.5.2.3

Java 43、Rust 36、Kotlin 36 堂，涵蓋物件導向、泛型、集合、所有權、生命週期、空值安全、函數式及實作。三種技能仍為教學模式；原生執行須自行安裝 JDK、rustc 或 Kotlin。Java 21 虛擬執行緒範例需 JDK 21 以上。Rust 原生執行緒課程不保證未來 WASM 支援。

## v0.5.2.4

PostgreSQL/MySQL 各 43 堂，包含共同 SQL 與各 5 堂專屬方言。MySQL 8.0+ 教學範例在空白資料庫執行。PGlite 每次重建；隔離、列鎖需本機兩連線驗證。

## v0.5.3
資料結構 33 堂；保留原有 ID，新增 16 堂，以 Python 參考範例為主。新動畫不依賴語言或 Runtime。

## v0.5.4

演算法 52 堂、八大分類，新增 30 個唯一課程及 Python 參考範例；專屬 AlgorithmLab 不依賴 WASM。其他語言缺少範例可直接切換 Python 而不離開課程。詳見 ALGORITHMS.md。
