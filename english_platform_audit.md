# English Platform 深度檢測報告

**檢測日期：** 2026-12-08（香港時間）  
**環境：** Manus sandbox 雲端虛擬機、Ubuntu、Chromium headless CDP、Python 靜態 HTTP server  
**專案：** `/home/ubuntu/English-web`  
**檢測基線 commit：** `f2a5564`（Audit all senior English items）  
**本輪產物發布 commit：** `e4d8cc6`（Add deep platform audit artifacts；包含本報告、測試工具及截圖）  
**公開網址：** <https://leung-tech.github.io/English-web/>  
**架構：** GitHub Pages 靜態 Vanilla HTML/CSS/JavaScript；Firebase Email/Password 帳戶及 objective-only Firestore bridge。

## 1. 執行摘要

本輪已完成不需真實登入資料的公開端、訪客端、題庫結構、計分、限時練習、RWD 截圖、瀏覽器狀態操作、LocalStorage/cookie 篡改邊界及原始碼安全審計。完整 `./ci-test.sh` 通過，包含 P1–S6 題庫及內容審計、165 道 S4–S6 item-level audit、難度覆蓋、計分合約、JavaScript syntax、whitespace 及 P1–S6 browser smoke test。

沒有學生測試帳號或老師測試帳號，故沒有猜測帳密、沒有建立新帳戶、沒有提交密碼、沒有上載作品。登入後 RBAC、老師後台 CRUD、批量匯入及跨帳戶報表項目標記為 **BLOCKED / NOT EXECUTED**，不是通過。靜態來源亦確認目前公開 English-web 沒有老師後台路由、題庫 CRUD API、CSV/Excel/Word import UI 或自建成績管理 API；因此上述項目對這個公開靜態版本屬 **N/A**，而不是可宣稱的 403 後端驗證。

## 2. 測試矩陣

| 範圍 | 方法 | 結果 | 備註 |
|---|---|---:|---|
| 根頁登入閘門 | headless Chromium | PASS | 顯示 login/register 選擇及 `Continue as Guest` |
| Firebase account 入口 | headless Chromium + HTTP | PASS | 密碼欄及 submit 存在；沒有提交真實資料 |
| P1–P6 客觀題 | 既有 smoke + 深度 script | PASS | 每級可進入、選答案、核對、回饋、計分 |
| S1–S3 | smoke + 深度 script | PASS | stage 入口及 scoreable 入口存在；CI 題庫審計通過 |
| S4–S6 | smoke + 深度 script | PASS | grammar/timed practice、完成及分數結果通過 |
| RWD screenshots | Chromium `1920x1080`, `768x1024`, `390x844`, `402x874` | PASS | 41 張：四種 viewport 根頁、P1 guest、S1–S6；iPhone 17 另有 P1–P6 逐級截圖 |
| F5 / refresh | headless flow | PASS | P1–P6 各在初步作答後刷新，頁面仍可正常載入 |
| 連續快速操作 | automated click sequence | PASS | 連續選擇、核對、下一題流程沒有 JS 例外或卡死 |
| LocalStorage/cookie tampering | headless flow | PASS（邊界） | 寫入 `role=admin` 後沒有出現老師／管理員 UI；不等同後端 RBAC |
| Timer cleanup | source + timed smoke | PASS | `stopExamTimer` / `clearInterval` 在切換、完成及結束路徑使用 |
| Network/API 邊界 | source、靜態載入觀察 | PASS（限制已記錄） | 未發現題庫 fetch/XHR API；答案／解析存在已下載 JavaScript，見第 4 節 |
| XSS | source review + escaped rendered fields | PASS（已覆蓋路徑） | 題目、選項、解析、hint、draft 顯示路徑普遍使用 `escape()` |
| SQL injection | source review | N/A | 沒有 SQL、資料庫 query 或公開 CRUD endpoint |
| 老師 RBAC 登入 | 需要 credentials | BLOCKED | 未提供老師帳密；不可猜測或建立真實帳戶 |
| 學生越權存取老師 API | 需要 credentials + backend | BLOCKED / N/A | 公開版本沒有老師 API；無法用靜態頁宣稱 403 |
| 跨年級帳戶權限 | 需要 credentials + backend policy | BLOCKED | 公開題庫是前端可載入內容，不是帳戶隔離卷庫 |
| 題庫 CRUD | 需要老師後台 | N/A | 目前沒有老師後台 CRUD UI/API |
| CSV / Excel / Word 匯入 | 需要匯入 UI | N/A | 目前沒有 file-import UI |
| 成績報表交叉核對 | 需要真實帳戶紀錄 | BLOCKED | 本輪沒有建立或修改任何 Firebase 使用者資料 |
| Slow 3G | browser network throttling | NOT EXECUTED | 本輪使用本地靜態 HTTP；狀態及 timer 已測，未把結果誤報為 Slow 3G 壓測 |
| 800+ 字 synthetic reading | synthetic fixture | NOT EXECUTED | 專案沒有專用 800 字／10 題 fixture；已測實際閱讀入口及文字換行基本路徑 |

## 3. 自動化驗證結果

### 完整 CI

`./ci-test.sh` **PASSED**：

- P1–P6 primary/shared quality audit：通過；包括 6 grades、7 writing models、28 writing quiz items、P1–P6 擴充及 no-AI flow contract。
- S1–S3 vocabulary runtime、curriculum alignment、complete audit：通過。
- S1–S3 identifiable IDs：990，Core 332、Developing 361、Bridge 297，100% metadata coverage。
- S4–S6 content/difficulty audit：每級 Grammar 10、Reading 15、Writing 2、Paper 2 4、Paper 3 8、Listening 6、Oral 10。
- S4–S6 item-level content audit：45 modules、165 unique IDs，通過。
- S4–S6 difficulty source：54 eligible items，100% coverage；Foundation/Intermediate/Advanced 各 18。
- P1–S6 scoring contract：16 checks 通過。
- JavaScript syntax、`git diff --check`：通過。
- P1–S6 browser smoke：login gate、guest flow、答題、回饋、計分及 S4–S6 timed practice 通過。

### 深度 headless 測試

`deep-audit-cdp.js` 使用系統 Chromium 的 DevTools Protocol，沒有建立帳戶或接觸 Firebase 密碼。測試通過：

1. root login gate、guest link、account link 目標。
2. P1–P6 每級選取 language module、開始練習、選擇、核對、讀取 feedback、下一題及刷新。
3. S1/S2/S3 stage entry 及 S4/S5/S6 stage entry。
4. 在 localStorage 與 cookie 寫入偽造 `role=admin` 後重新載入，沒有管理員 UI 外露。
5. Desktop / iPad / iPhone 14 三組 viewport screenshot。
6. iPhone 17 CSS viewport 模擬 `402x874`：P1–P6 逐級練習頁、S1–S6 stage 頁及帳戶登入／註冊／錯誤提示截圖。
7. 手機帳戶互動：登入／註冊切換、display name／account type／consent 欄位、密碼顯示／隱藏、短密碼錯誤提示；只使用 `layout-test-invalid@example.invalid` 合成值，沒有建立帳戶。

## 4. 安全與資料邊界審計

### 已驗證的安全／隱私項目

- 公開根頁先顯示登入／註冊選擇，仍保留清晰訪客入口。
- 寫作、口語草稿在前端 localStorage／瀏覽器狀態處理；程式及 CI contract 沒有將寫作／口語內容送至 Firebase 或自動評分。
- account bridge 的同步範圍是 objective practice 結果，不是 writing/speaking 內容。
- 題目資料輸出至 `innerHTML` 的動態題目文字大多先經 `escape()`；包括題目、選項、雙語解析、hint、audio script、role card、writing model、paper source 及 rubric。
- source review 沒有 SQL query、server-side SQL、admin REST endpoint 或可供 SQL injection 的輸入層。
- P1 timer、S1–S3 timer、S4–S6 timer 均找到清理路徑；切換 stage/skill/module、交卷及 expire 路徑有 `clearInterval` 或 `stopExamTimer`。
- 未發現 Google/Microsoft/Apple/Facebook social-login flow；公開帳戶頁保留 Firebase Email/Password 邊界。

### 必須如實保留的靜態網站限制

答案與 explanation 不是交卷後才由後端回傳。題庫及 answer index 已隨 JavaScript 靜態 payload 載入瀏覽器，任何熟悉 DevTools 的使用者都可以閱讀已下載腳本。這是目前「GitHub Pages + 靜態前端」設計限制，不是本輪可以透過 escape 或 UI 隱藏解決的後端保密模型。若日後要防止答案在交卷前可取得，必須新增受權限保護的 server-side question API／評分服務；這會改變目前零後端、Firebase Spark 靜態架構及成本假設。

本輪 Network 觀察沒有發現題庫 fetch/XHR API；主要資源是靜態 JavaScript。`audit-artifacts/network/browser-observations.json` 保存了測試頁所載入的 script 清單及 DOM 觀察結果。

## 5. 風險清單及建議

| 風險 | 等級 | 建議 |
|---|---|---|
| 答案／解析包含在前端 payload | 中 | 若出版級防作弊要求高，將題目及評分移到受保護後端；否則在產品聲明中清楚說明為練習網站 |
| 沒有公開老師後台及 CRUD API | 低（按目前範圍） | 不要把靜態站宣稱為 RBAC 後台；另建私人管理入口及 server-side authorization 後才測試 403 |
| 沒有 Slow 3G / synthetic 800 字 fixture | 低 | 日後加入固定測試 fixture，再於 Playwright/Puppeteer 中設定 network throttling 和長文基準 |
| 只靠前端逃逸不能取代 CSP/伺服器驗證 | 中 | GitHub Pages 可補充 CSP meta（但不能防止已下載答案）；所有未來後端輸入必須 server-side validate/authorize |
| Firebase 帳戶／Firestore 規則須持續由擁有人維護 | 中 | 定期在 Firebase Console 檢查 Spark 配額、Email/Password provider、Firestore deny-by-default rules 及 authorized domains |

## 6. 未執行項目與重新測試條件

下列項目有意識地沒有猜測或代替使用者完成：學生／老師登入後 RBAC、老師 CRUD、批量 CSV/Excel/Word import、跨帳戶報表、真實帳戶刪除、真實學生作品上載。要執行它們，應提供專用、可刪除的 synthetic student/teacher credentials，並先確認後台實際 URL/API。即使提供 credentials，公開 GitHub Pages 版本目前仍沒有老師 CRUD API，不能把不存在的 endpoint 測成 403。

## 7. 產物

- 本報告：`english_platform_audit.md`
- 深度測試腳本：`deep-audit-cdp.js`
- 截圖：`audit-artifacts/screenshots/`，共 41 張；iPhone 17 資料夾包含 P1–P6 逐級頁面、S1–S6、帳戶表單三個狀態及根頁。
- Network／瀏覽器觀察：`audit-artifacts/network/browser-observations.json`
- 完整可下載壓縮檔：`english-platform-audit-artifacts.zip`

本報告不把 blocked、N/A 或未執行項目寫成通過；在未提供登入憑證及目前沒有後台 API 的前提下，這是可重現且符合實際架構的結果。

## 8. 文字排版專項修正（2026-12-08 追加）

按最後一輪版面要求，已再檢查主頁、S1–S3、S4–S6 及帳戶頁的文字呈現，並完成低風險修正：小屏幕長英文／中文句子加入安全換行；雙語輔助文字維持自然中文斷行；題目標題、session metadata、section heading 的行高在手機版調整；導覽及操作按鈕允許自然換行；帳戶頁加入手機版 panel 內距、操作按鈕全寬排列、表單 16px 字級（避免 iOS 自動放大）及錯誤／私隱提示換行。三個公開練習頁的 mobile CSS cache-busting 已更新至 `mobile2`。

修正後已重新通過完整 `./ci-test.sh` 及三種 viewport 的 headless P1–S6 流程／截圖測試；題庫、答案、計分邏輯沒有改動。

## 9. iPhone 17 與帳戶表單全面檢查（2026-12-08 追加）

本節的 iPhone 17 是 Chromium CSS viewport 模擬（`402×874`），不是實體 iPhone 17。最新深度腳本已將 `iphone17` 加入測試矩陣，並為 P1、P2、P3、P4、P5、P6 各自開啟訪客練習頁後保存完整長頁截圖。畫面檢查結果：沒有發現中英文重疊、水平捲動、標題／按鈕截斷或雙語文字失去換行；所有圖片像素寬度為 402px，長頁高度隨內容自然延伸。

帳戶頁在手機 viewport 通過以下檢查：

- Sign in／Register 同一頁切換正常；註冊模式顯示 display name、account type 及 consent。
- Password 欄位預設遮蔽；新增的 `Show · 顯示`／`Hide · 隱藏` 按鈕可切換，按鈕不會令 402px 版面水平溢出。
- 以明確無效的 `.invalid` 電郵及短密碼 `short` 作合成 client/Firebase error flow，錯誤提示可在卡片內完整換行；沒有使用真實帳密，也沒有建立 Firebase 帳戶。
- 登入、註冊、訪客入口及 P1–P6 主要按鈕點擊流程通過；P1–P6、S1–S6 及篡改 `role=admin` 的深度測試結果均為 PASS。

本次發現並修正一個實際缺口：原帳戶頁沒有 password visibility toggle。現已加入手機友善的雙語切換按鈕，並重新通過 syntax、`git diff --check`、完整 CI 及 CDP 深度測試。

公開版本最後驗證於 `https://leung-tech.github.io/English-web/` 執行，HTTP 回應為 200。公開 CDP smoke test 使用四組 viewport（Desktop、iPad、iPhone 14、iPhone 17 CSS viewport），P1–P6 作答流程、S1–S3 入口、S4–S6 入口、訪客登入閘門及偽造 `role=admin` 邊界檢查全部通過。測試沒有使用真實帳戶、真實密碼或上載內容。

## 10. 逐題逐範疇複核（2026-12-09）

已重新執行完整 `./ci-test.sh`，並逐項核對每級題庫的必填欄位、選項數量及唯一性、答案索引範圍、解析、中文解析、提示、穩定 ID、difficulty metadata 和互動資料連接。P1–P6 的小學及共用 quality audit、P1–S6 scoring contract、瀏覽器作答與計分流程全部通過，沒有發現需要修改的題目、選項、正解或解析。

S1–S3 重新核對 990 個 identifiable IDs，S1 有 332 題、S2 有 361 題、S3 有 297 題，difficulty coverage 為 100%。複核範圍包括 grammar、vocabulary、reading、cloze、listening、writing、speaking、dialogue、grammar games、reading reasoning、句式重組及課程對齊內容。

S4–S6 重新核對 45 個 modules 及 165 個 unique IDs。每級的 Grammar 10、Reading 15、Writing 2、Paper 2 4、Paper 3 8、Listening 6、Oral 10 均通過；Foundation、Intermediate、Advanced difficulty distribution 各 18 題，eligible items 的 difficulty coverage 為 100%。本次複核沒有發現需修正的內容，因此沒有改動題庫答案或解析。

## 11. 語意複核修正（2026-12-09 追加）

本輪逐題語意複核後已直接修正確定問題。P1 的 Rainy Walk 已改成不依賴不存在圖片的文字描述，P1 listening 的人稱答案已改為自然的 “Hold my hand”。P2 作文 self-check 現在明確檢查 time word、routine sentence、now sentence 及兩個 place words。P5 的 present perfect 題已改為 `Our group has already prepared`，並同步修正答案索引、解析及提示；面試 script、雨天安全單張的 final reminder 要求亦已對齊。

S1–S3 的比較級、最高級、口語月份背景及寫作資料均已修正。`s1-ecv-g08` 現在有明確比較基準；`s2-ec-g16` 明確說明只比較兩個中心；S3 四個指定寫作 model 已補足至 prompt 的字數要求。P4 drink explanation 改為不假定說話者性別，P4 Green Day 及 Lost Wallet 的三題 error-correction quiz 已各補至四個選項，維持每題單一最佳答案。

S4–S6 已修正 formal writing 的不自然措辭及範文字數；S5 limitation 題清楚表達並非每個年級都有代表。S6 的 `albeit` 題已改為自然的 `although` 結構，兩篇指定寫作 model 已達 380–450 及 380–420 字要求。S6 listening 資料現在由題目生成器保存 `audioScript`／`audioTitle`，`senior.js` 可顯示逐字稿及 browser speech replay。S6 Oral 的指定 model 已補足至約 150–185 字，以支援 105–120 秒示範。

本輪完成後重新通過：完整 `./ci-test.sh`、S1–S3／S4–S6 題庫審計、difficulty coverage、scoring contract、JavaScript syntax、`git diff --check` 及 P1–S6 browser smoke test。寫作／口語仍只在瀏覽器本機作自我檢查，不上載、不儲存及不自動評分。


## 12. S1–S3 進階互動公開複核（2026-12-09）

本輪在公開 GitHub Pages 以 Chromium headless 的 402×874 CSS viewport（模擬手機尺寸，並非實體 iPhone）逐一測試 S1 Extend、S2 Consolidate 及 S3 Ready 的進階互動模組。覆蓋 S1/S2/S3 Phrase/Vocabulary Game、Interaction/Critical Dialogue、Reading Reasoning 三題作答、feedback、session progress/session result、題型 finder 篩選結果及水平溢出檢查。

測試初次核對對話答案後發現一個正式程式問題：`renderDialogue()` 在重繪 checked feedback 時引用未傳入的 `module` 變數，導致 `ReferenceError: module is not defined`，所以對話 feedback 不會顯示。已將 `renderDialogue(item, module)` 與既有 `renderItem(item, module)` 呼叫鏈對齊，並重新通過完整 CI 及語法檢查。

修正後公開測試結果：9 個指定模組全部通過；三個遊戲 feedback、三個對話 feedback、三個 reading reasoning 的三題作答及進度畫面均通過。S1、S2、S3 所有測試頁均沒有水平溢出。修改已推送至 `origin/main`，commit `fe1e47a`（含 `Co-authored-by: Manus <dev-agent@manus.ai>`），公開 GitHub Pages 已確認載入修正版。
