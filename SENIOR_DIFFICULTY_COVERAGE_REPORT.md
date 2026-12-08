# S4–S6 難度標籤及覆蓋率詳細報告

產生日期：2026-12-08。統計來源為 `senior-data.js` 及 `senior-extension-2.js` 至 `senior-extension-11.js`。

## 結論

題庫合共 **165** 道資料項目。Paper 3／Paper 4／Oral 合資格項目共 **54** 道；其中原有 extension 題目明確填寫 difficulty 的有 **6** 道；本次新增 `senior/senior-difficulty-data.js`，按題目 ID 為其餘 **48** 道直接補上 `difficulty` 及 `difficultyZh`。資料層載入後，54 道合資格題目均有明確雙語標籤；`senior.js` fallback 仍保留作未來資料防護。

## 按階段及技能題量／原始標籤／有效標籤

|階段|技能|題量|原始 Foundation|原始 Intermediate|原始 Advanced|原始缺失|有效 Foundation|有效 Intermediate|有效 Advanced|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|S4|grammar|10|0|0|0|10|0|0|0|
|S4|reading|15|0|0|0|15|0|0|0|
|S4|writing|2|0|0|0|2|0|0|0|
|S4|paper2|4|0|0|0|4|0|0|0|
|S4|paper3|8|1|0|0|7|8|0|0|
|S4|paper4|6|0|0|0|6|6|0|0|
|S4|listening|6|0|0|0|6|0|0|0|
|S4|oral|4|1|0|0|3|4|0|0|
|S5|grammar|10|0|0|0|10|0|0|0|
|S5|reading|15|0|0|0|15|0|0|0|
|S5|writing|2|0|0|0|2|0|0|0|
|S5|paper2|4|0|0|0|4|0|0|0|
|S5|paper3|8|0|1|0|7|0|8|0|
|S5|paper4|6|0|0|0|6|0|6|0|
|S5|listening|6|0|0|0|6|0|0|0|
|S5|oral|4|0|1|0|3|0|4|0|
|S6|grammar|10|0|0|0|10|0|0|0|
|S6|reading|15|0|0|0|15|0|0|0|
|S6|writing|2|0|0|0|2|0|0|0|
|S6|paper2|4|0|0|0|4|0|0|0|
|S6|paper3|8|0|0|1|7|0|0|8|
|S6|paper4|6|0|0|0|6|0|0|6|
|S6|listening|6|0|0|0|6|0|0|0|
|S6|oral|4|0|0|1|3|0|0|4|

## 相關技能覆蓋率（資料層補全後）

- **paper3**：24 道，原有 extension 欄位完整 3/24（13%）；資料層補全後 24/24（100%）。
- **paper4**：18 道，原有 extension 欄位完整 0/18（0%）；資料層補全後 18/18（100%）。
- **oral**：12 道，原有 extension 欄位完整 3/12（25%）；資料層補全後 12/12（100%）。

## 本次資料層補全的 48 道題目

- S4 / oral / s4-oral / s4-o01 → 資料層補為 Foundation
- S4 / oral / s4-oral / s4-o02 → 資料層補為 Foundation
- S4 / oral / s4-oral / s4-o03 → 資料層補為 Foundation
- S5 / oral / s5-oral / s5-o01 → 資料層補為 Intermediate
- S5 / oral / s5-oral / s5-o02 → 資料層補為 Intermediate
- S5 / oral / s5-oral / s5-o03 → 資料層補為 Intermediate
- S6 / oral / s6-oral / s6-o01 → 資料層補為 Advanced
- S6 / oral / s6-oral / s6-o02 → 資料層補為 Advanced
- S6 / oral / s6-oral / s6-o03 → 資料層補為 Advanced
- S4 / paper3 / s4-paper3 / s4-p3-01 → 資料層補為 Foundation
- S5 / paper3 / s5-paper3 / s5-p3-01 → 資料層補為 Intermediate
- S6 / paper3 / s6-paper3 / s6-p3-01 → 資料層補為 Advanced
- S4 / paper3 / s4-paper3-data / s4-p3d-01 → 資料層補為 Foundation
- S4 / paper3 / s4-paper3-data / s4-p3d-02 → 資料層補為 Foundation
- S4 / paper3 / s4-paper3-data / s4-p3d-03 → 資料層補為 Foundation
- S5 / paper3 / s5-paper3-data / s5-p3d-01 → 資料層補為 Intermediate
- S5 / paper3 / s5-paper3-data / s5-p3d-02 → 資料層補為 Intermediate
- S5 / paper3 / s5-paper3-data / s5-p3d-03 → 資料層補為 Intermediate
- S6 / paper3 / s6-paper3-data / s6-p3d-01 → 資料層補為 Advanced
- S6 / paper3 / s6-paper3-data / s6-p3d-02 → 資料層補為 Advanced
- S6 / paper3 / s6-paper3-data / s6-p3d-03 → 資料層補為 Advanced
- S4 / paper4 / s4-paper4-decisions / s4-p4d-01 → 資料層補為 Foundation
- S4 / paper4 / s4-paper4-decisions / s4-p4d-02 → 資料層補為 Foundation
- S4 / paper4 / s4-paper4-decisions / s4-p4d-03 → 資料層補為 Foundation
- S5 / paper4 / s5-paper4-decisions / s5-p4d-01 → 資料層補為 Intermediate
- S5 / paper4 / s5-paper4-decisions / s5-p4d-02 → 資料層補為 Intermediate
- S5 / paper4 / s5-paper4-decisions / s5-p4d-03 → 資料層補為 Intermediate
- S6 / paper4 / s6-paper4-decisions / s6-p4d-01 → 資料層補為 Advanced
- S6 / paper4 / s6-paper4-decisions / s6-p4d-02 → 資料層補為 Advanced
- S6 / paper4 / s6-paper4-decisions / s6-p4d-03 → 資料層補為 Advanced
- S4 / paper3 / s4-paper3-triangulate / s4-p3x-01 → 資料層補為 Foundation
- S4 / paper3 / s4-paper3-triangulate / s4-p3x-02 → 資料層補為 Foundation
- S4 / paper3 / s4-paper3-triangulate / s4-p3x-03 → 資料層補為 Foundation
- S5 / paper3 / s5-paper3-triangulate / s5-p3x-01 → 資料層補為 Intermediate
- S5 / paper3 / s5-paper3-triangulate / s5-p3x-02 → 資料層補為 Intermediate
- S5 / paper3 / s5-paper3-triangulate / s5-p3x-03 → 資料層補為 Intermediate
- S6 / paper3 / s6-paper3-triangulate / s6-p3x-01 → 資料層補為 Advanced
- S6 / paper3 / s6-paper3-triangulate / s6-p3x-02 → 資料層補為 Advanced
- S6 / paper3 / s6-paper3-triangulate / s6-p3x-03 → 資料層補為 Advanced
- S4 / paper4 / s4-paper4-advanced / s4-p4x-01 → 資料層補為 Foundation
- S4 / paper4 / s4-paper4-advanced / s4-p4x-02 → 資料層補為 Foundation
- S4 / paper4 / s4-paper4-advanced / s4-p4x-03 → 資料層補為 Foundation
- S5 / paper4 / s5-paper4-advanced / s5-p4x-01 → 資料層補為 Intermediate
- S5 / paper4 / s5-paper4-advanced / s5-p4x-02 → 資料層補為 Intermediate
- S5 / paper4 / s5-paper4-advanced / s5-p4x-03 → 資料層補為 Intermediate
- S6 / paper4 / s6-paper4-advanced / s6-p4x-01 → 資料層補為 Advanced
- S6 / paper4 / s6-paper4-advanced / s6-p4x-02 → 資料層補為 Advanced
- S6 / paper4 / s6-paper4-advanced / s6-p4x-03 → 資料層補為 Advanced

## 解讀及限制

1. Foundation／Intermediate／Advanced 是本網站的自訂教學分層，並非官方 HKDSE 等級、評分或預測結果。
2. 本次 48 道補全以明確題目 ID map 寫入資料層；S4＝Foundation、S5＝Intermediate、S6＝Advanced。已有明確 difficulty 的題目不會被覆蓋。
3. Grammar、Reading、Writing、Paper 2 及一般 Listening 題目不是全部都使用 difficulty 欄位，因此不應把它們的「沒有標籤」解讀為題目沒有程度設計。
4. Paper 3／Paper 4／Oral 的資料層、UI 及審計覆蓋率均為 100%；`senior-difficulty-source-audit.js` 會逐項驗證 48 個 ID、級別、雙語欄位及模組分類。

## 驗證結果（2026-12-08）

- `node senior-difficulty-source-audit.js`：passed；explicit assignments **48/48**，eligible items **54/54**。
- `node senior-english-audit.js`：passed；S4–S6 各技能最低題量及 Paper 3／Paper 4／Oral 雙語 difficulty 均通過。
- `node senior-content-audit.js`：passed；按網站實際一次載入的 extension 2–11，45 個模組、165 個 unique item IDs 逐題通過；Grammar、Reading、Listening、Paper 2、Paper 3、Oral 及 Writing 的雙語欄位、四選一答案、解析／提示及 scaffold 均通過。
- `./ci-test.sh`：passed；包括品質審計、S1–S3 審計、P1–S6 scoring contract、所有 JavaScript syntax、`git diff --check` 及本地 Chromium smoke test。
