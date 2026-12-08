# P1–P6 計分邏輯詳細報告

日期：2026-12-08

## 1. 題目分類

P1–P6 由 `/app.js` 控制。每一題主要按以下優先次序判定：

1. `item.selfCheck`：Writing／Speaking 等自我檢查，只有學生勾選 `confirmed` 才算完成。
2. `item.writingTask`：文字寫作自我檢查，以 `wordCount(answer) >= minWords` 判定完成；不評核文法、內容、組織或寫作質素。
3. `item.options`：四選一或其他選擇題，以 `String(answer) === item.answer` 比較答案。
4. 其他文字題：以 `normalize(answer) === normalize(item.answer)` 比較，會移除部分標點並統一大小寫及空格。

所有題目結果保存於目前練習 session 的 `session.results[index]`，形式為 `{ correct, answer }`。

## 2. 客觀題計分

一般結果頁使用：

```js
const objectiveIndexes = state.session.questions
  .map((item, index) => (!item.selfCheck && !item.writingTask ? index : null))
  .filter((index) => index !== null);
const correct = objectiveIndexes.filter((index) => results[index]?.correct).length;
const total = objectiveIndexes.length;
const score = total ? Math.round(correct / total * 100) : 0;
```

因此 Writing、Speaking 及其他 `selfCheck` 題不會進入客觀題分母或百分比。若一個 session 沒有客觀題，百分比會顯示為 0，而不會出現 `NaN`。

答錯的客觀題會加入本機錯題溫習清單；答對後會從清單移除。帳戶同步只在 `!item.selfCheck && !item.writingTask` 時呼叫 `recordObjective()`。

## 3. Writing 自我檢查

`writingTask` 不會產生語言質素分數。系統只檢查：

- 有否輸入內容；
- 字數是否達到 `item.writingTask.minWords`；
- 完成後顯示「Writing draft recorded」類型的完成回饋。

文章草稿留在瀏覽器本機，不會上載、同步帳戶或自動評分。主觀寫作不會加入客觀錯題溫習清單，也不會寫入 Firebase objective progress。

## 4. Speaking／Self-check

`selfCheck` 題只有在學生勾選確認後完成，`correct` 代表「已完成自我檢查」，不是口語能力分數。系統不會分析發音、流暢度、文法或內容，也不會把口語質素轉換為百分比。

口語示範及語音播放使用瀏覽器 `speechSynthesis`；沒有 AI 評分或上載音訊流程。

## 5. 限時測驗

`startPractice()` 只把有 `options`、且不是 `selfCheck`／`writingTask` 的題目納入 `objectiveTotal`。`timed-practice.js`：

- 每條題目以題目 ID 作 key；
- 同一題只會記錄一次；
- `summary()` 回傳 `total`、`attempted`、`correct`、`unanswered` 及百分比；
- 時間到或按交卷後，未作答題不會被當作答錯，只列為 `unanswered`。

## 6. 本機統計修正後的邊界

目前 `stats.completed` 及 `stats.correct` 只計客觀題；Writing／Speaking／Self-check 完成次數另存於 `stats.selfChecks`。技能統計 `stats.skills` 亦只增加客觀題。

這與結果頁及 Firebase objective-only 同步邊界一致，避免主觀自我檢查令本機客觀正確率看似上升。

## 7. 已核對的風險

- 四選一答案比較目前採用字串化後比較；既有題庫審計已檢查答案索引／答案值的基本完整性。
- 主觀題是完成記錄，不是能力評分；頁面文案應繼續保留此限制。
- `recordJuniorProgress()` 只處理 P1–P3 指定的 Phonics 及 Listening lab 題型，不會把一般 Writing／Speaking 自我檢查計入 Junior phonics/listening tracker。
- 若瀏覽器禁止 localStorage，`app.js` 會退回記憶體暫存；此時重新整理後資料不能恢復，但不會影響答題流程或帳戶同步邊界。
