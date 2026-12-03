# 給 Claude 的交接：遊戲美術資源「移動城市」

第 146 輪已在 `js/moving-city.js` 接入護送任務第一階段。下文保留原始素材規格和打樣交接紀錄。

玩家已確認「鐘爐行城」打樣，請以這套美術安排後續劇情串接。遊戲美術資源名稱為「移動城市」，「鐘爐行城」是打樣中的暫名。定位是劇情友軍單位。哥德式尖塔和蒸汽龐克鍋爐建在八足蜘蛛機械平台上，像素材質參考屍骸蜘蛛 Boss 卡。

## 已交付

| 檔案 | 用途 |
| --- | --- |
| [source-sheet.png](assets/pending-areas/moving-city/source-sheet.png) | 核准打樣的 2×2 透明原畫，順序為站姿、步態 A、過渡、步態 B |
| [city-frames.png](assets/pending-areas/moving-city/city-frames.png) | 640×128 透明貼圖，橫排四格，每格 160×128，順序同原畫 |
| [index.html](assets/pending-areas/moving-city/index.html) | 自含式互動打樣，含四種動畫與暫停功能，也可查看 Canvas 特效實作 |
| [clockwork-city.gif](assets/pending-areas/moving-city/clockwork-city.gif) | 四段動畫的循環預覽 |

## 動畫與接入邊界

- 站立呼吸使用第 0 格。車身微幅上下起伏，煙囪排蒸氣。
- 走路以零起算格號 1 → 2 → 3 → 2 循環，打樣為每秒 6 格，搭配車身沉降與落腳粉塵。
- 發射煙火從甲板雙筒依序發出琥珀及青綠色信號。使用站姿加獨立粒子層。
- 探測燈掃描從艦首青色燈具掃過地面。使用站姿加獨立光束層。
- 160×128 是凱莫堡常見 80×64 Boss 卡貼圖規格的兩倍。接入時再依場景與參照 Boss 確認世界座標比例和腳底錨點，避免貼圖尺寸與世界縮放各乘一次。
- 本次交付為獨立美術資源。登場地點、劇情觸發、行走路徑、碰撞，以及掃描是否影響玩法，等玩家安排。建議將地圖上的友軍控制和四種動畫狀態分開，煙火先保持信號演出。
- 接入時沿用專案的像素渲染與透明貼圖處理。依實際場景驗證入場、走位、切換動畫、離場清理及手機畫面比例。依專案規則用無頭瀏覽器與程式斷言驗證。

## 移動城市專屬任務 NPC「七娜米」

玩家已核准七娜米打樣。她是移動城市的專屬任務 NPC。像素比例、輪廓和顆粒參考 `js/succubus-pixels.js` 的魅魔夥伴。造型為淺綠髮、藍瞳、戴在頭頂的蒸汽龐克護目鏡、無袖露腰白襯衫、牛仔短熱褲及紅色短靴。武器為帶黃銅滾筒的遊戲內榴彈發射器。

| 檔案 | 用途 |
| --- | --- |
| [source-sheet.png](assets/pending-areas/moving-city/nanami/source-sheet.png) | 4×2 透明原畫，依下列格序從左到右、由上到下排列 |
| [nanami-frames.png](assets/pending-areas/moving-city/nanami/nanami-frames.png) | 576×56 透明貼圖，橫排 8 格，每格 72×56，角色朝右，腳底對齊畫格內 y=53 |
| [index.html](assets/pending-areas/moving-city/nanami/index.html) | 自含式互動預覽，含四個動畫、播放節奏與暫停控制 |
| [nanami.gif](assets/pending-areas/moving-city/nanami/nanami.gif) | 四種動畫的循環預覽 |

格號從 0 開始。貼圖格序為 0–1 站立呼吸、2–3 走路、4–5 挨打、6–7 攻擊。此順序以七娜米貼圖為準，魅魔夥伴的攻擊與挨打格序相反。

- 站立呼吸循環 0 → 1。走路循環 2 → 0 → 3 → 1，站姿短暫充當過渡。
- 挨打從 0 → 4 → 5 → 0。攻擊從 0 → 6 → 7 → 6 → 0，第 7 格已畫入短促槍口閃光。
- 劇情登場條件、對話、任務進度以及是否進入戰鬥等遊戲行為，待玩家安排。此批素材已可供 Claude 串接。
