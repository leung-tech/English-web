# S1–S3 Difficulty Metadata 覆蓋報告

產生日期：2026-12-08。

## 結論

S1–S3 **需要** difficulty metadata 機制。原有題庫雖然按 S1、S2、S3 分開，controller 亦有 stage/module registry，但題目資料沒有統一的 `difficulty`／`difficultyZh` 契約；原有 `level` 主要只用來分辨一般寫作與 `advancedWriting`，不能代表所有文法、詞彙、閱讀、聆聽、遊戲及綜合題目的程度。

本次新增 `secondary-difficulty-data.js` 作為資料層 registry，並在 `secondary.js` 的 normalization 邊界套用 metadata。這種做法同時支援：

- object 題目直接寫入 `difficulty` 及 `difficultyZh`；
- 舊有 tuple 題目以題目 ID registry 補上資料，不需要冒險逐一改動數千個 tuple；
- 動態產生的聆聽題保留 stage fallback；
- 來源 audit 可在 CI 中驗證 ID、階段及雙語標籤；
- 學生題目卡可看到簡短的中英難度標籤。

## 內部教學分層

|階段|英文標籤|中文標籤|用途|
|---|---|---|---|
|S1|Core|基礎|鞏固初中早期核心文法、詞彙及直接理解能力|
|S2|Developing|發展中|發展語境化語言運用、證據閱讀及有組織表達|
|S3|Bridge|銜接|銜接高中／DSE 前的較複雜文法、推理、資料運用及寫作|

這些是本網站的教學分層，不是官方 HKDSE 等級、分數或預測結果。

## 覆蓋結果

`node secondary-difficulty-source-audit.js` 結果：

|階段|可識別 ID|已註冊 difficulty|覆蓋率|
|---|---:|---:|---:|
|S1|332|332|100%|
|S2|361|361|100%|
|S3|262|262|100%|
|合計|955|955|100%|

「可識別 ID」包括資料 object 的 `id` 以及舊 tuple 格式第一欄中符合 `s1-*`、`s2-*` 或 `s3-*` 的題目 ID。沒有穩定題目 ID 的純素材、標題、選項及非題目陣列不會被誤當作題目。

## 實作位置

- `secondary-difficulty-data.js`：資料層 registry 及 object metadata 補全。
- `secondary/index.html`：在所有 S1–S3 題庫 script 後、`secondary.js` 前載入 metadata。
- `secondary/secondary.js`：在共用 `itemsFor()` normalization 邊界套用 metadata，涵蓋 tuple、object 及動態 listening item。
- `secondary/secondary.css`：顯示雙語 difficulty tag。
- `secondary-difficulty-source-audit.js`：CI source coverage audit。
- `browser-smoke-test.js`：確認 S1、S2、S3 題目卡實際顯示 `Core`、`Developing` 或 `Bridge`。

## CI 驗證

`./ci-test.sh` 已通過：

- S1–S3 題庫數量及內容 audit；
- S1–S3 vocabulary runtime audit，136 道 vocabulary 題通過；
- S1–S3 explicit difficulty source audit，955/955；
- S4–S6 題庫及 48 道 difficulty data-layer audit；
- P1–S6 scoring contract audit；
- 全部 JavaScript syntax check；
- `git diff --check`；
- P1–S6 browser smoke test。

## 限制及日後維護

1. 新增 S1–S3 題目時應提供穩定的 `s1-`、`s2-` 或 `s3-` ID；沒有 ID 的題目不能可靠地進行 source coverage audit。
2. 新增題目若不是一般階段難度，日後可在 object 上明確指定 `difficulty`／`difficultyZh`；資料層只會為缺少欄位的題目補上預設分層，不會覆蓋已有值。
3. `Core`、`Developing`、`Bridge` 不應在 UI 中被解讀為正式考試等級；頁面保留原創練習及非官方評核提示。
4. Writing、Speaking 仍然只供本機自我檢查，不會因新增 difficulty metadata 而變成自動評分或帳戶同步資料。
