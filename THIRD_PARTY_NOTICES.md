# 第三方授權（開發階段，尚未完整稽核）
本專案保留上傳者的相依設定，未擅自替原始碼指定著作權人或授權。公開發布前由專案擁有者決定專案 LICENSE（先前建議 MIT）。

- Vue、Monaco Editor、QuickJS、Vite 等：依各套件附帶授權。
- TypeScript：Apache-2.0；包含標準庫聲明及第三方聲明。
- Pyodide：MPL-2.0；CPython、標準函式庫及其他元件有各自授權。散布時須提供對應來源取得方式並保留聲明。https://github.com/pyodide/pyodide
- PGlite：Apache-2.0 / PostgreSQL License；https://github.com/electric-sql/pglite
- QuickJS Emscripten：https://github.com/justjake/quickjs-emscripten

prepare-runtimes 腳本只複製直接依賴中存在的授權文件，尚非完整 SBOM 或第三方授權集合。發布 dist 前需補足所有間接依賴及 WASM 原始碼取得方式、Python 套件內缺少的授權文件。
