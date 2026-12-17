// 쓱쓱 영어 미술관 — 그림 데이터 (400×400 좌표, 획 순서대로)
// c(x,y,r): 원, e(x,y,rx,ry): 타원 경로를 만드는 도우미
(function () {
  const c = (x, y, r) => `M${x - r},${y} A${r},${r} 0 1,1 ${x + r},${y} A${r},${r} 0 1,1 ${x - r},${y}`;
  const e = (x, y, rx, ry) => `M${x - rx},${y} A${rx},${ry} 0 1,1 ${x + rx},${y} A${rx},${ry} 0 1,1 ${x - rx},${y}`;
  // 꽃잎 테두리: 가운데 (x,y), 안쪽 r1·바깥 r2, 꽃잎 n개
  const petals = (x, y, r1, r2, n) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 0.5) / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
      const p = (a, r) => `${Math.round(x + r * Math.cos(a))},${Math.round(y + r * Math.sin(a))}`;
      d += (i ? ' ' : `M${p(a0, r1)} `) + `Q${p(a1, r2 * 1.25)} ${p(a2, r1)}`;
    }
    return d + ' Z';
  };

  const THEMES = [
    { id: 'animals', ko: '동물 친구들', en: 'Animals', badge: '동물 친구 배지' },
    { id: 'food', ko: '과일과 음식', en: 'Fruit & Food', badge: '냠냠 배지' },
    { id: 'ride', ko: '탈것', en: 'Vehicles', badge: '씽씽 배지' },
    { id: 'nature', ko: '풍경', en: 'Nature', badge: '풍경 화가 배지' },
    { id: 'art', ko: '명화 따라 그리기', en: 'Masterpieces', badge: '꼬마 거장 배지' }
  ];
  // 그림 난이도: 1 쉬움, 2 보통, 3 어려움 (주제마다 기본값)
  const THEME_DIFF = { animals: 1, food: 1, ride: 2, nature: 2, art: 3 };

  const DRAWINGS = [
    { id: 'cat', theme: 'animals', word: 'cat', ko: '고양이', phrase: 'a little cat', sentence: 'The cat says meow.', strokes: [
      { d: c(200, 220, 110), part: 'head' },
      { d: 'M112,152 L122,62 L178,114' },
      { d: 'M222,114 L278,62 L288,152', part: 'ears' },
      { d: c(160, 205, 12) },
      { d: c(240, 205, 12), part: 'eyes' },
      { d: 'M188,236 L212,236 L200,250 Z', part: 'nose' },
      { d: 'M168,262 Q184,280 200,252 Q216,280 232,262', part: 'mouth' },
      { d: 'M70,226 L138,240' },
      { d: 'M262,240 L330,226', part: 'whiskers' }
    ] },
    { id: 'dog', theme: 'animals', word: 'dog', ko: '강아지', phrase: 'a happy dog', sentence: 'The dog says woof.', strokes: [
      { d: e(200, 210, 85, 95), part: 'head' },
      { d: 'M140,138 C92,128 70,200 94,250 C108,272 128,244 126,206' },
      { d: 'M260,138 C308,128 330,200 306,250 C292,272 272,244 274,206', part: 'ears' },
      { d: c(166, 190, 10) },
      { d: c(234, 190, 10), part: 'eyes' },
      { d: e(200, 236, 18, 12), part: 'nose' },
      { d: 'M172,264 Q200,288 228,264', part: 'mouth' }
    ] },
    { id: 'fish', theme: 'animals', word: 'fish', ko: '물고기', phrase: 'a blue fish', sentence: 'The fish can swim.', strokes: [
      { d: 'M80,200 Q195,80 300,200 Q195,320 80,200', part: 'body' },
      { d: 'M300,200 L362,140 L362,260 Z', part: 'tail' },
      { d: c(138, 188, 10), part: 'eye' },
      { d: 'M172,150 Q205,100 238,152', part: 'fin' },
      { d: 'M178,168 Q196,200 178,232' }
    ] },
    { id: 'pig', theme: 'animals', word: 'pig', ko: '돼지', phrase: 'a pink pig', sentence: 'The pig is pink.', strokes: [
      { d: c(200, 218, 112), part: 'head' },
      { d: 'M118,140 L108,78 L170,108' },
      { d: 'M230,108 L292,78 L282,140', part: 'ears' },
      { d: c(160, 192, 10) },
      { d: c(240, 192, 10), part: 'eyes' },
      { d: e(200, 246, 44, 30), part: 'nose' },
      { d: c(184, 246, 7) },
      { d: c(216, 246, 7) }
    ] },
    { id: 'duck', theme: 'animals', word: 'duck', ko: '오리', phrase: 'a yellow duck', sentence: 'The duck says quack.', strokes: [
      { d: c(170, 130, 56), part: 'head' },
      { d: 'M222,116 L292,132 L222,150', part: 'beak' },
      { d: c(184, 118, 8), part: 'eye' },
      { d: 'M128,170 C58,220 78,322 180,322 L270,322 C342,322 352,240 302,230 C262,224 240,236 216,178', part: 'body' },
      { d: 'M172,246 Q232,230 258,280 Q206,296 172,246', part: 'wing' }
    ] },
    { id: 'bee', theme: 'animals', word: 'bee', ko: '꿀벌', phrase: 'a busy bee', sentence: 'The bee can fly.', strokes: [
      { d: e(200, 230, 100, 70), part: 'body' },
      { d: 'M168,164 Q156,230 168,296' },
      { d: 'M222,162 Q234,230 222,298', part: 'stripes' },
      { d: 'M170,162 C130,72 232,58 198,160' },
      { d: 'M214,160 C232,66 310,82 244,166', part: 'wings' },
      { d: c(262, 212, 8), part: 'eye' },
      { d: 'M100,230 L66,230', part: 'stinger' },
      { d: 'M272,172 Q284,128 314,116' }
    ] },
    { id: 'apple', theme: 'food', word: 'apple', ko: '사과', phrase: 'a red apple', sentence: 'The apple is red.', strokes: [
      { d: 'M200,132 C150,96 80,130 86,216 C92,302 152,338 200,312 C248,338 308,302 314,216 C320,130 250,96 200,132' },
      { d: 'M200,132 Q204,98 222,74', part: 'stem' },
      { d: 'M212,102 Q252,64 290,86 Q252,118 212,102', part: 'leaf' }
    ] },
    { id: 'banana', theme: 'food', word: 'banana', ko: '바나나', phrase: 'a long banana', sentence: 'The banana is yellow.', strokes: [
      { d: 'M86,142 Q108,334 324,276' },
      { d: 'M98,142 Q150,278 318,250' },
      { d: 'M88,142 L84,110 L98,108 L98,142', part: 'stem' },
      { d: 'M318,250 L324,276' }
    ] },
    { id: 'egg', theme: 'food', word: 'egg', ko: '달걀', phrase: 'a big egg', sentence: 'I eat an egg.', strokes: [
      { d: 'M118,200 C96,128 180,94 230,114 C302,94 332,172 306,216 C332,282 250,322 200,302 C138,322 88,270 118,200' },
      { d: c(210, 206, 46), part: 'yolk' },
      { d: 'M188,186 Q198,170 216,174' }
    ] },
    { id: 'cake', theme: 'food', word: 'cake', ko: '케이크', phrase: 'a sweet cake', sentence: 'I like cake.', strokes: [
      { d: 'M100,200 L300,200 L300,320 L100,320 Z' },
      { d: 'M100,232 Q125,258 150,232 Q175,258 200,232 Q225,258 250,232 Q275,258 300,232' },
      { d: 'M190,200 L190,138 L210,138 L210,200', part: 'candle' },
      { d: 'M200,130 Q184,110 200,84 Q216,110 200,130', part: 'fire' },
      { d: 'M66,320 L334,320', part: 'plate' }
    ] },
    { id: 'cherry', theme: 'food', word: 'cherry', ko: '체리', phrase: 'two red cherries', sentence: 'The cherry is sweet.', strokes: [
      { d: c(148, 262, 46) },
      { d: c(258, 252, 46) },
      { d: 'M148,216 Q166,142 220,90' },
      { d: 'M258,206 Q242,142 220,90', part: 'stem' },
      { d: 'M220,90 Q262,58 304,80 Q262,108 220,90', part: 'leaf' }
    ] },
    { id: 'carrot', theme: 'food', word: 'carrot', ko: '당근', phrase: 'an orange carrot', sentence: 'The carrot is orange.', strokes: [
      { d: 'M146,124 L254,124 L200,336 Z' },
      { d: 'M176,122 Q162,76 138,56' },
      { d: 'M200,122 L200,48' },
      { d: 'M224,122 Q240,76 264,56', part: 'leaves' },
      { d: 'M170,176 L196,180' },
      { d: 'M206,232 L226,228' }
    ] },
    // ---- 탈것 (보통) ----
    { id: 'car', theme: 'ride', word: 'car', ko: '자동차', phrase: 'a fast car', sentence: 'The car goes fast.', strokes: [
      { d: 'M62,252 L62,206 Q66,192 92,190 L132,140 L262,140 L302,190 Q338,194 340,214 L340,252 Z', part: 'body' },
      { d: 'M146,154 L194,154 L194,188 L120,188 Z' },
      { d: 'M208,154 L256,154 L284,188 L208,188 Z', part: 'windows' },
      { d: c(126, 256, 28) },
      { d: c(278, 256, 28), part: 'wheels' },
      { d: 'M316,210 L338,210', part: 'light' }
    ] },
    { id: 'bus', theme: 'ride', word: 'bus', ko: '버스', phrase: 'a yellow bus', sentence: 'I ride the bus.', strokes: [
      { d: 'M56,110 L320,110 Q350,110 350,140 L350,282 L56,282 Z', part: 'body' },
      { d: 'M80,136 L140,136 L140,186 L80,186 Z' },
      { d: 'M160,136 L220,136 L220,186 L160,186 Z' },
      { d: 'M240,136 L300,136 L300,186 L240,186 Z', part: 'windows' },
      { d: 'M310,136 L336,136 L336,250 L310,250 Z', part: 'door' },
      { d: c(116, 286, 26) },
      { d: c(276, 286, 26), part: 'wheels' }
    ] },
    { id: 'plane', theme: 'ride', word: 'plane', ko: '비행기', phrase: 'a white plane', sentence: 'The plane can fly.', strokes: [
      { d: 'M56,202 Q56,176 96,176 L296,176 Q346,180 362,202 Q346,224 296,228 L96,228 Q56,228 56,202 Z', part: 'body' },
      { d: 'M172,178 L226,86 L260,86 L238,178' },
      { d: 'M172,226 L226,318 L260,318 L238,226', part: 'wings' },
      { d: 'M78,178 L58,118 L90,118 L124,176', part: 'tail' },
      { d: c(268, 200, 8) },
      { d: c(296, 200, 8) },
      { d: c(324, 200, 8), part: 'windows' }
    ] },
    { id: 'rocket', theme: 'ride', word: 'rocket', ko: '로켓', phrase: 'a big rocket', sentence: 'The rocket goes up.', strokes: [
      { d: 'M200,46 C252,96 258,200 246,290 L154,290 C142,200 148,96 200,46 Z', part: 'body' },
      { d: c(200, 160, 26), part: 'window' },
      { d: 'M156,228 L108,302 L154,290' },
      { d: 'M244,228 L292,302 L246,290', part: 'fins' },
      { d: 'M170,292 Q178,330 200,362 Q222,330 230,292', part: 'fire' }
    ] },
    // ---- 풍경 (보통) ----
    { id: 'house', theme: 'nature', word: 'house', ko: '집', phrase: 'a little house', sentence: 'This is my house.', strokes: [
      { d: 'M110,200 L290,200 L290,330 L110,330 Z', part: 'house' },
      { d: 'M86,208 L200,100 L314,208', part: 'roof' },
      { d: 'M250,152 L250,112 L276,112 L276,176' },
      { d: 'M176,330 L176,262 L222,262 L222,330', part: 'door' },
      { d: 'M238,224 L274,224 L274,258 L238,258 Z', part: 'window' },
      { d: 'M40,330 L360,330' }
    ] },
    { id: 'tree', theme: 'nature', word: 'tree', ko: '나무', phrase: 'a tall tree', sentence: 'The tree is green.', strokes: [
      { d: 'M180,338 L186,244 L214,244 L220,338', part: 'trunk' },
      { d: 'M150,250 C88,250 88,180 128,170 C108,108 180,78 210,110 C252,78 314,118 286,170 C332,190 312,256 254,250 Z', part: 'leaves' },
      { d: c(166, 182, 10) },
      { d: c(240, 204, 10) },
      { d: c(222, 146, 10), part: 'apples' },
      { d: 'M70,338 L330,338' }
    ] },
    { id: 'mountain', theme: 'nature', word: 'mountain', ko: '산', phrase: 'a high mountain', sentence: 'The sun is over the mountain.', strokes: [
      { d: 'M36,320 L150,146 L214,246 L272,168 L364,320', part: 'mountain' },
      { d: 'M128,180 L150,146 L172,180 L160,172 L150,184 L140,172 Z', part: 'snow' },
      { d: c(310, 86, 30), part: 'sun' },
      { d: 'M64,112 Q62,88 88,90 Q100,66 126,80 Q152,72 154,98 Q172,106 158,118 L76,118 Q60,118 64,112', part: 'cloud' },
      { d: 'M36,320 L364,320' }
    ] },
    { id: 'sea', theme: 'nature', word: 'sea', ko: '바다', phrase: 'the blue sea', sentence: 'A boat is on the sea.', strokes: [
      { d: 'M110,250 L290,250 L260,292 L140,292 Z', part: 'boat' },
      { d: 'M200,250 L200,84' },
      { d: 'M206,92 L292,232 L206,232 Z' },
      { d: 'M194,118 L128,232 L194,232 Z', part: 'sail' },
      { d: 'M24,300 Q60,280 96,300 Q132,320 168,300 Q204,280 240,300 Q276,320 312,300 Q348,280 376,298', part: 'waves' },
      { d: 'M60,340 Q96,322 132,340 Q168,358 204,340 Q240,322 276,340 Q312,358 348,340' }
    ] },
    { id: 'rainbow', theme: 'nature', word: 'rainbow', ko: '무지개', phrase: 'a big rainbow', sentence: 'I see a rainbow.', strokes: [
      { d: 'M60,270 A140,140 0 0,1 340,270' },
      { d: 'M90,270 A110,110 0 0,1 310,270' },
      { d: 'M120,270 A80,80 0 0,1 280,270', part: 'rainbow' },
      { d: 'M28,292 Q24,262 56,264 Q70,240 98,258 Q126,256 122,292 Z' },
      { d: 'M278,292 Q274,256 302,258 Q330,240 344,264 Q376,262 372,292 Z', part: 'clouds' }
    ] },
    { id: 'flower', theme: 'nature', word: 'flower', ko: '꽃', phrase: 'a pretty flower', sentence: 'The flower smells nice.', strokes: [
      { d: petals(200, 140, 30, 62, 6), part: 'petals' },
      { d: c(200, 140, 26) },
      { d: 'M200,202 L200,334', part: 'stem' },
      { d: 'M200,286 Q236,250 266,262 Q240,294 200,286' },
      { d: 'M200,256 Q164,222 134,234 Q160,266 200,256', part: 'leaves' },
      { d: 'M70,334 L330,334' }
    ] },
    // ---- 명화 따라 그리기 (어려움, 저작권이 끝난 작품을 단순하게 바꾼 밑그림) ----
    { id: 'starry', theme: 'art', word: 'star', ko: '별', phrase: 'a starry night', sentence: 'The stars shine at night.',
      art: { ko: '별이 빛나는 밤', en: 'The Starry Night', by: '빈센트 반 고흐', year: 1889 }, strokes: [
      { d: 'M72,362 C60,280 88,200 96,112 C104,200 134,280 124,362', part: 'tree' },
      { d: c(318, 76, 30), part: 'moon' },
      { d: c(240, 70, 12) },
      { d: c(150, 56, 10) },
      { d: c(330, 170, 12), part: 'stars' },
      { d: 'M160,150 C160,112 236,112 236,148 C236,176 186,178 188,150 C190,132 214,134 214,148', part: 'wind' },
      { d: 'M36,226 Q120,190 200,222 Q280,254 364,214' },
      { d: 'M222,200 Q256,186 290,200' },
      { d: c(60, 80, 9) },
      { d: 'M132,330 Q244,282 368,304', part: 'hill' },
      { d: 'M176,332 L176,312 L192,298 L208,312 L208,332' },
      { d: 'M250,322 L262,250 L274,322', part: 'church' }
    ] },
    { id: 'sunflowers', theme: 'art', word: 'sunflower', ko: '해바라기', phrase: 'yellow sunflowers', sentence: 'The sunflowers are yellow.',
      art: { ko: '해바라기', en: 'Sunflowers', by: '빈센트 반 고흐', year: 1888 }, strokes: [
      { d: 'M136,250 L264,250 L252,352 L148,352 Z', part: 'vase' },
      { d: 'M128,250 L272,250' },
      { d: petals(146, 146, 26, 46, 10) },
      { d: c(146, 146, 20) },
      { d: petals(240, 112, 24, 42, 10) },
      { d: c(240, 112, 18) },
      { d: petals(286, 204, 22, 38, 9) },
      { d: c(286, 204, 16), part: 'flowers' },
      { d: 'M160,186 L184,250' },
      { d: 'M232,152 L210,250' },
      { d: 'M262,222 L232,250', part: 'stems' }
    ] },
    { id: 'wave', theme: 'art', word: 'wave', ko: '파도', phrase: 'a big wave', sentence: 'The wave is very big.',
      art: { ko: '가나가와 해변의 큰 파도', en: 'The Great Wave', by: '가쓰시카 호쿠사이', year: 1831 }, strokes: [
      { d: 'M28,334 C36,220 100,118 212,108 C286,102 324,150 302,190 C286,216 250,206 256,180 C262,160 286,166 280,182', part: 'wave' },
      { d: 'M212,108 L224,92 L238,110 L252,96 L262,118' },
      { d: 'M70,334 C82,250 132,170 214,150 C246,144 268,156 274,170' },
      { d: 'M250,334 L292,282 L334,334' },
      { d: 'M280,296 L292,282 L304,296', part: 'mountain' },
      { d: 'M58,304 Q140,326 226,292', part: 'boat' },
      { d: 'M190,334 Q224,312 258,334 Q300,316 344,334 Q362,326 376,334' },
      { d: c(330, 74, 18), part: 'sun' }
    ] },
    { id: 'monalisa', theme: 'art', word: 'smile', ko: '미소', phrase: 'a gentle smile', sentence: 'She has a nice smile.',
      art: { ko: '모나리자', en: 'Mona Lisa', by: '레오나르도 다빈치', year: 1503 }, strokes: [
      { d: e(200, 142, 48, 62), part: 'face' },
      { d: 'M152,142 C140,58 260,58 248,142 L272,262' },
      { d: 'M152,142 L128,262', part: 'hair' },
      { d: 'M176,138 Q186,130 194,138' },
      { d: 'M206,138 Q214,130 224,138', part: 'eyes' },
      { d: 'M186,172 Q200,180 214,172', part: 'smile' },
      { d: 'M182,202 L180,228' },
      { d: 'M218,202 L220,228', part: 'neck' },
      { d: 'M180,228 C120,238 90,284 80,362' },
      { d: 'M220,228 C280,238 310,284 320,362' },
      { d: 'M150,252 Q200,282 250,252' },
      { d: 'M138,342 Q200,318 262,344', part: 'hands' }
    ] },
    { id: 'sunrise', theme: 'art', word: 'sunrise', ko: '해돋이', phrase: 'a red sunrise', sentence: 'The sun comes up.',
      art: { ko: '인상, 해돋이', en: 'Impression, Sunrise', by: '클로드 모네', year: 1872 }, strokes: [
      { d: c(250, 132, 24), part: 'sun' },
      { d: 'M28,198 Q120,184 200,198 Q290,214 372,194', part: 'sea' },
      { d: 'M232,228 L268,228' },
      { d: 'M238,250 L262,250' },
      { d: 'M244,272 L256,272' },
      { d: 'M98,296 Q150,312 204,292', part: 'boat' },
      { d: 'M148,294 L148,262' },
      { d: 'M148,264 L176,300' },
      { d: 'M66,196 L66,104' },
      { d: 'M92,194 L92,124' },
      { d: 'M330,196 L330,130', part: 'ships' }
    ] },
    { id: 'scream', theme: 'art', word: 'scared', ko: '무서워요', phrase: 'a scared face', sentence: 'He looks scared.',
      art: { ko: '절규', en: 'The Scream', by: '에드바르 뭉크', year: 1893 }, strokes: [
      { d: 'M200,88 C242,88 252,140 242,190 C232,232 168,232 158,190 C148,140 158,88 200,88 Z', part: 'face' },
      { d: e(182, 148, 8, 12) },
      { d: e(218, 148, 8, 12), part: 'eyes' },
      { d: e(200, 196, 8, 14), part: 'mouth' },
      { d: 'M160,158 C138,190 138,240 150,282' },
      { d: 'M240,158 C262,190 262,240 250,282', part: 'hands' },
      { d: 'M174,228 C150,300 140,340 130,370' },
      { d: 'M226,228 C250,300 260,340 270,370', part: 'body' },
      { d: 'M20,78 Q100,38 168,70' },
      { d: 'M232,70 Q300,38 380,78', part: 'sky' },
      { d: 'M300,370 L380,250', part: 'bridge' }
    ] }
  ];
  DRAWINGS.forEach((d) => { if (!d.diff) d.diff = THEME_DIFF[d.theme] || 1; });
  const DIFFS = ['', '쉬움', '보통', '어려움'];

  const LEVELS = [
    { n: 1, ko: '덧그리기', tip: '진한 선 위를 따라 그려요. 초록 점이 시작이에요.', tol: 14 },
    { n: 2, ko: '점선 따라가기', tip: '흐린 점선을 따라 그려요.', tol: 17 },
    { n: 3, ko: '점 잇기', tip: '점과 점을 이어서 그려요.', tol: 21 },
    { n: 4, ko: '반쪽 그림', tip: '왼쪽 반만 보여요. 나머지는 옆의 작은 그림을 보고 그려요.', tol: 24 }
  ];

  const ADJECTIVES = ['Happy', 'Little', 'Big', 'Cute', 'Funny', 'Super', 'Pretty', 'Rainbow'];
  const FRAMES = [
    { id: 'wood', ko: '나무 액자' },
    { id: 'gold', ko: '금색 액자' },
    { id: 'sky', ko: '하늘 액자' }
  ];

  window.SSK_DATA = { THEMES, DRAWINGS, LEVELS, ADJECTIVES, FRAMES, DIFFS };
})();
