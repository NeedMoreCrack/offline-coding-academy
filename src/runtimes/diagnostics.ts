export type Explanation={title:string;help:string}
export function explainError(language:string,error:string,source:string):Explanation|null {
 if(!error)return null
 if(/InternalError: interrupted/.test(error))return {title:'執行逾時',help:'程式可能有無限迴圈或計算量過大。請檢查迴圈的停止條件。'}
 if(language==='Python'){
  if(/SyntaxError/.test(error)&&/^\s*(var|let|const)\s+\w+\s*=/m.test(source))return {title:'Python 變數宣告錯誤',help:'Python 一般變數不需要 var、let 或 const。請改用 a = 1。'}
  if(/IndentationError|TabError/.test(error))return {title:'縮排錯誤',help:'Python 用縮排界定程式區塊。請確認冒號後有縮排，並統一使用四個空白。'}
  if(/NameError/.test(error))return {title:'找不到名稱',help:'請確認變數或函式已宣告，並檢查大小寫與拼字。'}
  if(/ModuleNotFoundError/.test(error))return {title:'找不到 Python 模組',help:'目前僅提供內建執行環境及標準函式庫，尚未提供第三方套件安裝。'}
 }
 if(['C','C++'].includes(language)){
  if(/file not found/.test(error))return {title:'找不到標頭檔',help:'請檢查 #include 名稱及語言。iostream 是 C++ 標準函式庫，C 請使用 stdio.h。'}
  if(/expected.*;|expected expression/.test(error))return {title:'語法錯誤',help:'請檢查錯誤行前後的分號、括號及運算式。'}
  if(/undeclared identifier/.test(error))return {title:'找不到識別名稱',help:'請先宣告變數或函式，並確認拼字。'}
  if(/連結失敗/.test(error))return {title:'連結失敗',help:'請檢查函式定義及函式庫；此 WASI 環境不支援所有原生函式庫。'}
 }
 if(/TS2322/.test(error))return {title:'TypeScript 型別不相容',help:'指定的值與變數宣告的型別不同，例如將字串指定給 number。'}
 if(/SyntaxError|syntax error/i.test(error))return {title:'語法錯誤',help:'檢查錯誤行附近的括號、引號、關鍵字或運算子。'}
 if(/ReferenceError/.test(error))return {title:'找不到變數或函式',help:'請檢查宣告、作用域及名稱拼字。'}
 if(/ZeroDivisionError|division by zero/i.test(error))return {title:'除以零',help:'請先檢查除數是否為 0。'}
 return {title:'執行或編譯失敗',help:'請閱讀下方原始錯誤訊息；此提示並非完整診斷。'}
}
