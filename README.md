# 日本資訊站

https://kevin87265-pixel.github.io/japan-info/

- 純靜態網站，推上 main 後約一分鐘生效。
- 情報在 `data.js`、話題在 `talk.js`。不要手改，用 `node tools/update.js --todo` 看清單，再用 `node tools/update.js 新增.json` 檢查並寫入。
- `course/` 是另一個獨立的課程網站，不要動。
- `card/` 是「刷哪張」信用卡即時推薦（https://kevin87265-pixel.github.io/japan-info/card/）。畫面在 `card/index.html`，卡片資料在 `card/cards.js`（欄位說明在檔案開頭），每月更新只改 `cards.js`，改完把 `index.html` 裡 `cards.js?v=` 後面的版本號換掉。
