# Stretch3 Classroom (`stretch3-classroom`)

配合 **Scratch AI 影像辨識遊戲設計教室（`nknkliao-git/scratch-ai-classroom`）** 建立的獨立 GitHub Pages 靜態託管倉庫，源自上游 [`stretch3/stretch3.github.io`](https://github.com/stretch3/stretch3.github.io)（`master` 靜態分支），並在不重新編譯 Webpack 的前提下加上 `classroom-loader.js`，讓課堂教材可以透過 URL 參數**一鍵自動載入指定的 `.sb3` 專案檔**。

---

## 線上網址與參數格式

- **正式網址**：<https://nknkliao-git.github.io/stretch3-classroom/>
- **自動載入參數**：

```text
https://nknkliao-git.github.io/stretch3-classroom/?project_url=<URL編碼後的.sb3網址>&title=<選填專案標題>
```

- **白名單安全來源**（`classroom-loader.js` 僅接受下列來源載入 `.sb3`）：
  - `https://nknkliao-git.github.io`
  - `http://127.0.0.1` / `http://localhost`（本機測試用）

---

## 倉庫規格與分離維護原因

- **檔案總量（已移除 `CNAME` 與 `*.map`）**：約 `1,780` 個檔案、`~111 MB`（最大單檔 `lib.min.js` 約 `38.2 MB`，符合 GitHub 單檔 `< 100 MB` 與 Pages `< 1 GB` 限制）。
- **獨立 repo 設計**：將 1,780+ 個上游編譯靜態檔與主教材倉庫 `scratch-ai-classroom` 完全隔離，避免影響教學網頁日常編輯與 Git 速度。

---

## 如何同步上游官方 Stretch3 更新

當官方 [`stretch3/stretch3.github.io`](https://github.com/stretch3/stretch3.github.io) 更新擴充功能或修正問題時，只需在本倉庫目錄執行：

```bash
chmod +x sync-upstream.sh
./sync-upstream.sh
git status
git commit -m "chore: sync upstream stretch3 master"
git push origin main
```

`sync-upstream.sh` 會自動拉取最新官方 `master` 靜態檔、移除 `CNAME` 與 `*.map`，並自動保留 `classroom-loader.js` 與 `index.html` 的掛載標籤（約 2～3 分鐘即可完成）。

> **教學提醒**：校外正式競賽現場會使用官方 `stretch3.champierre.com`，建議考前模擬仍讓學生練習一次「先下載 `.sb3` 再從檔案選單匯入」。
