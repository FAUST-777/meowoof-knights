// 家園新裝潢詞彙。
(function () {
const terms = {
  '裝潢': ['Décor', '装潢', '内装', '인테리어'],
  '窗戶造型': ['Window style', '窗户造型', '窓の形', '창문 모양'],
  '窗外風景': ['Window view', '窗外风景', '窓の景色', '창밖 풍경'],
  '白橡木': ['White oak', '白橡木', 'ホワイトオーク', '화이트 오크'],
  '人字拼木地板': ['Herringbone parquet', '人字拼木地板', 'ヘリンボーン床', '헤링본 마루'],
  '復古拼花磚': ['Vintage mosaic tile', '复古拼花砖', 'レトロなモザイクタイル', '빈티지 모자이크 타일'],
  '亞麻編織地毯': ['Woven linen carpet', '亚麻编织地毯', 'リネン織りのカーペット', '리넨 직조 카펫'],
  '石灰岩牆': ['Limestone wall', '石灰岩墙', '石灰岩の壁', '석회암 벽'],
  '亞麻壁布': ['Linen wallcovering', '亚麻壁布', 'リネンの壁布', '리넨 벽지'],
  '植物圖案壁紙': ['Botanical wallpaper', '植物图案壁纸', '植物柄の壁紙', '식물무늬 벽지'],
  '暖陶磚牆': ['Terracotta brick wall', '暖陶砖墙', 'テラコッタのレンガ壁', '테라코타 벽돌 벽'],
  '方格木窗': ['Wooden lattice window', '方格木窗', '格子の木窓', '격자 나무 창문'],
  '拱形木窗': ['Arched wooden window', '拱形木窗', 'アーチ型の木窓', '아치형 나무 창문'],
  '圓形窗': ['Round window', '圆形窗', '丸窓', '둥근 창문'],
  '三聯景觀窗': ['Three-panel picture window', '三联景观窗', '三連の眺望窓', '삼연 전망창'],
  '村莊晨景': ['Village morning', '村庄晨景', '村の朝', '마을의 아침'],
  '森林小徑': ['Forest trail', '森林小径', '森の小道', '숲속 오솔길'],
  '夕照山丘': ['Hills at dusk', '夕照山丘', '夕暮れの丘', '해 질 녘 언덕'],
};
for (const [i, language] of ['en', 'zh-CN', 'ja', 'ko'].entries()) {
  const table = G.I18N[language];
  if (!table) continue;
  for (const [term, translations] of Object.entries(terms)) table[term] = translations[i];
}
})();
