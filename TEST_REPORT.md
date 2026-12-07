# 驗收測試報告（Acceptance Test Report）

- **專案名稱**：AI 使用者地圖｜AI User Framework（v1.0.0）
- **測試日期**：`2026-12-04`
- **本機預覽位址**：`http://127.0.0.1:8000/` 與子路徑模擬 `http://127.0.0.1:8000/ai-user-framework/`
- **測試環境**：Windows 本機 PowerShell 靜態 HTTP 伺服器（`scripts/serve.ps1`）＋ 內建 Chromium 瀏覽器實測
- **執行原則**：嚴格遵守「未實測不得列通過」；本階段僅完成本機預覽與驗收，**尚未**建立公開 GitHub Repository 或執行公開部署（待使用者檢視本報告與畫面後再授權）。

---

## 一、總覽與實測結果對照表

| 編號 | 驗收項目 | 測試環境 | 預期結果 | 實際結果 | 狀態 | 證據 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| T01 | 八大內容頁＋首頁＋能力地圖完整性（無空白占位） | 本機 HTTP 1440×900 瀏覽器 | `#/`、`#/tools`、`#/creation`、`#/workflow`、`#/deployment`、`#/agent`、`#/tutorial`、`#/safety`、`#/cases`、`#/competency` 共 10 路徑皆正確載入核心概念、比較表、流程、範例、FAQ、來源與查證日期 | 10 條路徑皆回傳 HTTP 200 且完整呈現六大區塊、六階段與 L1–L6 概念，無空白占位 | **通過** | 瀏覽器實測 10 路由＋`evidence/desktop_1440_home.png` |
| T02 | 互動 1：八節點知識地圖（點擊、鍵盤方向鍵、關聯跳轉） | 本機 HTTP 瀏覽器 | 點擊節點與按方向鍵 `ArrowRight` 皆可切換並更新詳細面板與關聯節點 | 點擊 `05 AI Agent` 更新面板、`ArrowRight` 焦點移動至相鄰節點、點擊關聯晶片 `03 跨工具協作` 正確切換 | **通過** | 瀏覽器互動實測＋`evidence/desktop_1440_home.png` |
| T03 | 互動 2：工具比較器（上限 3 款、清除空值、重選、無虛構星等） | 本機 HTTP 瀏覽器 `#/tools#comparator` | 預設 3 款；選第 4 款提示上限；清除後顯示引導；選 2 款顯示比較表與官方來源且無星等 | 點擊第 4 款顯示 `#comparator-notice` 上限提示；清除顯示 `0/3` 空狀態；選 ChatGPT＋Perplexity 正確渲染並列比較表與官方來源 | **通過** | `evidence/desktop_1440_comparator.png` |
| T04 | 互動 3：部署決策器（5 情境＋需求衝突提醒＋重設） | 本機 HTTP 瀏覽器 `#/deployment#decider` | 五情境（純靜態、資料紀錄、登入同步、入口、原型）輸出正確平台/理由/限制；原型＋即時同步觸發衝突提示；重設回復預設 | 五情境依序輸出 GitHub Pages / GAS+Sheets / Firebase / Google Sites / AI 內建分享；勾選 `needsRealtimeSync`＋`isPrototypeOnly` 顯示 `.alert-warning` 衝突提醒；重設回復純靜態 | **通過** | `evidence/chromebook_1366_decider.png` |
| T05 | 互動 4：流程組合器（新增/上移/移除/空狀態/重設/合法 JSON） | 本機 HTTP 瀏覽器 `#/workflow#builder` | 按鈕操作不依賴拖曳；步驟數變化正確；匯出 JSON 可被 `JSON.parse()` 解析 | 新增（6→7）、上移（step 2→1）、移除（7→6）、清空（0 顯示空狀態）、還原（6）皆正常；`#wf-json-preview` 通過 `JSON.parse()` | **通過** | 瀏覽器互動實測 |
| T06 | 互動 5：能力自我檢核（L1–L6、重載保留、清除重設、無個資） | 本機 HTTP 瀏覽器 `#/competency#checklist` | 勾選 3 項顯示 `3 / 24`；重新整理保留；按重設清除 `localStorage` 回 `0 / 24` | 勾選 `l1-1`~`l1-3` 顯示 `3 / 24`，`location.reload()` 後仍為 `3 / 24`；點 `#comp-reset-btn` 後歸零且重載後仍為 `0 / 24` | **通過** | 瀏覽器互動與重載實測 |
| T07 | 附加互動：教學影片四種隱私處理示範（純虛構資料） | 本機 HTTP 瀏覽器 `#/tutorial#privacy-demo` | 切換原始虛構模擬／遮蔽／代碼替換／重建四模式；不含真實個資並標示「代碼化不必然匿名」 | 四模式正確切換，`pseudonymized` 顯示 `Student A`、`DEMO-001`；無任何真實學生個資 | **通過** | `evidence/mobile_390_privacy_demo.png` |
| T08 | 附加互動：案例庫任務篩選與卡片展開 | 本機 HTTP 瀏覽器 `#/cases#case-filter` | 篩選後數量正確；展開/收合更新 `aria-expanded` | 篩選 `form-data` 顯示 1/5（案例 B），切換展開按鈕 `aria-expanded` 由 `false` 變 `true`，切回全部顯示 5/5 | **通過** | 瀏覽器互動實測 |
| T09 | 跨視窗響應式與無橫向溢出（360/390/768/1280/1366/1440） | 本機 HTTP 瀏覽器 6 尺寸 | 各寬度皆無非預期橫向溢出；手機選單可開關；無遮擋重疊 | 首輪發現兩項 CSS 問題並立即修正（詳見下節）；重測 6 尺寸皆無溢出（360→345、390→375、768→753、1280→1265、1366→1351、1440→1425），手機抽屜開關正常 | **通過** | `evidence/desktop_1440_home.png`、`evidence/chromebook_1366_decider.png`、`evidence/mobile_390_home.png` |
| T10 | Console Error、外部請求、子路徑與深連結重載 | 本機 HTTP `/ai-user-framework/#/deployment#decider` | 0 console error、0 非必要外部請求、子路徑資源全 200、重載正常 | 61+25 步實測全程 `0` console error、`0` 外部請求、`0` 失敗請求；子路徑 22 筆資源全數 HTTP 200/304，重載後正確定位 `#decider` | **通過** | 瀏覽器網路與主控台監控 |
| T11 | 資料 JSON 語法與 `08_UPDATE_SCHEMA.json` 驗證腳本 | Windows PowerShell 命令行 | `site/data/*.json` 全數可解析；合法提案通過（Exit 0）；不合法提案遭拒絕並列出錯誤（Exit 1） | 8 個資料 JSON 全數解析成功；`sample_valid_proposal.json` PASS（Exit 0）；`sample_invalid_proposal.json` 正確拒絕並回報 5 項錯誤（Exit 1） | **通過** | CLI 執行輸出紀錄 |
| T12 | 正式 GitHub Pages 線上 URL 實測 | 尚未執行（待使用者核准公開發布） | 經使用者確認 repo 名稱與授權後部署並實測正式公開 URL | **尚未執行**（依規格：本機驗收通過且獲使用者授權前不得公開發布） | **待部署後測試** | 待使用者確認後執行 |

---

## 二、測試 → 修正 → 重測紀錄

在第一輪瀏覽器實測與檢視截圖時，發現兩項視覺與互動細節缺陷，已即時修正並完成第二輪回歸驗證：

1. **桌面版側欄顯示行動版關閉鈕（`×`）**
   - **成因**：`site/assets/styles.css` 中 `.icon-btn { display: inline-flex; }` 位於 `.sidebar-close { display: none; }` 之後，導致桌面寬度（> 900px）側欄右上角出現無作用的關閉鈕。
   - **修正**：提升選擇器優先度為 `.sidebar-close, .icon-btn.sidebar-close { display: none; }`（並在 `@media (max-width: 900px)` 設為 `display: inline-flex`）。
   - **重測結果**：1440×900 與 1366×768 確認 `#nav-close` 完全隱藏，390×844 開啟抽屜後 `#nav-close` 正常顯示且可關閉抽屜。

2. **行動版次級工具列（`.topbar`）與主導覽列（`.mobile-header`）重疊遮擋**
   - **成因**：兩者同時設為 `position: sticky; top: 0;`，在 390px 手機畫面造成 `.topbar` 被 `.mobile-header` 覆蓋並略微遮擋 Hero 頂端；另錨點跳轉缺少 `scroll-margin-top`。
   - **修正**：於 `@media (max-width: 900px)` 將 `.topbar` 改為 `position: static`，並為 `.section-block`、`.case-card`、`.accordion-item`、`.competency-summary` 加上 `scroll-margin-top: 5.5rem`。
   - **重測結果**：390×844 量測 `.mobile-header`（`y=0, h=60.39`）→ `.topbar`（`y=60.39, h=56.45`）→ Hero（`y=136.84`），無任何重疊；1366×768 錨點 `#decider` 完整呈現於頂欄下方。

---

## 三、截圖證據清單

所有截圖均保存於工作區根目錄 `evidence/`（未混入 `site/` 公開發布資料夾）：

- `evidence/desktop_1440_home.png` — 桌面 1440×900 首頁、貫穿全程四守則與八節點知識地圖
- `evidence/desktop_1440_comparator.png` — 桌面 1440×900 AI 工具地圖與互動工具比較器
- `evidence/chromebook_1366_decider.png` — Chromebook 1366×768 部署與發布頁與部署決策器
- `evidence/mobile_390_home.png` — 手機 390×844 首頁、折疊導覽與無重疊排版
- `evidence/mobile_390_privacy_demo.png` — 手機 390×844 教學內容再製頁與隱私處理四法示範

---

## 四、已知限制與未解決事項

1. **尚未部署至正式 GitHub Pages（T12 待執行）**：依規格需由使用者先審閱本機畫面與本報告，並確認獨立 repository 名稱（建議 `ai-user-framework`）與帳號授權後，再建立 repo 並驗證正式公開網址。
2. **本機環境未安裝 Python / Node / Git**：此 Windows 主機目前僅有 WindowsApps 預設別名，未安裝 Python、Node.js 或 Git CLI，因此本機預覽與 Schema 驗證已提供零依賴 PowerShell 腳本（`scripts/serve.ps1`、`scripts/validate_update.ps1`）。若後續授權推送至 GitHub，將需安裝 Git／GitHub CLI 或由使用者透過網頁介面上傳發布。
3. **手機抽屜展開動畫瞬間點擊關閉**：在 0.22 秒滑入動畫尚未結束的極短瞬間（< 200ms）快速連點關閉鈕偶需等待動畫定位，已透過支援 `prefers-reduced-motion` 與正常開啟後點擊驗證關閉無誤。
4. **工具價格與校園授權動態異動**：所有官方資料查證基準日為 `2026-12-04`，具體台灣教育機構採購方案、區域免費額度微調與研習未知工具均已於 `VERIFICATION_LOG.md` 與網站各頁明示為「待查證」。
