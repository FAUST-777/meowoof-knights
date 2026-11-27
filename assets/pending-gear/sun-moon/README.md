# 貓狗裝盔甲｜六件新裝備的 Claude Code 交接

玩家已確認這六件裝備的像素造型與紙娃娃尺寸。貼圖、上身預覽和接入檔都在本目錄。等玩家提出新裝備需求時，再與玩家確認數值、掉落或任務取得方式、進度條件及是否上版。這次交接只納入素材與說明。

所有裝備 PNG 均為原生像素尺寸，含透明背景。縮放請關閉平滑。預覽圖將輸出的貼圖以整數倍率放大。

| 裝備 | 建議資料 ID | PNG／畫布 | 放置方式 |
| --- | --- | --- | --- |
| 黃金太陽盾 | `sunKite` | `sun-kite.png` · 28 × 32 | 盾面朝前，中央對齊 x=14，盾尖向下，沿用黑龍盾的疊圖位置 |
| 白銀月亮盾 | `moonKite` | `moon-kite.png` · 28 × 32 | 同黃金太陽盾 |
| 金銀螺旋交織騎士矛 | `spiralLance` | `spiral-lance.png` · 56 × 22 | 左握柄、右矛尖，水平軸 y≈11。由既有騎乘程式依姿勢旋轉 |
| 金色天馬 | `goldenPegasus` | `gold-pegasus-0…3.png` · 每格 61 × 47 | 朝右，四格步態，座點 x=29、y=22 |
| 銀色天馬 | `silverPegasus` | `silver-pegasus-0…3.png` · 每格 61 × 47 | 朝右，四格步態，座點 x=29、y=22 |
| 血月魔劍 | `bloodMoon` | `blood-moon-sword.png` · 35 × 15 | 左握柄、右劍尖，水平軸 y≈7。沿用月光大劍的手持與圖示位置 |

## 接入

1. 將 `gear-paper-doll-pixels.js` 及 `gear-paper-doll-adapter.js` 放進遊戲 `js/`，在 `art-world3.js` 與既有裝備美術後依序載入。同步解碼版適用本機檔案及網站。
2. 新增裝備時，在 `js/data.js` 的 `D.SHIELDS`、`D.LANCES`、`D.SWORDS` 和 `D.HORSES` 用上表 ID 建立資料。若最終採用其他 ID，同步更新 adapter。
3. 既有紙娃娃使用 `A.sword()`、`A.mountGear()`、`A.horse()` 和 `A.mountSeat()`，adapter 已接到這些入口。裝備數值、掉落與存檔規則由後續裝備資料決定。

## 驗證

接入檔已在 Chrome 透過現有的紙娃娃及騎乘渲染器載入，檢查過六件素材的尺寸與八個坐騎影格，並輸出 `equipped-preview.png`。當正式加入裝備時，請驗證商店／騎士面板圖示、攻擊姿勢、騎乘衝鋒與外觀切換。
