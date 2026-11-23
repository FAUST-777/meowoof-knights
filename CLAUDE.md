# 貓狗騎士 — 給 Claude 的工作規則

用戶會在不同電腦開發，每台都有自己的 Claude。以下規則每台都要照做。

## 同步
- **開工前**：`git fetch`，切到 `dev` 並拉到最新（`git checkout dev && git pull`）。
- **每次改完**：commit 後 push 到 `dev`（`vercel.json` 關掉了 dev 的自動部署）。
- **不要直接 push `main`**：用戶說「上版／部署」才把 `dev` 合併進 `main` 並 push。
- 不要 push `claude/` 開頭的分支。

## 每輪改動
- 寫進 `DEVELOPMENT_LOG.md`「第 N 輪」：需求原文、做法、驗證。N 接在檔案裡最大的輪數後面。
- 數值、文字（貓狗、盔甲、武器、馬、對手、劇情）集中在 `js/data.js`。
- three.js 用 `vendor/three.min.js`（r159 UMD，免 build、可直接開 `index.html`）；不要改成需要 build 的寫法，除非用戶同意。
- 美術全部用程式畫（`js/art.js`，canvas 像素圖），不放外部圖片；背景音樂在 `js/bgm.js`，Web Audio 即時合成。
- 用無頭瀏覽器（puppeteer，需 `--use-angle=swiftshader --enable-unsafe-swiftshader`）實際載入 `index.html` 驗證，沒有 page error 才算完成。測試截圖存在 repo 外面。
- 更新完不要主動幫用戶開瀏覽器，給網址或檔案路徑就好。

## 架構
- `js/data.js` 數值文字 → `js/skills.js` 等級／技能點（G.SK）→ `js/knight.js` 盔甲拼圖＋能力計算（G.K，含盾牌與被動技能）→ `js/art.js` 像素美術（G.A）→ `js/world.js` 3D 村莊（G.W）→ `js/pack.js` 盔甲配置介面（G.PK）→ `js/joust.js` 比武（G.J：衝鋒＝選 buff 自動對拼、劍術＝自動打＋即時技能）→ `js/tree.js` 技能樹介面（G.TR）→ `js/game.js` 存檔／主迴圈 → `js/ui.js` 介面。
- 貓狗形狀：`D.PETS[id].shape` 每列一個字串，H 頭、B 身體、L 腳、T 尾巴、. 空。可旋轉 0~3（K.rot）。
- 盔甲格子：`D.ARMORS[id].grid`，o 一般、H 頭盔、A 手臂、C 胸甲、G 腿甲、. 不能放。新增盔甲後確認現有貓狗能塞滿。
- 技能五大系統（`D.TREES`）：附魔 hex、防禦刮痧 tank、爆擊賭狗 crit、騎士衝鋒 joust、貓狗之力 paw。被動技能用 `ps` 指定加到哪個能力（skills.js `SK.PS`），主動效果寫在 joust.js `cast()` 的 switch；狀態（流血、中毒、致盲、破防…）在 joust.js 開頭說明。刪掉或改 id 的技能，讀檔時 `SK.migrate` 會退點。
- 罐罐：`S.cans`，盔甲裡每隻貓狗每場薪水 `D.salary(P)`，出場時 `J.payCans` 扣（不夠且 `S.autoCan` 就用金幣 `D.CAN_PRICE` 補）。
- 技能：`D.SKILLS`（tree/row/col 決定技能樹位置，row 需要等級 `D.ROW_LV`，req＝前置技能；type passive／jbuff（衝鋒前可選，最多 `D.JB_MAX` 個）／active（劍術主動）；有 jb 欄位的主動技能也能當衝鋒 buff）。新增技能效果要同時改 joust.js（cast／passHit）或 skills.js（SK.passive）。
- 存檔 key `meowoof-knights-save-v1`，設定 key `meowoof-knights-settings`。

## 框架（幾款遊戲共用的習慣）
- 右上齒輪設定：語言、背景音樂開關＋音量、像素大小、存檔匯出／匯入、神秘模式（`D.SECRET_CODE` 7777777＝金幣 9999＋每種貓狗；`D.SECRET_ALL` 0727＝全部商品＋技能點 999；`D.SECRET_LV` 8888＝等級 +10）、抖內（PayPal `D.DONATE_URL`）、重新開始。
- 開場：取名 → 劇情；名字在左上角，點名字跳出抖內視窗。
- 手機＋桌機都要能玩：手機面板從下方拉出；桌機面板在右側。
- 多語系：畫面文字一律用 `G.t('繁中原文', {參數})`；英文在 `lang/en.js`；改完跑 `node tools/i18n.js --missing` 看缺哪些英文，補完再跑 `node tools/i18n.js` 重新產生 `lang/zh-CN.js`（不要手改）。
