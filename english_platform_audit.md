

## 15. P1–P6 Writing、Listening 及範文 quiz 複核（2026-12-09）

本輪在公開 GitHub Pages 以 402×874 CSS viewport 測試 P1–P6 的 Writing 及 Listening 路線，共 12 個級別／技能流程。Writing textarea 可輸入並保留本機草稿；Listening 的播放入口、選項選取及核對 feedback 均正常。測試沒有建立帳戶，也沒有上載寫作內容。

另外直接進入 P4–P6 `writing-models` 模組，逐級確認範文選擇器、學習分頁及互動 correction quiz。高分範文頁及 quiz feedback 全部通過。今輪沒有發現需要修改的正式題目、答案、解析、排版或互動程式；完整 CI 及先前的 P1–S6 smoke 結果維持通過。


## 16. 帳戶流程及手機表單維護複核（2026-12-09）

本輪重新檢查帳戶頁的 Firebase Email/Password 登入、註冊切換、密碼顯示／隱藏、返回網址限制、帳戶連結及手機表單。`returnTo` 只接受同一公開來源下的 `/English-web/` 路徑，沒有發現跨站跳轉問題。登入及註冊仍在同一頁處理，沒有加入社交登入，也沒有上載寫作或口語內容。

帳戶錯誤提示已補充無效電郵、登入嘗試過多、網絡連線失敗等常見情況的中英雙語說明。Firebase 密碼規則維持最少 6 個字元，與 Firebase Email/Password 服務要求一致。

本輪 `./ci-test.sh` 完整通過，包含 P1–S6 題庫審計、990 個 S1–S3 題目、45 個 S4–S6 模組／165 個唯一題目、difficulty coverage、計分合約、JavaScript syntax、Git whitespace 及 P1–S6 browser smoke。`deep-audit-cdp.js` 亦通過 desktop、iPad、iPhone 14 及 iPhone 17 CSS viewport；P1–P6、S1–S3、S4–S6 入口及管理員介面隔離均正常。測試沒有建立帳戶或提交真實密碼。
