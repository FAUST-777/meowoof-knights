# 交接：第 132 輪（Claude → Codex）— 請上版

## 要做的事
把 `dev` 上的第 132 輪上版到 `main`（推 main ＝ Vercel 自動部署 https://meowoof-knights.vercel.app）。

```bash
git fetch
git checkout dev && git pull
node tools/check-boss-art.js          # 要通過（34 隻 Boss）
node tools/i18n.js --missing          # 要是 missing 0
git checkout main && git pull
git merge dev                         # main 若有你的新 commit，一起合
git push origin main
git checkout dev && git merge main && git push origin dev   # 讓 dev 跟 main 一致
```

上版後用無頭瀏覽器載入正式站，確認沒有 page error／console error 就好。**用戶規定：不用截圖驗證**（不要截圖比對畫面）。

## 第 132 輪內容（commit 98f893d，只在 dev，還沒上版）
1. **魅魔夥伴跟主角一樣大**：`js/combat.js` 魅魔召喚笛的夥伴 `h` 1.9 → 2.6（主角是 2.6）。
2. **凱莫堡周邊三王**（`js/data.js`：`D.MOBS`、`D.QUEST_BOSSES`、`D.CARDS`）：
   | 地圖（房間） | 王 id | 名字 | Lv | 特色 | Boss 卡 |
   | --- | --- | --- | --- | --- | --- |
   | 西 結冰的學院墓園 `kaerWest` | `kcCorpseSpider` | 屍鬼怨靈集成 | 106 | 中毒；每 30 秒叫 30 隻 `kcGhoul`（上限 30） | 吸血 +6～18% |
   | 東 狼嚎雪松林 `kaerEast` | `kcTwinWolf` | 雙頭狼人 | 108 | 會閃；新技能 `gunSk` 左輪連射（每 6 秒 6 發、射程 12、每發 55%） | 攻速 +14～38% |
   | 南 冰湖廢村 `kaerSouth` | `kcSkullCrab` | 邪靈寄居蟹 | 110 | 防禦最高、反彈 30%；`ringSk` 電鋸大鉗 4 個紅圈 | 防禦 +14～50% |
   - `gunSk` 寫在 `js/combat.js` `bossSkills()`（在 `mslSk` 前面）。
   - 出生點：西 [-75, -1183]、東 [126, -1181]、南 [-14, -1088]，trigger 12。
3. **美術**：`js/kaer-field-boss-pixels.js`（併進 `G.BOSS_ANIMATIONS`，80×64 調色盤索引，idle／walk 各 2、attack 4、hurt 2，朝右）是由 `node tools/gen-kaer-field-bosses.js js/kaer-field-boss-pixels.js` 產生的 —— **要改圖請改產生器再重產，不要手改輸出檔**。`js/art-mobs.js` `bossAttacks` 有三王的攻擊動作；`tools/check-boss-art.js` 的載入清單已加這個檔；`index.html` 在 `kaer-castle-boss-pixels.js` 後面載入。
4. 英文已補（`lang/en.js`），`lang/zh-CN.js` 已重產；`index.html` 的 rev 已改 r132。

## 已驗證
- 無頭瀏覽器：三王各自在地圖出現、不卡牆、Lv 正確、有 Boss 卡；屍鬼怨靈集成叫出 30 隻食屍鬼；魅魔 h=2.6；0 page error。
- `node tools/check-boss-art.js` 通過、`node tools/i18n.js --missing` 為 0。

## 待用戶確認（上版後）
- 三王造型 Claude 沒有親眼看過，請用戶看了再回饋（改 `tools/gen-kaer-field-bosses.js`）。
- 30 隻食屍鬼（Lv 約 100）可能太難，用戶若覺得太難：改 `D.MOBS.kcCorpseSpider` 的 `sumN`／`sumMax`／`sumCd`。

詳細紀錄：`DEVELOPMENT_LOG.md`「第 132 輪」、`CLAUDE.md`「凱莫堡周邊與學生劇情」。
