# 貓狗裝盔甲 — 給 Claude 的工作規則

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
- **不用截圖驗證**（用戶 2026-12-01 指定）：更新或上版都不要截圖、不要看截圖比對畫面；驗證只用無頭瀏覽器檢查 page error／console error 與腳本斷言。本檔其他提到截圖、「要看」畫面或部署後像素驗證的步驟，以這條為準。
- Boss 美術上版前，跑 `node tools/check-boss-art.js`，按 `index.html` 的腳本順序比對核准貼圖與最終渲染入口；此檢查也涵蓋達文西風箏盾。部署後要實際驗證野外、教堂地牢、Boss 卡採用的像素。核對檔案已上傳或角色能出圖，都無法取代像素比對。
- 更新完不要主動幫用戶開瀏覽器，給網址或檔案路徑就好。

## 任務 Boss 與劇情裝備（第 73 輪定案）

四隻任務 Boss 住在隱藏場地，比大世界所有怪都強；第一次打倒掉對應裝備（之後照 `respawn` 秒再出現，不再掉裝備）。設定在 `js/data.js` 的 `D.QUEST_BOSSES`（room／lv／respawn／drop），怪物數值在 `D.MOBS`（`quest: true`），生成與掉落在 `js/combat.js` `forestTick()`／`reward()`，打倒次數存 `S.qs.kill[id]`。

| Boss | 場地（隱藏入口） | 掉落 | 劇情 |
| --- | --- | --- | --- |
| 黑龍 `bdragon` Lv56 | 火山口山脊（火山貼圖背面） | 盾 `blackdragon` 黑龍盾 | 愛路貓的委託：火山豬被黑龍抓走（`D.PIG_TALK`，`S.qs.pig`）；入口不提示 |
| 黑騎士 `bknight` Lv56 | 台北 101 瞭望台（101 塔身） | 長矛 `f91` F-91 帝國軍長矛 | — |
| 白龍王 `wdragon` Lv60 | 水晶實驗室（沼澤右上角地洞） | 劍 `moonlight` 月光大劍 | 卡莉（沼澤最左下角，`D.PLACES.kali`）委託；打倒後再找卡莉送任務道具「狗學派項鏈」 |
| 星際水熊蟲 `tardi` Lv58 | 飛船貨艙（薇歐拉旁的飛船） | 坐騎 `redhare` 赤兔馬 | 打倒後找星際快遞船長送任務道具「鸚鵡螺號鑰匙」 |

- 美術：GPT 的造型稿（`quest-boss-pose-preview.png`）縮成 1/5 去背，存在 `js/quest-boss-pixels.js`（併進 `G.BOSS_ANIMATIONS`，idle／walk／attack／hurt），`tools/check-boss-art.js` 也會檢查。
- 四件裝備用 `hint: '??????'`：還沒拿到時，商店顯示「🏆 ??????」，不能買；全裝備密碼會給。
- 任務道具 `D.QUEST_ITEMS`（`lore`＝在 騎士 → 📦 任務道具 點道具跳出的講解）：貓學派項鏈（傑克特）、狗學派項鏈（卡莉）、鸚鵡螺號鑰匙（船長）、TSMC晶片（第一次打倒黑騎士，`FR.questKill`，`S.qs.chip`）。道具圖示是 GPT 畫的 36×36 PNG，嵌在 `js/quest-item-pixels.js`（`G.QUEST_ITEM_ART`，`UI.qicon(id, px)`；沒圖就用 `icon` emoji）。對話邏輯在 `js/frontier.js`（`TALK`／`finish`／`kali()`／`again()`）。

## 隱藏任務 Boss 場地

四個場地由 `D.SECRET_SCENES.rooms`／`links` 管理，`G.SC.roomAt(x,z)` 判斷目前所在場地。入口只由刻意點擊場景物件觸發，請保留 `hiddenEntry` 與 `nolabel`。靠近入口不顯示互動提示，小地圖不揭露入口，只有各場地裡面有出口標記。

| 場地 | 隱藏入口 | 戰場走向 |
| --- | --- | --- |
| 台北 101 瞭望台 | 點城市遺跡原有的 101 塔身；塔底沒有新增電梯 | 56 × 52，高台中央任務戰區 |
| 飛船貨艙 | 點陸生珊瑚礁薇歐拉旁的原有飛船 | 左側登船 → 右側 Boss 區，沿路有異形卵 |
| 火山口山脊 | 火山貼圖背面；`D.SECRET_SCENES.volcanoHit` 定義 20 × 14 的地面點擊範圍，高 11，刻意放大便於點擊 | 從下往上，山路盡頭是 Boss 區，兩側可見山下森林 |
| 水晶實驗室 | 迷霧沼澤右上角的無標籤石砌地牢入口 | 穿過水晶與設備，往內側任務區 |

- **貨艙 LED**：`js/secret-scenes.js` 的 `cargoLeds()` 在艙壁與走道旁交錯放置粉紅、綠色燈具，各 11 盞，地板有對應的柔和反光。這些燈具是純場景美術，請保留由左往右的通行與 Boss 戰區。

各場地的 `spawn`、`bossSpawn` 和 `exit` 都已設定；任務 Boss 在 `bossSpawn` 生成（玩家進入該場地、距離 30 公尺內）。出口名牌只在所在場地顯示（`world.js` `placeLabels()` 比對 `SC.roomAt`）。

## 任務道具圖示與獎勵通知

- `js/quest-item-pixels.js` 的 `G.QUEST_ITEM_ART` 保存玩家核准的四張 36 × 36 透明像素圖。圖示 ID 是 `dogMedal`（狗學派項鏈）、`catMedal`（貓學派項鏈）、`nautKey`（鸚鵡螺號鑰匙）、`tsmcChip`（TSMC 晶片）。`D.QUEST_ITEMS` 對應說明，`S.qitems[id]` 存數量，`G.UI.qicon(id, px)` 共用於清單、說明與獎勵視窗。
- 獎勵浮窗用 `G.UI.rewardToast(type, id)`，顯示圖片、名稱和騎士介面的查看位置，約 4 秒消失。Boss 裝備由 `combat.js` 的 `reward()` 在新裝備入庫後通知；任務物品由 `frontier.js` 在玩家實際領取且第一次入袋時通知，沿用既有任務與掉落規則。
- 後續新增獎勵時，先完成實際發放，確認是新取得才呼叫浮窗。任務道具的 type 是 `quest`；裝備沿用 `armor`、`lance`、`sword`、`horse`、`shield`。

## 遠古遺跡（第 84 輪）
- `D.RUINS`（x -110…-46、z 112…170，北邊山口 pass [-68,-56] 接陸生珊瑚礁）；區域 `D.FOREST.zones`「遠古遺跡」Lv 52～60，小怪 rknight 流浪騎士／mosquito 巨大蚊子（飛）／maneater 食人花（spd 0 不會動、遠程，`heavy()` 推不動）。
- 王：`golem` 巨型石雕魔像（西邊廣場 `D.RUINS.plaza`，`axeSk` 丟飛斧＝`lob()`＋紅色警示圈，落地範圍傷害）、`cwhale` 巨大腐化鯨魚（東邊淺水 `D.RUINS.water`，`summon: ['miniammo']` 一次 35 隻、`sumTxt`）。卡片：golem 技能傷害 40→120%、cwhale 防禦 10→50%。
- `mslSk`（機械大蜘蛛）：`missile()` 先升空再俯衝。王的特殊攻擊都在 combat.js `bossSkills()`。
- 王的美術：GPT 的 `~/Documents/Codex/2026-11-25/new-chat/outputs/ancient-ruins-handoff/bosses/` 用 scratchpad `ar/extract.py` 縮 1/8 轉成 `js/ruins-boss-pixels.js`（鯨魚待機／移動翻成朝右）；`art-mobs.js` 的 `bossAttacks` 要有這兩隻。小怪與場景（羅馬柱、拱門、骨骸）在 `js/art-ruins.js`、場景配置 `regions.js ruins()`。

## 架構
- `js/data.js` 數值文字 → `js/skills.js` 等級／技能點／靈氣（G.SK）→ `js/knight.js` 盔甲拼圖＋能力計算（G.K）→ `js/art.js` 像素美術（G.A）＋`js/art-mobs.js`（怪物、召喚物、家具、森林）→ `js/world.js` 3D 村莊＋黑暗森林＋自己的家外觀（G.W）→ `js/pack.js` 盔甲配置介面（G.PK）→ `js/joust.js` 騎馬衝鋒（G.J，2D 畫面）→ `js/combat.js` 即時戰鬥（G.CB：森林打怪＋競技場劍術比武）→ `js/home.js` 家裡（G.HM：擺家具、貓狗跑來跑去）→ `js/tree.js` 技能樹介面（G.TR）→ `js/game.js` 存檔／主迴圈 → `js/ui.js` 介面。
- 貓狗形狀：`D.PETS[id].shape` 每列一個字串，H 頭、B 身體、L 腳、T 尾巴、. 空。可旋轉 0~3（K.rot）。
- 貓狗能力只有 atk／def／hp（第 18 輪拿掉騎術）。戰力主要來自盔甲裡的貓狗：`D.PET_MUL` 倍率＋格子加成（`D.SLOT`，腿甲＝攻速）＋塞滿加成，武器只是小加成。
- 盔甲格子：`D.ARMORS[id].grid`，o 一般、H 頭盔、A 手臂、C 胸甲、G 腿甲、. 不能放。新增盔甲後確認現有貓狗能塞滿。`legend: true` 的裝備（傳說）不能買，是騎馬衝鋒第一次打贏的獎品（`D.JOUST[i].legend`）。
- 技能六大體系（`D.TREES`）：fur 毛皮堡壘、aura 費洛蒙靈氣、wolf 華爾街之狼、sun 躺著曬太陽、vamp 吸血鬼之牙、necro 死靈術式。每個體系 10 招（row 0~2 各 3 招＋row 3 大招），最多開 3 個體系（`S.treesOn`）。type：passive（`ps`／`ps2` 加到 `SK.PS` 的能力）、aura（`au`，同時開 1 個，大招「聖騎士證照」（第 60 輪前叫萬獸之王）可開 2 個）、active（效果寫在 combat.js `cast()` 的 switch，`ai` 決定自動施放時機）。刪掉或改 id 的技能，讀檔時 `SK.migrate` 會退點。
- 技能列 `S.bar`（最多 `D.BAR_MAX` 個，順序＝自動施放優先順序），森林打怪和競技場比武共用；`S.autoCast` 森林裡要不要自動放。
- 黑暗森林：村子南邊（z > `D.FOREST.z0`）無縫地圖，三個區域 `D.FOREST.zones`（等級越深越高），怪物 `D.MOBS`、等級成長 `D.mobScale`；打倒有機會救出貓狗（`D.RESCUE`／怪物的 `rescue`）。
- 冒險者公會 `js/guild.js`（G.GD）：懸賞 `D.BOUNTIES`（`S.quests`，打完當場領獎）、夥伴騎士 `S.mate`（人頭 `A.mate`，能力 `D.MATE_RATIO`，技能 1 個體系；戰鬥在 combat.js `mateAI`）。
- 特殊貓狗 `D.SPECIAL_PETS`（一小格，`special`＝`D.MECH` 機制，放進穿著的盔甲才有效、重複無效），許願井（`D.PLACES.well`）搜到。
- 小地圖 `js/minimap.js`（G.MM）：可以傳送回自己的家、浪浪動物之家。
- 迷霧沼澤：森林再往南（`D.SWAMP_Z`～`D.WORLD_Z`），王列表 `D.FOREST.bosses`。
- 第 26 輪新地圖：亂葬岡（`D.GRAVE_Z`～`D.WORLD_Z`）、沙丘／城市遺跡（`D.SIDE`，|x| 46～110，只從 z≈0 的小路接過去；區域有 x0/x1）。地圖建在 `js/regions.js`（G.RG，也管王的寶箱、帳篷、地上引導線），美術在 `js/art-world2.js`。野外判斷 `CB.wild()`。
- 第 27 輪：火山地帶 `D.VOLC`（沙丘南邊，山口 `pass`）建在 regions.js `volcano()`，美術 `js/art-world3.js`（火山怪、梅莉露／米蕾／保羅、沙蟲坐騎、傳說裝備圖）。世界王倒下噴寶箱（`RG.spawnChest`，動態 `D.PLACES['drop_N']`）；第一次打倒掉傳說裝備 `D.GEAR_DROPS`（裝備的 `from`＝誰掉的）。盔甲順序 `D.ARMOR_ORDER` 照格子數排。
- 第 37 輪：冰雪遺跡 `D.ICE`（火山南邊）、陸生珊瑚礁 `D.REEF`（城市遺跡南邊）建在 regions.js `ice()`／`reef()`，美術 `js/art-world4.js`、薇歐拉的飛船圖 `js/ship-pixels.js`；新 NPC 互動（皮衣老黃商店 `S.huang`、艾路貓與獵人、薇歐拉＋V）在 `js/frontier.js`（G.FR）。王的體型 `D.BOSS_SCALE`；夥伴數值 `D.MATE_MUL`；飛彈動畫在 combat.js `missile()`（照星際貨運的升空→俯衝軌跡）。
- 第 38 輪：技能體系 9 個（新增 print 3D 列印；mad 改名精神異常），召喚獻祭／血源詛咒／人格分裂／生死顛倒在 combat.js `madStats()` 直接改能力值，3D 列印給召喚物＋夥伴的加成在 `teamBuf()`；靈氣範圍 `D.AURA_R`；被動數值用 data.js `lp(1級, 10級)`。
- 第 42 輪：技能體系 10 個（新增 alch 煉金術師，技能 id `al_*`）；地上的魔法陣／火燒區在 combat.js `zones`（`addZone`），全體被動用 `sqPs()`／`sqV()`（主角、夥伴誰的高用誰的）；召喚物自己的技能在 `SUM_SK`；吸血鬼之牙的嗜血改成召喚嗜血熊 `v_bear`。
- 第 45 輪：技能配置存檔 `S.presets`（tree.js）；傳送點 `S.guildTp`／`S.felyneGift`；九命無敵 `u.invT`。
- 第 60 輪：精神異常大改——召喚獻祭數值表 `D.SAC`、光環反轉 `D.FLIP`（數值都照該被動的等級 `D.sacV`，說明由 `SK.desc` 自動列出）；有毒治療 `toxTick`、血源詛咒 `bcTick`（吸血一律走 `leechTo`）、反轉術式改煉成陣（`flipZones`）、手搖飲發作 `drink`；靈氣範圍圈 `auraRings()`。
- 第 48 輪：技能體系 11 個（新增 mate 重點栽培，只給主角；`pp()`＝主角的被動）；武道訓練場 `js/dojo.js`（G.DJ，`D.DOJO.room`，`CB.spawnDummy`，`DJ.frame` 暫停）。
- Boss 卡 `js/cards.js`（G.BC，`D.CARDS`、`S.cards`；`BC.ctx`＝這場戰鬥選到的卡，`K.stats` 會加進去）＋沙丘神槍手威席；教堂地牢 `js/dungeon.js`（G.DG，`D.DUNGEON`，房間在地圖外 z<-46）。
- 新手提示：`S.seen`（k 騎士頭像、pack 配置盔甲、arena 比武大會）沒看過會閃；紅點：技能點、新貓狗（`S.petSeen`）、新 Boss 卡（`S.cardNew`）。`nolabel` 的地點不顯示名字。
- 自己的家：`D.PLACES.house`，`S.house` 買了沒、`S.home`（furn 家具、floor、wall）；家具 `D.FURN`。
- 罐罐：`S.cans`，用來收養流浪貓狗、到浪浪動物之家認養；10 金幣 = 1 罐（`D.CAN_RATE`）。
- 存檔 key `meowoof-knights-save-v1`，設定 key `meowoof-knights-settings`。

## 框架（幾款遊戲共用的習慣）
- 右上齒輪設定：語言、背景音樂開關＋音量、像素大小、存檔匯出／匯入、神秘模式（`D.SECRET_CODE` 7777777＝金幣 9999＋每種貓狗；`D.SECRET_ALL` 0727＝全部商品＋技能點 999；`D.SECRET_LV` 8888＝等級 +10；`D.SECRET_MAX` 10250727＝技能全滿＋💰🥫 99999＋全部裝備＋全部傳送點＋Boss 卡全強化）、抖內（PayPal `D.DONATE_URL`）、重新開始。
- 開場：取名 → 劇情；名字在左上角，點名字跳出抖內視窗。
- 手機＋桌機都要能玩：手機面板從下方拉出；桌機面板在右側。
- 多語系：畫面文字一律用 `G.t('繁中原文', {參數})`；英文在 `lang/en.js`；改完跑 `node tools/i18n.js --missing` 看缺哪些英文，補完再跑 `node tools/i18n.js` 重新產生 `lang/zh-CN.js`（不要手改）。

## 增益數值約定

- 技能平衡只改用戶點名的技能與效果。若用戶只指定滿級值，保留既有的一級值並用 `lp` 等距成長至滿級。新增會隨等級成長的效果時，先訂較低的一級值，再以相同方式分配。
- 「+N%」指在原值上增加 N%，例如最大 HP 100、+77% 後為 177。機率欄位標示「+N 個百分點」時直接相加，照既有上限規則結算。固定裝備數值直接加到屬性。
- 道具開關需同步更新戰鬥、已開啟的能力面板與存檔。切換最大 HP 加成時保留當前血量比例，避免切換時補血或扣除額外血量。

## 🔒 Boss 美術鐵則（不可違反；第 134 輪重申）
- 所有新 Boss、重製 Boss、以及任何 Boss 美術修改，都必須直接以遊戲內既有 Boss 卡上的實際像素圖為風格標準：密集細節、材質像素、明暗層次、輪廓與像素顆粒尺度均須一致。先看 `G.BOSS_ANIMATIONS`／`G.BOSS_PIXELS` 對應的 Boss 卡原圖，再製作新圖。
- **不可**只把舊的簡化 Boss 圖加細節、換色或補裝飾，假稱已符合 Boss 卡風格；若現有圖不合規，必須重新製作整套姿勢貼圖，使它看起來就是同一批 Boss 卡原畫。
- 新圖必須存為透明背景像素素材，採用 `G.BOSS_ANIMATIONS` 調色盤索引格式；idle／walk／attack／hurt 至少各兩格，透過 `A.mob()` 同時供 Boss 卡與戰鬥畫面使用。不得以簡化方塊、幾何程序草圖、平滑插畫或低細節剪影替代。
- 上版前必須用 `node tools/check-boss-art.js` 驗證最終渲染貼圖，並按遊戲腳本實際載入順序核對 Boss 卡和戰鬥共用的是同一份合規素材。未符合卡片風格就不能上版。
- 凱莫堡周邊三王第 134 輪重製原畫在 `assets/kaer-field-bosses/`；由 `tools/gen-kaer-field-bosses.js` 量化輸出。PNG 僅作美術來源與轉檔用途，不由遊戲執行時載入。後續編輯先改原畫，不可回退到舊的程式逐像素簡化圖。

## 湖中女神防衛戰（第 90 輪）
- 檔案：js/tower-defense.js（G.TD），要在 secret-scenes.js 之前載入（註冊 D.SECRET_SCENES.rooms.lakeTD）。場景用 G.SC.capture('lakeTD', G.TD.build)。
- 塔／隊員／女神都是 combat.js 的 unit，AI 走 u.tdAI；戰鬥函式從 G.CB.api 拿。怪物 u.td=true、u.dg=true（不觸發大世界王的掉落）。
- 存檔 S.td = { max, tree, towers:[{i,j,id}], met }。塔圖 assets/td/*.webp（星際快遞武器零件縮圖）。
- 數值表：D.TD_TOWERS、D.TD_SQUAD、D.TD。
- 第 92 輪：塔是 tdKind 'tower'，有體力、會被打壞，怪物優先打塔（combat.js 走 G.TD.nearTower）；塔和隊員倒下 15 秒後復活。塔的 o.u／o.dead 用不可列舉屬性掛在存檔物件上（不然 JSON.stringify 碰到 three.js 循環參照，存檔會默默失敗）。每一款塔最多 2 座（第 94 輪，T_LIMIT）。守女神時 CB.hold＝不要移動。小怪 ×5，每隻獎勵 u.rw=0.2。
- 第 93 輪：Boss 卡在整備分頁開關（S.td.cardsOff，applyCards() 設 G.BC.ctx），不再每波選；run.auto＝連戰。視窗內 [data-td] 按鈕走 act()，pointerup 觸發＋click 去重。

## 無雙割草（第 97 輪）
- 技能 `mw_*`，數值表 `D.MOW`。投射物在 combat.js `mows`（跳跳刀／劍影的劍、圓鋸、無人機子彈），分裂只排除剛打到的那隻；每串上限 `D.MOW.chain`、場上上限 `D.MOW.cap`（效能，不要拿掉）。
- 冷卻跟等級變的技能用 `cdl`＋`id`，顯示一律 `SK.cdv(id, l)`。衛星雷達射程走 `rbx(u)`／`api.radarB`。圓鋸台是 type `saw` 的召喚物（`sawAI`，不會動）；無人機、劍影只是圖不是 unit。
- 第 98 輪：`mw_fission`＝寄生子母飛彈（`paraMsl`／`paraBoom`，狀態 `parasite`，die() 觸發），`mw_radar`＝飛彈懷孕衛教（ps `mwParaSlow`／`mwParaDmg`／`mwParaR`）；舊的 `mwRadar`／`mwRange`／`mwMateAspd` 已經沒有技能給，相關程式回傳 0。防衛戰塔 `T_REVIVE` 60 秒，打完一波全修。

## 確認／輸入視窗（第 96 輪）
- 不要用瀏覽器 confirm／prompt／alert（要包 Steam 桌機版）。在 click handler 裡寫 `if (!G.UI.confirm(msg, 按鈕元素)) return;`、`const v = G.UI.prompt(msg, 預設, 按鈕元素); if (v == null) return;`：第一次跳遊戲內視窗，按確定後會重新點一次同一顆按鈕。

## 待安排的新裝備

[日月裝備紙娃娃素材與交接](assets/pending-gear/sun-moon/README.md)：第 99 輪已接入（`js/gear-paper-doll-pixels.js`＋`gear-paper-doll-adapter.js`，數值在 data.js：sunKite／moonKite／spiralLance／goldenPegasus／silverPegasus／bloodMoon）。目前 `hint: '？？？？？'` 拿不到，**取得方式等玩家說劇情再接**。
- 裝備可以帶額外能力 `aspd crit critDmg dodge leech`（劍／盾／馬／長槍都算，knight.js 的 `gx()`；長槍的 aspd 原本就算過）；商店顯示用 ui.js `gearX()`。

## 運河之都擴充（第 100 輪）
- 噴水池＋女神＋金銀裝備故事：js/canal-fountain.js（`D.CANAL_GOD.gifts`；條件看 `G.S.td.max`）。噴水池在 AT.build 呼叫 `G.CF.build()`、動畫 `G.CF.tick`。
- 左右淺灘：js/canal-shoal.js（房間 canalWest/canalEast、魚怪、zone）。`D.CANAL_ROOMS` 三個房間共用可見性與找路格子；新增運河周邊房間記得加進去。
- 防衛戰怪物只打路過 6.5 公尺內的塔（`TD.nearTower(u, r)`）。

## 鸚鵡螺號與運河 Boss（第 101 輪已接入）

- js/nautilus.js（`G.NT`）：淺灘四隻王（左 gshark、plobster；右 soctopus、seaslug）、船艙房間 `nautilusShip`（要 `S.qitems.nautKey` 才開得了閘門）、船艙小怪 skcrew／coralzomb／barnspider／mstar（zone `zRev`：越往裡面等級越高）、最強王 `deepdread`（遠古深海恐懼）、市長開的運河傳送點 `S.canalTp`（鬼島地圖上方的按鈕 `NT.tpButton`）。
- js/abyss-ship.js（`G.NA`，第 109 輪）：新鸚鵡螺號房間 `abyssShip`（x -48~48、z -1040~-976，安全區沒有 zone、沒有隔牆遮罩）。打倒 deepdread → `S.dreadDown`（舊存檔有血月魔劍也算）→ 運河之都噴水池下方出現黃昏卿 `canalDusk`（掛在 `G.CF.build/tick`），對話「下潛2萬海里深淵」進船。船上 NPC：abDusk、abKatya、abKing、abJohns、abGordis、abSam、abHans、公安99課 `abSq_<id>`（圖用 `G.TDRosterArt`）。3D 道具共用 `G.NT.kit`（GPT 的魚雷架、鍋爐、控制台、培養槽、駕駛艙、吊臂）。
- 深淵下潛（第 112 輪，`G.AD`）：js/abyss-dive.js 動態載入 abyss/js/dive.js（ES module，照《漂浮國度》改寫，畫在 #abyss）。ship.js＝83 款船件 3D 建模（`sample` 各槽位清單、`buildPart` 給縮圖）、thumbs.js＝離屏拍縮圖、catalog.js＝星際快遞數值＋新增零件、world.js＝深淵場景與區塊生成、missiles.js＝騎士飛彈圖。存檔 `G.S.abyss`（equipment／owned／look／hp／depth／best／skills）。NPC：卡蒂雅 `G.AD.shop('parts')`、約翰斯 `G.AD.shop('weapons')`、歌迪斯 `G.AD.skills()`。tools/i18n.js 也掃 abyss/js。abyss/_view.html、_gallery.html 是本機看模型用（.git/info/exclude，不進 git）。
- 第 113 輪深淵下潛擴充：技能資料 abyss/js/skilldata.js（5 體系×10 招、最多開 2 體系、技能列 6 格、技能點＝最深/500＋`A.spBought`；機殼99課升級表 `UPG`→`A.upg`）。dive.js 傷害一律走 `hit()`（來源加成 `srcMods`、敵人狀態 `m.fx`），主動技能 `doCast()`／自動時機 `useful()`，無人艇 `drones`，海盜 `PIRATES`，起始深度 `startMenu()`→`begin()`，紀錄 `A.log`。每把武器只能裝一個砲位（陣列可有 null）。側翼是獨立槽位 `wing`。
- 王的圖：js/canal-boss-pixels.js（GPT 三格姿勢圖去背、縮小、對齊、63 色調色盤；呼吸／受傷影格載入時才產生）。新的王技能 `ringSk`（combat.js bossSkills：腳下紅圈、delay 秒後範圍傷害）。
- 房間設 `nav: true` 就會用自己的找路格子（world.js navigationGrid）。
- 第 102 輪：蒸氣龐克螃蟹 steamCrab、螳螂蝦 steamMantis＝船艙小王，蚌殼精 steamClam＝鸚鵡螺號門口。第 129 輪起這 8 隻和凱莫堡 5 王都有 Boss 卡。
- [素材與原型](assets/pending-areas/canal-nautilus/README.md)

## 凱莫堡周邊與學生劇情（第 129 輪）
- `js/kaer-fields.js`（G.KF）：廣場左右下三塊怪物地圖 kaerWest／kaerEast／kaerSouth；第 132 輪三王 kcCorpseSpider／kcTwinWolf／kcSkullCrab（data.js `D.QUEST_BOSSES`，美術由 `node tools/gen-kaer-field-bosses.js js/kaer-field-boss-pixels.js` 產生，改圖改產生器；狼人的 `gunSk` 在 combat.js bossSkills）；`D.KAER_ROOMS` 跟廣場互相看得到（`SC.linked`，新增相連房間記得加）。廣場邊界缺口位置 `KF.GATE`。
- 學生 `D.KC_STUDENTS`（npc-cameo.js 畫圖與對話）：`S.kcSaved`；三人救齊找老米／傑克特給 `petDiploma`。
- 地圖按鈕一律用 `G.AT.mapBtn()`（✈ 飛空艇地圖）。王秒殺加強 `D.BOSS_UP`／`S.bossUp`。騎士搖桿 `#kJoy`（world.js）。

## 湖底古神與魅魔（第 130 輪）
- 開通類條件記旗標不吃道具：凱莫堡航線 `S.seen.kaerPass`（`KM.pass`）、鸚鵡螺號閘門 `S.seen.nautOpen`。新增「要道具才能去」的地方也照這樣：第一次成功就記旗標。
- `js/cthulhu-quest.js`（G.CQ，`S.cq` 1/2/3）：傑克特任務、狼嚎雪松林湖泊 `kfLake`（`KF.LAKE`）、魅魔 NPC `kmSucc`（用 `NC.add`）、笛子圖與愛心圖。文字在 `D.CTHULHU`。
- 古神戰在 `abyss/js/dive.js` `cthulhu()`（`ct` 狀態、`ctCast` 四種紅圈、`ctModel` 3D 模型）；敵人有 `rad` 時 `dist()`／`splash` 量到身體邊緣。
- 魅魔夥伴：combat.js `succ`／`succHeart()`、狀態 `charm`（`defOf` ×0.73）；圖 `js/succubus-pixels.js`（`G.FQ.succArt(f, pose)`）。

## 任務道具交換鏈與地區村子傳送（第 136 輪，以後都照做）
- **任務道具 A 換 B**：一定要加進 `D.QUEST_TRADES`（data.js）。發 A 之前用 `G.QI.owned(A)`／`G.QI.traded(A)` 判斷（不要只看 `S.qitems[A]`）；已經有 B 的 A 會在存檔、讀檔時被 `G.QI.clean()` 自動拿掉。
- **新城鎮／新地區**：飛空艇站停放共用的 `G.AIR.zeppelin()`，航點本身只處理世界航線。玩家抵達該區後，才開放對應的小地圖。
- **地區傳送**：在 `D.TOWN_TP` 登記地區房間、目的地與開放條件。返城動作統一用 `G.MM.mapActions()` 放在地圖下方。有對話解鎖的地點用 `G.MM.unlockTown()` 保存旗標，再以 `G.MM.townMarker()` 將圖示畫在該區地圖的傳送位置。支線進度與道具變動不重設傳送旗標。
- **賽博三城**：賽博主城、熊市、牛市各為三乘三街廓，中央格留給廣場及主要設施。主城的固定服務與黃昏卿、湖中女神共用凱莫堡的 `G.NC.plazaServices()`。捷運讀取既有任務道具古代悠遊卡，搭乘不消耗道具。

