# AI 使用者地圖｜AI User Framework

面向教師與一般 AI 使用者的長期知識導航網站（MerMer room 延伸專區），涵蓋從需求界定、內容生成、跨工具整合、部署發布、代理執行到持續維護的完整實踐。本網站非品牌排行榜，採純靜態 HTML / CSS / JavaScript 與獨立 JSON 資料檔架構，無登入、無後端、無付費 API、無追蹤器。

## 核心架構
- **`site/`**：純靜態公開網站檔案（GitHub Pages 發布來源，透過 `.github/workflows/deploy-pages.yml` 自動部署）。
- **`site/data/*.json`**：八份獨立維護的知識與互動資料檔，與介面完全解耦。
- **`staging/`**：Mobi 研究更新提案待審區（不直接覆寫正式資料）。
- **`scripts/`**：本機靜態 HTTP 預覽腳本（`serve.ps1`）與 `08_UPDATE_SCHEMA.json` 驗證腳本（`validate_update.ps1`）。
- **`AI_User_Framework/`**：原始規格與內容種子檔案。

## 本機預覽
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\serve.ps1 -Port 8000
```
或使用 Python 3：
```bash
python -m http.server 8000 --directory site
```
開啟 `http://127.0.0.1:8000/`（或子路徑模擬 `http://127.0.0.1:8000/ai-user-framework/`）。

## 相關文件
- [官方來源查證紀錄](VERIFICATION_LOG.md)
- [本機驗收測試報告](TEST_REPORT.md)
- [維護、部署與 Mobi 更新操作指南](MAINTENANCE.md)
- [變更紀錄](CHANGELOG.md)
