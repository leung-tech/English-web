## 15. P1–P6 Writing、Listening 及範文 quiz 複核（2026-12-09）

本輪在公開 GitHub Pages 以 402×874 CSS viewport 測試 P1–P6 的 Writing 及 Listening 路線，共 12 個級別／技能流程。Writing textarea 可輸入並保留本機草稿；Listening 的播放入口、選項選取及核對 feedback 均正常。測試沒有建立帳戶，也沒有上載寫作內容。

另外直接進入 P4–P6 `writing-models` 模組，逐級確認範文選擇器、學習分頁及互動 correction quiz。高分範文頁及 quiz feedback 全部通過。今輪沒有發現需要修改的正式題目、答案、解析、排版或互動程式；完整 CI 及先前的 P1–S6 smoke 結果維持通過。


## 16. 帳戶流程及手機表單維護複核（2026-12-09）

本輪重新檢查帳戶頁的 Firebase Email/Password 登入、註冊切換、密碼顯示／隱藏、返回網址限制、帳戶連結及手機表單。`returnTo` 只接受同一公開來源下的 `/English-web/` 路徑，沒有發現跨站跳轉問題。登入及註冊仍在同一頁處理，沒有加入社交登入，也沒有上載寫作或口語內容。

帳戶錯誤提示已補充無效電郵、登入嘗試過多、網絡連線失敗等常見情況的中英雙語說明。Firebase 密碼規則維持最少 6 個字元，與 Firebase Email/Password 服務要求一致。

本輪 `./ci-test.sh` 完整通過，包含 P1–S6 題庫審計、990 個 S1–S3 題目、45 個 S4–S6 模組／165 個唯一題目、difficulty coverage、計分合約、JavaScript syntax、Git whitespace 及 P1–S6 browser smoke。`deep-audit-cdp.js` 亦通過 desktop、iPad、iPhone 14 及 iPhone 17 CSS viewport；P1–P6、S1–S3、S4–S6 入口及管理員介面隔離均正常。測試沒有建立帳戶或提交真實密碼。


## 17. 雙語文件語言及屏幕閱讀器維護複核（2026-12-09）

帳戶頁及 S4–S6 高中頁包含大量繁體中文導引、提示和按鈕文字，但原本的 HTML 文件語言標記為英文。今輪已將兩頁改為 `lang="zh-Hant"`，讓屏幕閱讀器以繁體中文作主要發音語言；頁面視覺、路由、Firebase 帳戶流程及練習互動不變。

本輪 JavaScript syntax、HTML language metadata、Git whitespace 及完整 `./ci-test.sh` 均通過。CI 再次確認 P1–S6 題庫、990 個 S1–S3 題目、45 個 S4–S6 模組／165 個唯一題目、difficulty coverage、計分合約及 browser smoke 全部通過。`deep-audit-cdp.js` 在 desktop、iPad、iPhone 14 及 iPhone 17 CSS viewport 亦全部通過，沒有建立帳戶或提交真實密碼。


## 18. S1–S6 本機資料說明及實際行為一致性複核（2026-12-09）

程式檢查發現 S1–S3 及 S4–S6 頁面的原有提示寫成「只保存登入帳戶，不保留本機進度或草稿」，但實際程式會把練習進度、草稿、Paper 2 自我檢查及 Paper 3 筆記保存在瀏覽器。今輪已修正文案及進度標籤，清楚說明瀏覽器本機保存；登入後核對的客觀題結果可同步至私人帳戶。清除本機進度及草稿按鈕維持可用。

本輪 privacy-copy contract、JavaScript syntax、Git whitespace 及完整 `./ci-test.sh` 均通過。`deep-audit-cdp.js` 在 desktop、iPad、iPhone 14 及 iPhone 17 CSS viewport 亦通過 P1–P6、S1–S3、S4–S6 入口及管理員介面隔離測試。沒有建立帳戶或提交真實密碼。


## 19. P1–P6 首頁及帳戶同步提示複核（2026-12-09）

程式檢查發現首頁及 `account-sync.js` 的訪客提示仍寫成「結果不會儲存在此瀏覽器」，但 P1–P6 會在本機保存統計、錯題溫習清單及初小學習追蹤；S1–S6 亦會保存本機進度及草稿。今輪已改為清楚說明訪客練習的進度及草稿可能留在瀏覽器，登入後才會保存到私人帳戶；已登入提示亦明確指出客觀題結果可同步，而寫作及口語內容不會上載。

首頁進度卡已改為「Browser + account」，Review 頁亦改為說明本機溫習清單與帳戶歷史的分別。`STORAGE_COPY_CONTRACT`、JavaScript syntax、Git whitespace、完整 `./ci-test.sh` 及 `deep-audit-cdp.js` 全部通過。測試涵蓋 desktop、iPad、iPhone 14 及 iPhone 17 CSS viewport，沒有建立帳戶或提交真實密碼。



## 20. 公開部署快取版本維護（2026-12-09）

首頁、S1–S3 頁面及 S4–S6 頁面原本以 2026-12-08 的 query string 載入共用 `account-sync.js`。帳戶頁的 `app.js` 亦沒有版本 query string。今輪已更新為新的 cache-busting 版本，確保 GitHub Pages 及瀏覽器在發布同步提示修訂後會重新載入最新程式。

這項修訂只涉及 HTML script 引用，沒有改動題目、答案、計分、Firebase 資料邊界或本機寫作／口語保存方式。`node --check`、HTML 引用檢查、`git diff --check`、完整 `./ci-test.sh`、quality audit 及 Gemini workspace isolation audit 均通過。


## 21. S4–S6 導覽無障礙及共用樣式快取維護（2026-12-09）

S4–S6 頁面的頂部 `nav` 原本沒有 `aria-label`，屏幕閱讀器未能把它識別為主要導覽。今輪已加入繁體中文主要導覽標籤。P1–P6、S1–S3 及 S4–S6 共用的帳戶同步樣式、限時練習樣式及手機無障礙樣式亦已更新 cache-busting 版本，確保公開部署會載入最新版本。

本輪的無障礙／快取合約、quality audit、Gemini workspace isolation audit、JavaScript syntax、Git whitespace 及完整 `./ci-test.sh` 均通過。browser smoke 覆蓋登入閘門、P1–S6 答題計分及 S4–S6 限時練習；沒有建立帳戶或提交真實密碼。


## 22. 帳戶動態提示的屏幕閱讀器支援（2026-12-09）

帳戶頁的登入失敗、註冊提示、帳戶暫停提示及起始年級保存結果會動態更新畫面，但原本沒有 `role` 及明確的 live-region 語意。今輪已把錯誤訊息標記為 `role="alert"` 及 `aria-live="assertive"`，一般狀態訊息標記為 `role="status"` 及 `aria-live="polite"`，並加入 `aria-atomic="true"`，讓屏幕閱讀器能完整讀出雙語提示。

帳戶 `app.js` cache-busting 版本已更新。`node --check`、帳戶無障礙合約、quality audit、Gemini workspace isolation audit、完整 `./ci-test.sh` 及 Git whitespace 檢查全部通過；browser smoke 沒有建立帳戶或提交真實密碼。


## 23. 帳戶手機觸控尺寸及高中頁主題色（2026-12-09）

帳戶頁按鈕原本設定為最少 42px 高，低於本網站手機互動採用的 44px 觸控基準。今輪已提升至 44px，登入、註冊、顯示／隱藏密碼、保存年級及帳戶管理按鈕均沿用同一尺寸。S4–S6 頁原本沒有手機瀏覽器 `theme-color`，已補上深藍色主題色，令流動裝置瀏覽器外框與高中頁視覺一致。

帳戶樣式表已加入 cache-busting 版本。手機／metadata contract、JavaScript syntax、quality audit、Gemini workspace isolation audit、完整 `./ci-test.sh` 及 Git whitespace 檢查全部通過。`deep-audit-cdp.js` 亦通過 desktop、iPad、iPhone 14 及 iPhone 17 CSS viewport。


## 24. 帳戶頁手機 metadata 一致性（2026-12-09）

帳戶頁是四個公開入口中唯一沒有 `theme-color` 及 `description` 的頁面。今輪已加入深藍色 `theme-color`，令手機瀏覽器外框與帳戶介面一致；同時加入雙語描述，並保留 `robots=noindex`，不改變帳戶頁的私人入口定位。

公開頁面 metadata contract、帳戶 syntax、quality audit、Gemini workspace isolation audit、完整 `./ci-test.sh` 及 Git whitespace 檢查全部通過。公開部署狀態維持成功，沒有建立帳戶或提交真實密碼。


## 25. 帳戶 live region 公告範圍收窄（2026-12-09）

帳戶頁外層 `#app` 原本設有 `aria-live="polite"`，而登入錯誤及狀態提示本身已設有獨立的 `alert/status` live region。兩層可能令屏幕閱讀器重複讀出整個動態表單。今輪已移除外層 live region，只保留提示元件本身的精準公告，讓錯誤以 assertive、一般狀態以 polite 方式讀出一次。

live-region contract、帳戶 syntax、quality audit、Gemini workspace isolation audit、完整 `./ci-test.sh` 及 Git whitespace 檢查全部通過。browser smoke 覆蓋 P1–S6 答題計分及限時練習，沒有建立帳戶或提交真實密碼。

## 26. 中學頁面 live region 公告範圍收窄（2026-12-09）

S1–S3 原本把整個 `main#secondary-app` 設為 `aria-live="polite"`，S4–S6 亦把整個練習 workspace 設為 live region。由於每次轉題、顯示提示或重繪都會更新大量內容，屏幕閱讀器可能重複讀出整個長篇練習。今輪已移除兩個外層 live region，改為在頁面外層加入隱藏但可被輔助技術讀取的 `role="status"`，只公告目前階段、模組及題號；視覺版面及互動流程不變。

已通過 S1–S3、S4–S6 JavaScript syntax、quality audit、Gemini workspace isolation audit、Git whitespace 及完整 `./ci-test.sh`。browser smoke 再次通過登入閘門、P1–S6 答題計分及 S4–S6 限時練習；沒有建立帳戶或提交真實密碼。

## 27. 小學答題回饋及限時計時器公告優化（2026-12-09）

P1–P6 答題頁的 feedback 原本沒有明確的屏幕閱讀器公告語意；限時練習則把整個計時區設為 `aria-live="polite"`，導致倒數每秒更新時可能反覆播報。今輪已為答題 feedback 加入精準的 `role="status"`、`aria-live="polite"` 及 `aria-atomic="true"`，並把 live region 從整個計時區收窄至考試狀態文字。倒數仍會正常顯示，但不再每秒觸發語音公告。

已通過 P1–S6 完整 CI、quality audit、Gemini workspace isolation audit、JavaScript syntax、計分合約、Git whitespace 及 browser smoke。P1–P6、S1–S3、S4–S6 答題與 S4–S6 限時練習全部通過；沒有建立帳戶或提交真實密碼。
