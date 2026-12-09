

## 30. S1–S3 寫作草稿輸入標籤維護（2026-12-09）

S1–S3 寫作練習的草稿輸入框原本只有 placeholder，沒有正式的輸入標籤。今輪已加入雙語 `<label>`，並以 `aria-describedby` 關聯字數目標資訊，讓屏幕閱讀器及鍵盤使用者能清楚知道輸入用途和作答要求。同步更新 secondary JavaScript 及 CSS cache-busting 版本，確保 GitHub Pages 載入最新標籤和樣式。

已通過草稿標籤合約、JavaScript syntax、Git whitespace、quality audit、Gemini workspace isolation audit、計分合約、difficulty distribution 及完整 `./ci-test.sh`。瀏覽器煙霧測試涵蓋登入閘門、P1–S6 答題計分及 S4–S6 限時練習；沒有建立帳戶或提交真實密碼。


## 31. P1–P6 作答欄位可辨識性優化（2026-12-09）

主頁 P1–P6 的寫作、造句及短答輸入欄位原本主要依靠 placeholder 或 `aria-label`。今輪加入可見的雙語 `<label>`，分別標示英文寫作回應、英文句子回應及英文作答，並為主頁 JavaScript 更新 cache-busting 版本至 `20261209-a11y3`。這項修訂只改善欄位辨識和鍵盤／屏幕閱讀器操作，沒有改動題目答案、計分、草稿保存或帳戶同步邏輯。

修訂後通過 P1–S6 完整 CI：JavaScript syntax、Git whitespace、P1–P6／S1–S3／S4–S6 題庫 quality audit、difficulty coverage、計分合約及瀏覽器煙霧測試均通過。煙霧測試確認 P1–P6、S1–S3 答題及 S4–S6 限時練習仍能正常完成和計分，沒有建立真實帳戶或上載學生內容。

## 32. 範文學習及長篇寫作提示關聯優化（2026-12-09）

小學範文學習區的「Try it yourself」輸入框原本只有 `aria-label`。今輪為每個範文練習建立由範文 ID 產生的唯一欄位 ID，加入可見雙語 `<label>`，並以 `aria-describedby` 關聯題目提示。主頁 P1–P6 長篇寫作輸入框亦已將最低字數說明與欄位直接關聯，學生和屏幕閱讀器可以同時取得輸入用途及字數要求。

修訂只涉及介面可及性、欄位標籤和 cache-busting 版本 `app.js?v=20261209-a11y4`，沒有改動題庫、答案、計分、草稿保存或帳戶同步。完整 CI 已通過，包括 P1–S6 題庫及 difficulty audit、計分合約、JavaScript syntax、Git whitespace、瀏覽器煙霧測試和 S4–S6 限時練習。
