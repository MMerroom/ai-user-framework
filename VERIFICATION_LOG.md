# 官方來源查證紀錄（Verification Log）

- **專案**：AI 使用者地圖｜AI User Framework（v1.0.0）
- **查證日期**：`2026-12-04`
- **原則**：僅引用官方文件與產品說明頁；不編造星等、評分或未確認規格；未獲官方明確說明或因地區／機構授權而異之項目均明示為「待查證」。

---

## 一、通用型 AI 與互動原型

| 工具 | 查證日期 | 官方來源網址 | 查證摘要（定位／方案／限制） | 未確認／待查證事項 |
| :--- | :--- | :--- | :--- | :--- |
| ChatGPT / ChatGPT Work | 2026-12-04 | https://openai.com/pricing <br> https://help.openai.com/ | 個人含 Free / Go（區域性）/ Plus / Pro；組織含 Business（Standard/Premium Seat）與 Enterprise/Edu（官方明示不以工作區資料訓練模型）。Work 模式提供多步驟代理與公司知識連接。 | 各區域 Go 方案適用地區、台灣教育機構大量授權條件待依區域公告確認。 |
| Gemini / Gemini Canvas | 2026-12-04 | https://support.google.com/gemini/ | 整合 Google 生態與多模態；Canvas 對免費與付費登入用戶皆開放，支援即時編輯並匯出至 Docs/Slides/Colab；企業版須管理員開啟 Canvas。 | 學校 Workspace for Education 網域是否預設開啟 Gemini 擴充及外部訪客檢視 Canvas 權限待由校方確認。 |
| Claude / Claude Artifacts | 2026-12-04 | https://www.anthropic.com/pricing <br> https://support.anthropic.com/ | Free / Pro / Max / Ultra / Team / Enterprise 與 API。Artifacts 預設私有，免費支援 Docs/Slides/Design 範本，Pro 以上含試算表與儀表板；互動額度計入檢視者自身方案。 | 繁體中文教育機構大量授權細節、複雜 Artifacts 匯出至本機之依賴相容性待實測。 |
| Gemini Notebook（原 NotebookLM） | 2026-12-04 | https://notebooklm.google/ <br> https://support.google.com/notebooklm/ | 官方已逐步更名為 Gemini Notebook；聚焦指定來源研究（單一來源最高 50 萬字或 200 MB），提供附引言問答、語音摘要、學習卡、心智圖，可於 Gemini App 引用；機構/學校版資料不用於訓練公開模型。 | 中文介面全面更名時程與各校 LMS（如 Canvas）LTI 整合開通狀態待查證。 |
| Perplexity | 2026-12-04 | https://docs.perplexity.ai/ | 即時網路檢索與附引言研究；提供 Free / Pro / Max / Enterprise 與 Sonar API；Enterprise 提供零資料訓練保留。 | 深度研究與代理功能（Computer）每月點數細則依最新帳單頁確認。 |

---

## 二、專項生成工具（圖像、影片、簡報、語音、音樂）

| 工具 | 查證日期 | 官方來源網址 | 查證摘要（定位／方案／限制） | 未確認／待查證事項 |
| :--- | :--- | :--- | :--- | :--- |
| Midjourney | 2026-12-04 | https://docs.midjourney.com/ | 網頁版與 Discord；無常駐免費版；提供 Basic / Standard / Pro / Mega 訂閱。Stealth Mode（隱私不公開於社群）需 Pro 以上方案。 | 影片功能點數規則與最新商用門檻細節依官網條款確認。 |
| Adobe Firefly | 2026-12-04 | https://helpx.adobe.com/firefly.html | 網頁與 Creative Cloud 整合；採生成點數制（Free、Standard / Pro / Pro Plus / Premium 及 CC 內含點數）；高畫質影片與第三方模型消耗較多點數。 | 校園大量授權版本所含每月生成點數配額須由校方確認。 |
| Google Flow | 2026-12-04 | https://labs.google/fx | Google AI 影音創意工作區（整合 Veo、Imagen 等與分鏡腳本）；採點數制，依免費試用或 Google AI Plus / Pro / Ultra 方案配發點數。 | 台灣地區管理型教育帳號存取權限與浮水印細則待查證。 |
| Runway | 2026-12-04 | https://help.runwayml.com/ <br> https://docs.dev.runwayml.com/ | Free 提供一次性 125 點（不續補、含浮水印）；付費分 Standard / Pro / Max / Team 依每月點數與無浮水印/4K 功能分級。 | 各模型每秒最新點數消耗表依官方即時費率頁為準。 |
| Kling AI | 2026-12-04 | https://klingai.com/ | 文字/圖片轉影片與對嘴；採點數與免費登入點數制度；提供 Standard / Pro / Premier / Ultra+ 及獨立 API 預付方案。 | 國際版與地區版之授權條款細節與浮水印規則待查證。 |
| Gamma | 2026-12-04 | https://gamma.app/pricing <br> https://help.gamma.app/ | 卡片式 AI 簡報與文件；Free 提供一次性 400 點（不補發、含品牌標示、約 10 卡）；Plus / Pro / Ultra / Team 按月配點，未使用點數可結轉最高 2 倍。 | 繁體中文字型匯出至 PPTX 的排版相容度須實機確認。 |
| Canva | 2026-12-04 | https://www.canva.com/help/ <br> https://www.canva.com/pricing/ | 跨平台設計與 Magic AI 工具；提供 Free（5GB）、Pro、Teams/Business、Enterprise 及教育認證方案。 | 台灣教師申請 Canva for Education 最新審核文件要求依官方教育頁確認。 |
| ElevenLabs | 2026-12-04 | https://elevenlabs.io/docs <br> https://elevenlabs.io/pricing | 語音合成、翻譯配音與聲音複製；採字元/點數池：Free（10,000 點/月、非商用），Starter 以上具商用授權。 | 台灣國語口音自然度建議以免費額度實測確認。 |
| Suno | 2026-12-04 | https://help.suno.com/ | AI 音樂生成；Free 每日 50 點（限個人非商用）；Pro（2,500 點/月）與 Premier（10,000 點/月，含分軌等）具付費方案條款商用權。 | 各國對純 AI 生成音樂著作權登記標準依當地法規查證。 |
| Udio | 2026-12-04 | https://support.udio.com/ | AI 音樂生成；Free（每日 10 點、月上限 100 點）；Standard（2,400 點/月）與 Pro（6,000 點/月）。 | 免費版於非營利課堂公開播放之標示規定依最新條款確認。 |

---

## 三、程式代理、教學錄影與流程自動化

| 工具 | 查證日期 | 官方來源網址 | 查證摘要（定位／方案／限制） | 未確認／待查證事項 |
| :--- | :--- | :--- | :--- | :--- |
| OpenAI Codex | 2026-12-04 | https://platform.openai.com/docs <br> https://help.openai.com/ | 軟體工程代理，整合於 ChatGPT 訂閱（Free 入門、Plus/Pro/Business 更高配額）或透過 API Key 依 Token 計費。 | 各層級最新背景模型滾動配額細項依官方費率卡為準。 |
| Google Antigravity | 2026-12-04 | https://antigravity.google/ | AI Agent 優先開發工作台/IDE/CLI/SDK，可規劃任務、讀寫本機工作區、執行終端機與操作瀏覽器測試；提供免費基礎方案與搭配 Google AI 訂閱進階配額。 | 企業/校園大量佈署管理與離線支援細節待依官方文件確認。 |
| Claude Code | 2026-12-04 | https://docs.anthropic.com/ <br> https://www.anthropic.com/pricing | 終端機程式開發代理；未單獨收費，包含於 Claude Pro / Max / Ultra / Team / Enterprise（不含 Free），或透過 `ANTHROPIC_API_KEY` 依 Token 計費。 | Windows 原生 Shell 與 WSL 最新功能差異待實測。 |
| Guidde | 2026-12-04 | https://help.guidde.com/ | 瀏覽器擴充＋桌面 App，自動擷取步驟生成教學影片與圖文指南；Free 最多 25 支指南；Pro / Business / Enterprise 依席次計費。 | 繁體中文自動文案品質與免費版匯出格式上限待實測。 |
| Descript | 2026-12-04 | https://help.descript.com/ | Windows / macOS 桌面版與桌面網頁版（不正式支援行動裝置/Chromebook 完整編輯）；主打以逐字稿剪輯影片與字幕。 | 繁體中文贅字移除（Filler Word Removal）準確度待實測。 |
| Screen Studio | 2026-12-04 | https://screen.studio/guide | **僅支援 macOS**（建議 macOS 13.1 Ventura 以上，無 Windows 版本）；主打高質感錄影與自動游標放大；採訂閱制（提供學生/教師折扣），匯出需有效訂閱。 | 跨裝置授權席次與教育折扣最新審核方式待確認。 |
| CapCut | 2026-12-04 | https://www.capcut.com/help | Windows / macOS / iOS / Android / 網頁版；通用剪輯與字幕；提供 Free、Pro（100GB 雲端、最多 5 裝置）與 Teams。 | 各區免費版自動字幕次數與 SRT 匯出權限常有變動，待實測。 |
| n8n / Make / Zapier | 2026-12-04 | https://docs.n8n.io/ <br> https://www.make.com/en/help <br> https://zapier.com/help | 流程自動化平台（與自主規劃除錯之程式 Agent 不完全等同）：n8n 支援開源自架免費（無執行數上限）或 Cloud；Make Free 每月 1,000 點；Zapier Free 每月 100 任務。 | 各平台教育/非營利折扣及 AI Agent 節點額外點數規則待確認。 |

---

## 四、部署與發布平台

| 平台 | 查證日期 | 官方來源網址 | 查證摘要（官方配額／限制） | 未確認／待查證事項 |
| :--- | :--- | :--- | :--- | :--- |
| GitHub Pages | 2026-12-04 | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits | 單站硬上限 1 GB、建議 repo ≤ 1 GB、月流量軟上限 100 GB、每小時 10 次建置軟上限（自訂 Actions 不計入）、建置逾時 10 分鐘；禁止商業電商/SaaS；免費 repo 內容公開。 | 私有 repo Pages 需付費/企業方案之最新資格細節待確認。 |
| Google Sites | 2026-12-04 | https://support.google.com/sites/ | 計入 Google Drive 空間；單站最多 10,000 頁、單頁 15,000 字元、40,000,000 字元/站、15,000 張圖、5 層子頁、5 個自訂網域、單檔附件 20 MB。 | 外部 iframe 嵌入高度自適應限制須視目標頁面實測。 |
| Google Apps Script (GAS) | 2026-12-04 | https://developers.google.com/apps-script/guides/services/quotas | 單次執行上限 6 分鐘；觸發器每日總時數 90 分鐘（個人）/ 6 小時（Workspace）；URL Fetch 20,000（個人）/ 100,000（Workspace）；最多 20 個時間觸發器。 | 高併發班級同時寫入 Sheets 之最佳鎖定等待秒數須以實測人數調校。 |
| Netlify | 2026-12-04 | https://docs.netlify.com/ | 免費版採點數制（300 點/月：正式部署 15 點、頻寬 20 點/GB、請求 2 點/萬次；預覽部署與表單免費）；用罄將暫停站台至下個週期。 | Serverless/Edge 函式詳細點數扣除規則依最新計費文件為準。 |
| Vercel | 2026-12-04 | https://vercel.com/docs/limits | Hobby 免費方案限非商業個人使用：100 GB 傳輸、10 GB 來源傳輸、100 萬次 CDN/函式呼叫、每日 100 次部署、單次函式最長 300 秒；超額暫停而不自動扣款。 | 教育專案非商業界定細則依官方使用政策為準。 |
| Firebase Hosting | 2026-12-04 | https://firebase.google.com/docs/hosting/usage-quotas-pricing | Spark 免費方案含 10 GB Hosting 儲存、單檔上限 2 GB、單專案最多 36 站；超額阻止新部署或需升級 Blaze 按量付費。 | Firestore 免費讀寫額度與 Cloud Functions 強制 Blaze 方案門檻須設定預算警示前再核對。 |
