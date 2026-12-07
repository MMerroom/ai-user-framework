# 變更紀錄（Changelog）

本檔案記錄「AI 使用者地圖｜AI User Framework」的版本演進與資料查證更新。所有變更皆經測試驗證後始提交與標記版本。

## [v1.0.0] - 2026-12-04
### 新增
- 建立純靜態繁體中文互動知識網站（`site/`），UI 與獨立 JSON 資料（`site/data/*.json`）完全分離。
- 完成首頁（四項貫穿守則、六階段往返流程、互動八節點知識地圖）、八大主題內容頁及 `L1–L6` 能力自我檢核。
- 完成五項互動工具（知識地圖、工具比較器、部署決策器、流程組合器、能力自我檢核）與兩項附加互動（教學影片四種虛構資料隱私處理示範、案例庫任務篩選）。
- 完成 2026-12-04 工具與部署平台官方來源查證紀錄（`VERIFICATION_LOG.md`），不設虛構星等，未知細項標記待查證。
- 建立零依賴本機 HTTP 預覽伺服器（`scripts/serve.ps1`）、`08_UPDATE_SCHEMA.json` 驗證腳本（`scripts/validate_update.ps1`）與 Mobi 待審區（`staging/`）。
- 完成本機六種視窗寬度（360/390/768/1280/1366/1440 px）、子路徑 `/ai-user-framework/` 與深連結重載實測，附完整驗收報告（`TEST_REPORT.md`）與截圖（`evidence/`）。
- 新增 GitHub Pages 自動部署工作流（`.github/workflows/deploy-pages.yml`，僅發布 `site/`）。

### 修正（本機驗收階段）
- 隱藏桌面寬度（> 900px）側欄不應出現的行動版抽屜關閉鈕。
- 修正行動寬度（≤ 900px）次級工具列（`.topbar`）與主導覽列重疊問題，並加入錨點跳轉 `scroll-margin-top`。
