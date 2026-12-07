# 維護、部署與 Mobi 更新操作指南（Maintenance Guide）

本文件說明如何於本機預覽「AI 使用者地圖｜AI User Framework」、如何維護獨立 JSON 資料檔、經審核後如何部署至獨立 GitHub Pages，以及如何安全接收並合併 Mobi 的更新提案。

---

## 一、工作區檔案清單

- `AI_User_Framework/` — 原始交付包規格與內容基準（`00_README.md` ~ `08_UPDATE_SCHEMA.json`，保留未更動）
- `site/` — **純靜態公開網站原始檔**（未來部署至 GitHub Pages 僅發布此資料夾內容）
  - `site/index.html` — 主頁面與語意結構（無外部追蹤器、無 CDN 依賴）
  - `site/assets/styles.css` — MerMer room 延伸視覺系統（`#F6F5EF` / `#30443D` / 八類低彩度色帶）
  - `site/assets/app.js` — Hash 路由、深連結、五項互動工具＋隱私示範＋案例篩選
  - `site/data/site_meta.json` — 網站中繼資料、版本號、查證日期、四守則、六階段、八節點知識地圖
  - `site/data/pages.json` — 八大主題頁之核心概念、比較表、流程、範例、FAQ、官方來源與待查證事項
  - `site/data/tools.json` — 24 款通用／專項／代理／錄影／自動化工具結構化資料（供比較器讀取）
  - `site/data/deployment.json` — 六大部署平台資料、決策器題目與五種快速情境
  - `site/data/workflow_templates.json` — 流程組合器階段定義、建議工具與三套範例流程
  - `site/data/competency.json` — L1–L6 能力地圖與 24 項可觀察行為（僅存 localStorage）
  - `site/data/privacy_demo.json` — 四種虛構資料隱私處理模式示範與錄製前檢查清單
  - `site/data/cases.json` — 案例 A–E 工作流示意與篩選標籤
- `scripts/`
  - `scripts/serve.ps1` — 零依賴 Windows PowerShell 本機靜態 HTTP 伺服器（同步支援 `/` 與 `/ai-user-framework/` 子路徑模擬）
  - `scripts/validate_update.ps1` — 依據 `08_UPDATE_SCHEMA.json` 驗證 Mobi 更新提案 JSON 之腳本
- `staging/` — Mobi 更新提案待審區（含 `README.md`、合法與不合法測試樣本）
- `evidence/` — 本機驗收測試截圖（桌面 1440、Chromebook 1366、手機 390）
- `VERIFICATION_LOG.md` — 官方文件來源與查證日期稽核紀錄
- `TEST_REPORT.md` — 本機驗收測試報告與已知限制
- `MAINTENANCE.md` — 本維護與操作指南

---

## 二、本機預覽方式

> 切勿直接以檔案總管雙擊開啟 `site/index.html`（瀏覽器 `file://` 協定會阻擋 `fetch()` 讀取 `./data/*.json`）。

### 方法 A：使用內建 PowerShell 伺服器（Windows 零依賴，已實測）
在專案根目錄 `d:\AI agenity\AI_User_Framework` 執行：
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\serve.ps1 -Port 8000
```
啟動後開啟瀏覽器造訪：
- 根路徑預覽：`http://127.0.0.1:8000/`
- GitHub Pages 子路徑模擬：`http://127.0.0.1:8000/ai-user-framework/`

### 方法 B：使用 Python（若已安裝 Python 3）
```bash
python -m http.server 8000 --directory site
```
開啟 `http://127.0.0.1:8000/` 預覽。

---

## 三、部署至獨立 GitHub Pages（須待使用者批准後執行）

1. **確認安全紅線**：
   - 不得改動既有 repository 或 MerMer room 專案。
   - 私密草稿、測試過程敏感紀錄不得進入公開 repo。
2. **建立獨立 Repository**：
   - 由使用者確認名稱（建議：`ai-user-framework`）並建立新的獨立 GitHub repository。
3. **以 `site/` 作為發布來源**：
   - 推薦作法：在 repo 根目錄放入完整專案結構，並建立 `.github/workflows/deploy-pages.yml` 使用官方 `actions/upload-pages-artifact` 指定 `path: ./site` 與 `actions/deploy-pages` 部署，確保公開網站僅輸出 `site/` 內檔案且保留規格/測試文件於主分支。
   - 或使用獨立 `gh-pages` 分支僅推送 `site/` 內容。
4. **發布後驗收與版本標籤**：
   - 實測正式 URL（如 `https://<username>.github.io/ai-user-framework/`）、子路徑資源載入、深連結重整（如 `#/deployment#decider`）與手機操作。
   - 驗收無誤後建立版本標籤（例如 `git tag -a v1.0.0 -m "Initial verified release"` 並推送標籤）。
   - 若未來需加入首頁導覽連結至既有 MerMer room 網站，須由使用者另行確認後才進行。
5. **版本回復方式（Rollback）**：
   - 若某次更新異常，可於 Git 執行 `git revert <commit-sha>` 或切換至先前已驗證的版本標籤（如 `v1.0.0`）重新觸發 Pages 發布，即可安全回復。

---

## 四、如何接收與合併 Mobi 更新提案

1. **啟動 Mobi 定期研究**：
   - 將 `AI_User_Framework/07_MOBI_PROMPT.txt` 貼給 Mobi，並附上 `02_CONTENT.md`、`08_UPDATE_SCHEMA.json` 與目前網站版本號（見 `site/data/site_meta.json` 的 `version`，目前為 `1.0.0`）。
2. **將提案放入待審區（Staging）**：
   - 收到 Mobi 回覆的繁體中文摘要與 JSON 提案後，**切勿直接修改 `site/data/*.json`**。
   - 將 JSON 存成 `staging/proposal_YYYY-MM-DD.json`。
3. **執行 Schema 格式驗證**：
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\validate_update.ps1 -ProposalPath .\staging\proposal_YYYY-MM-DD.json
   ```
   - 若出現 `FAIL`，退回請 Mobi 補齊必要欄位、官方網址或正確日期格式。
4. **人工審核關鍵三點**：
   - 核對每筆變更的 `previous` vs `proposed` 差異與理由是否合理。
   - 點開 `sources[].url` 確認確為官方文件或可靠原始公告，非二手臆測。
   - 確認無虛構評分、無真實個資、未確認細項皆如實標記於 `limitations` 或 `status: "needs_review"`。
5. **交由 Antigravity 合併、重測與發布**：
   - 將核准通過的提案檔路徑交給 Antigravity，請其：
     1. 更新對應的 `site/data/*.json`（並遞增 `site_meta.json` 的 `version` 與更新 `lastVerifiedDate`）；
     2. 同步紀錄於 `VERIFICATION_LOG.md` 與變更紀錄；
     3. 重新啟動本機伺服器進行互動與跨尺寸測試；
     4. 經您審閱 diff 與測試結果批准後，再 commit、建立新版本 tag（如 `v1.0.1`）並部署發布。
