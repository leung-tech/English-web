

## 28. JavaScript cache-busting 一致性維護（2026-12-09）

程式修訂後重新檢查公開頁面的 script query string，發現 P1–P6、S1–S3 及 S4–S6 的主要 JavaScript 仍使用上一輪版本號。瀏覽器可能因此繼續使用舊 JavaScript，令已完成的提示及互動修訂未能即時生效。今輪已分別更新 `app.js?v=20261209-a11y1`、`secondary.js?v=20261209-a11y2` 及 `senior.js?v=20261209-a11y2`，令 HTML 載入版本與目前原始碼一致。

`node --check`、quality audit、Gemini workspace isolation audit、計分合約、difficulty distribution、`git diff --check` 及完整 `./ci-test.sh` 全部通過。瀏覽器煙霧測試涵蓋登入閘門、P1–S6 答題計分及 S4–S6 限時練習；沒有建立帳戶或提交真實密碼。
