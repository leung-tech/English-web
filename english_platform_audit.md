

## 30. S1–S3 寫作草稿輸入標籤維護（2026-12-09）

S1–S3 寫作練習的草稿輸入框原本只有 placeholder，沒有正式的輸入標籤。今輪已加入雙語 `<label>`，並以 `aria-describedby` 關聯字數目標資訊，讓屏幕閱讀器及鍵盤使用者能清楚知道輸入用途和作答要求。同步更新 secondary JavaScript 及 CSS cache-busting 版本，確保 GitHub Pages 載入最新標籤和樣式。

已通過草稿標籤合約、JavaScript syntax、Git whitespace、quality audit、Gemini workspace isolation audit、計分合約、difficulty distribution 及完整 `./ci-test.sh`。瀏覽器煙霧測試涵蓋登入閘門、P1–S6 答題計分及 S4–S6 限時練習；沒有建立帳戶或提交真實密碼。


## 31. P1–P6 作答欄位可辨識性優化（2026-12-09）

主頁 P1–P6 的寫作、造句及短答輸入欄位原本主要依靠 placeholder 或 `aria-label`。今輪加入可見的雙語 `<label>`，分別標示英文寫作回應、英文句子回應及英文作答，並為主頁 JavaScript 更新 cache-busting 版本至 `20261209-a11y3`。這項修訂只改善欄位辨識和鍵盤／屏幕閱讀器操作，沒有改動題目答案、計分、草稿保存或帳戶同步邏輯。

修訂後通過 P1–S6 完整 CI：JavaScript syntax、Git whitespace、P1–P6／S1–S3／S4–S6 題庫 quality audit、difficulty coverage、計分合約及瀏覽器煙霧測試均通過。煙霧測試確認 P1–P6、S1–S3 答題及 S4–S6 限時練習仍能正常完成和計分，沒有建立真實帳戶或上載學生內容。

## 32. 範文學習及長篇寫作提示關聯優化（2026-12-09）

小學範文學習區的「Try it yourself」輸入框原本只有 `aria-label`。今輪為每個範文練習建立由範文 ID 產生的唯一欄位 ID，加入可見雙語 `<label>`，並以 `aria-describedby` 關聯題目提示。主頁 P1–P6 長篇寫作輸入框亦已將最低字數說明與欄位直接關聯，學生和屏幕閱讀器可以同時取得輸入用途及字數要求。

修訂只涉及介面可及性、欄位標籤和 cache-busting 版本 `app.js?v=20261209-a11y4`，沒有改動題庫、答案、計分、草稿保存或帳戶同步。完整 CI 已通過，包括 P1–S6 題庫及 difficulty audit、計分合約、JavaScript syntax、Git whitespace、瀏覽器煙霧測試和 S4–S6 限時練習。

## 33. 帳戶密碼欄位可及性優化（2026-12-09）

帳戶頁面的密碼輸入框今輪加入固定欄位 ID，並以 `aria-describedby` 關聯「最少 6 個字元」提示；顯示／隱藏密碼按鈕加入 `aria-controls` 和會隨狀態更新的雙語 `aria-label`。這讓鍵盤及屏幕閱讀器使用者可以知道按鈕控制哪個欄位，以及目前會執行顯示還是隱藏操作。

修訂沒有改動 Firebase Email/Password 認證、密碼長度規則、帳戶資料範圍或管理員權限。帳戶 JavaScript cache-busting 更新至 `20261209-account3`；深度 CDP 審計的 Desktop、iPad、iPhone 14 及 iPhone 17 CSS viewport、P1–S6 入口和管理員界線均通過，完整 CI 亦以 exit code 0 通過。

## 34. 帳戶表單本機驗證優化（2026-12-09）

帳戶表單原本使用 `novalidate`，空白或格式錯誤資料會先送到 Firebase。今輪加入瀏覽器端雙語檢查，會在發出認證請求前檢查電郵格式、密碼是否為空、註冊密碼是否至少 6 個字元、顯示名稱及同意勾選；錯誤訊息會留在同一頁並把焦點移到相關欄位。Firebase Email/Password 認證、密碼規則、帳戶資料範圍及管理員權限沒有改變。

帳戶 JavaScript cache-busting 更新至 `20261209-account4`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習；沒有建立真實測試帳戶或提交學生內容。

## 35. 動態帳戶表單語意關聯優化（2026-12-09）

帳戶登入／註冊表單由 JavaScript 動態切換模式。今輪為目前模式標題及補充說明加入唯一 ID，並以 `aria-labelledby="auth-title"` 及 `aria-describedby="auth-help"` 關聯表單，讓螢幕閱讀器在切換「登入」與「建立帳戶」後能清楚取得正確語境。帳戶驗證、Firebase Email/Password 邊界及資料私隱規則沒有改變。

帳戶 JavaScript cache-busting 更新至 `20261209-account5`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。

## 36. 帳戶提交中狀態及重複點擊防護（2026-12-09）

登入／註冊送出後，提交按鈕原本只會 disabled，低速網絡或螢幕閱讀器使用者未必知道系統正在處理。今輪加入表單 `aria-busy="true"`、提交按鈕 `aria-disabled="true"`，並在處理期間顯示雙語的「Signing in…／登入中…」或「Creating account…／建立帳戶中…」。原有 disabled 防止重複提交，Firebase 認證及資料私隱邊界沒有改變。

帳戶 JavaScript cache-busting 更新至 `20261209-account6`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。

## 37. 手機電郵輸入體驗優化（2026-12-09）

帳戶電郵欄位加入 `inputmode="email"`，令手機較容易顯示適合輸入電郵的鍵盤；同時加入 `autocapitalize="none"` 及 `spellcheck="false"`，避免電郵被自動大寫或拼字修正。欄位仍使用原有 HTML email validity、本機雙語驗證及 Firebase Email/Password 認證，沒有改變帳戶資料邊界。

帳戶 JavaScript cache-busting 更新至 `20261209-account7`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。

## 38. 帳戶即時處理提示及手機 Enter 鍵優化（2026-12-09）

為補充提交期間的 `aria-busy` 狀態，帳戶表單加入獨立的 `role="status"`、雙語 `aria-live="polite"` 進度訊息；登入／註冊開始時會顯示「Signing in…／正在登入…」或「Creating account…／正在建立帳戶…」，讓螢幕閱讀器能更可靠地得知操作正在處理。電郵欄位使用 `enterkeyhint="next"`，密碼欄位使用 `enterkeyhint="go"`，改善手機鍵盤的下一步／提交提示。

帳戶 JavaScript cache-busting 更新至 `20261209-account8`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。

## 39. 手機電郵 Next 鍵焦點流程優化（2026-12-09）

電郵欄位已設定 `enterkeyhint="next"`，今輪進一步加入 Enter 鍵處理：使用者在電郵欄按下 Enter 時，焦點會移到密碼欄而不會提前送出表單；密碼欄仍可使用 `enterkeyhint="go"` 完成登入／註冊。這改善了手機鍵盤流程，同時保留原有本機驗證、重複提交防護及 Firebase Email/Password 邏輯。

帳戶 JavaScript cache-busting 更新至 `20261209-account9`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。

## 40. 認證錯誤重試體驗及敏感資料保護（2026-12-09）

Firebase 登入／註冊失敗後，帳戶頁會保留已輸入的電郵；註冊失敗時亦保留顯示名稱及帳戶類別，避免使用者重新輸入非敏感資料。密碼不會被寫回或保存，頁面會清空密碼欄並把焦點放回密碼欄，方便即時修正並降低敏感資料殘留風險。

帳戶 JavaScript cache-busting 更新至 `20261209-account10`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。

## 41. 管理員用量概覽批量讀取優化（2026-12-09）

管理員帳戶概覽原本會先讀取所有基本帳戶，再為每個帳戶逐一讀取 usage 文件，形成 N+1 網絡往返。今輪改為按帳戶 UID 每批最多 30 個，以 Firestore `documentId()`／`where ... in` 批量讀取 usage，再在瀏覽器組合相同的基本資料及客觀題用量欄位。管理員可見資料、權限邊界及學生端帳戶流程均沒有改變；帳戶數增加時可減少不必要的請求。

帳戶 JavaScript cache-busting 更新至 `20261209-account11`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。

## 42. 管理員用量查詢兼容 fallback（2026-12-09）

在批量 usage 查詢優化上加入保守兼容層：正常情況按 UID 批量讀取；若現有 Firebase 權限規則、舊設定或查詢能力拒絕該批量查詢，系統會退回原有逐帳戶讀取方式，而不會令管理員概覽整頁失效。批量成功時仍保留請求量優勢；fallback 只在例外情況使用。管理員資料範圍及學生端流程沒有改變。

帳戶 JavaScript cache-busting 更新至 `20261209-account12`。完整 CI 以 exit code 0 通過，涵蓋 JavaScript syntax、題庫 quality、difficulty coverage、計分合約、瀏覽器煙霧測試及 S4–S6 限時練習。
