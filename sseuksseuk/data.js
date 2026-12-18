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
  // 물결: 높이 y에서 x0부터 x1까지, 한 물결 폭 step, 높이 amp
  const wave = (y, x0, x1, step, amp) => {
    let d = `M${x0},${y}`;
    for (let x = x0; x < x1; x += step) d += ` Q${x + step / 2},${y - amp} ${x + step},${y}`;
    return d;
  };
  const r = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;

  const THEMES = [
    { id: 'animals', ko: '동물 친구들', en: 'Animals', badge: '동물 친구 배지' },
    { id: 'food', ko: '과일과 음식', en: 'Fruit & Food', badge: '냠냠 배지' },
    { id: 'ride', ko: '탈것', en: 'Vehicles', badge: '씽씽 배지' },
    { id: 'nature', ko: '풍경', en: 'Nature', badge: '풍경 화가 배지' },
    { id: 'art', ko: '명화 따라 그리기', en: 'Masterpieces', badge: '꼬마 거장 배지' },
    { id: 'story', ko: '옛 동화 친구들', en: 'Storybook Friends', badge: '동화 친구 배지' },
    { id: 'big', ko: '큰 도화지 풍경', en: 'Big Views', badge: '큰 그림 화가 배지' }
  ];
  // 그림 난이도: 1 쉬움, 2 보통, 3 어려움 (주제마다 기본값)
  const THEME_DIFF = { animals: 1, food: 1, ride: 2, nature: 2, art: 3, story: 2, big: 3 };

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
    ] },

    // 옛 동화책 그림 속 친구들 (저작권이 끝난 원작 그림을 단순하게 바꾼 밑그림, 요즘 만화판 모습 아님)
    { id: 'peter', theme: 'story', word: 'rabbit', ko: '토끼', phrase: 'a rabbit in a jacket', sentence: 'Peter is a little rabbit.',
      art: { kind: '동화', who: '피터 래빗', ko: '피터 래빗 이야기', en: 'The Tale of Peter Rabbit', by: '베아트릭스 포터', year: 1902 }, strokes: [
      { d: e(200, 132, 52, 46), part: 'head' },
      { d: 'M172,96 C150,44 158,12 178,20 C194,30 194,70 190,90' },
      { d: 'M212,90 C214,60 226,22 246,28 C262,36 248,74 230,98', part: 'ears' },
      { d: c(182, 126, 6) },
      { d: c(218, 126, 6), part: 'eyes' },
      { d: 'M194,146 L206,146 L200,154 Z', part: 'nose' },
      { d: 'M150,180 C140,220 140,280 160,300 L240,300 C260,280 260,220 250,180 Z', part: 'jacket' },
      { d: 'M170,180 L200,206 L230,180' },
      { d: c(200, 232, 5) },
      { d: c(200, 262, 5), part: 'buttons' },
      { d: 'M152,196 C126,214 118,240 124,258' },
      { d: 'M248,196 C274,214 282,240 276,258', part: 'arms' },
      { d: 'M172,300 L166,350 C150,356 150,366 174,364' },
      { d: 'M228,300 L234,350 C250,356 250,366 226,364', part: 'feet' }
    ] },
    { id: 'alice', theme: 'story', word: 'girl', ko: '소녀', phrase: 'a girl in a dress', sentence: 'Alice is a curious girl.',
      art: { kind: '동화', who: '앨리스', ko: '이상한 나라의 앨리스', en: "Alice's Adventures in Wonderland", by: '존 테니얼 그림', year: 1865 }, strokes: [
      { d: c(200, 110, 40), part: 'face' },
      { d: 'M162,112 C148,48 252,48 238,112 C248,152 258,190 248,214' },
      { d: 'M162,112 C152,152 142,190 152,214', part: 'hair' },
      { d: 'M164,86 Q200,62 236,86', part: 'headband' },
      { d: c(186, 112, 5) },
      { d: c(214, 112, 5), part: 'eyes' },
      { d: 'M188,130 Q200,140 212,130', part: 'mouth' },
      { d: 'M172,160 L228,160 L282,300 L118,300 Z', part: 'dress' },
      { d: 'M182,182 L218,182 L238,290 L162,290 Z', part: 'apron' },
      { d: e(164, 172, 18, 14) },
      { d: e(236, 172, 18, 14), part: 'sleeves' },
      { d: 'M152,184 L136,240' },
      { d: 'M248,184 L264,240', part: 'arms' },
      { d: 'M178,300 L178,350 L160,354' },
      { d: 'M222,300 L222,350 L240,354', part: 'legs' }
    ] },
    { id: 'cheshire', theme: 'story', word: 'grin', ko: '활짝 웃음', phrase: 'a big grin', sentence: 'The cat has a big grin.',
      art: { kind: '동화', who: '체셔 고양이', ko: '이상한 나라의 앨리스', en: "Alice's Adventures in Wonderland", by: '존 테니얼 그림', year: 1865 }, strokes: [
      { d: 'M24,304 C120,284 260,292 380,268', part: 'branch' },
      { d: 'M250,290 L290,240' },
      { d: e(200, 246, 82, 48), part: 'body' },
      { d: c(200, 150, 62), part: 'head' },
      { d: 'M150,114 L150,64 L188,92' },
      { d: 'M212,92 L250,64 L250,114', part: 'ears' },
      { d: e(176, 136, 11, 16) },
      { d: e(224, 136, 11, 16), part: 'eyes' },
      { d: 'M142,164 Q200,236 258,164', part: 'grin' },
      { d: 'M150,172 Q200,196 250,172', part: 'teeth' },
      { d: 'M280,256 C324,270 334,320 302,352', part: 'tail' }
    ] },
    { id: 'whiterabbit', theme: 'story', word: 'watch', ko: '시계', phrase: 'a pocket watch', sentence: 'Oh no, the rabbit is late!',
      art: { kind: '동화', who: '흰 토끼', ko: '이상한 나라의 앨리스', en: "Alice's Adventures in Wonderland", by: '존 테니얼 그림', year: 1865 }, strokes: [
      { d: e(160, 122, 44, 40), part: 'head' },
      { d: 'M140,88 C128,32 140,10 154,20 C166,32 164,64 158,84' },
      { d: 'M176,84 C184,50 198,18 212,26 C224,38 204,70 190,90', part: 'ears' },
      { d: c(146, 116, 6) },
      { d: c(176, 116, 6), part: 'eyes' },
      { d: c(161, 136, 5), part: 'nose' },
      { d: 'M122,166 C110,230 110,290 130,320 L210,320 C226,290 226,230 206,166 Z', part: 'coat' },
      { d: 'M140,170 L166,240 L190,170', part: 'vest' },
      { d: 'M206,192 C234,202 250,196 262,186', part: 'arm' },
      { d: c(292, 168, 36), part: 'watch' },
      { d: 'M292,168 L292,144' },
      { d: 'M292,168 L310,178' },
      { d: 'M142,320 L132,360 L106,362' },
      { d: 'M194,320 L202,360 L228,362', part: 'feet' }
    ] },
    { id: 'humpty', theme: 'story', word: 'wall', ko: '담', phrase: 'an egg on a wall', sentence: 'Humpty Dumpty sat on a wall.',
      art: { kind: '동화', who: '험프티 덤프티', ko: '거울 나라의 앨리스', en: 'Through the Looking-Glass', by: '존 테니얼 그림', year: 1871 }, strokes: [
      { d: r(40, 250, 320, 130), part: 'wall' },
      { d: 'M40,300 L360,300' },
      { d: 'M40,340 L360,340' },
      { d: 'M120,250 L120,300' },
      { d: 'M280,250 L280,300' },
      { d: 'M200,300 L200,340', part: 'bricks' },
      { d: e(200, 150, 78, 100), part: 'egg' },
      { d: c(176, 128, 8) },
      { d: c(224, 128, 8), part: 'eyes' },
      { d: 'M164,166 Q200,194 236,166', part: 'smile' },
      { d: 'M172,200 L200,214 L172,228 Z' },
      { d: 'M228,200 L200,214 L228,228 Z', part: 'bow tie' },
      { d: 'M126,168 C98,188 94,212 106,228' },
      { d: 'M274,168 C302,188 306,212 294,228', part: 'arms' },
      { d: 'M178,250 L172,300 L152,306' },
      { d: 'M222,250 L228,300 L248,306', part: 'legs' }
    ] },
    { id: 'pinocchio', theme: 'story', word: 'nose', ko: '코', phrase: 'a long nose', sentence: 'His nose grows long.',
      art: { kind: '동화', who: '피노키오', ko: '피노키오의 모험', en: 'The Adventures of Pinocchio', by: '카를로 콜로디', year: 1883 }, strokes: [
      { d: c(200, 150, 44), part: 'face' },
      { d: 'M162,126 L200,30 L238,126', part: 'hat' },
      { d: 'M156,126 Q200,140 244,126' },
      { d: 'M238,146 L332,138 L238,160', part: 'nose' },
      { d: c(182, 140, 6) },
      { d: c(214, 140, 6), part: 'eyes' },
      { d: 'M184,172 Q200,182 216,172', part: 'mouth' },
      { d: 'M168,196 L232,196 L240,280 L160,280 Z', part: 'shirt' },
      { d: 'M168,206 L128,262' },
      { d: 'M232,206 L272,262', part: 'arms' },
      { d: 'M180,280 L176,360 L156,362' },
      { d: 'M220,280 L224,360 L244,362', part: 'legs' }
    ] },

    // 큰 도화지 풍경 (가로 640 × 세로 400)
    { id: 'river', theme: 'big', w: 640, h: 400, word: 'river', ko: '강', phrase: 'a river in the mountains', sentence: 'A river runs between the mountains.', strokes: [
      { d: 'M0,250 L110,110 L190,200 L290,70 L400,210 L470,130 L640,250', part: 'mountains' },
      { d: 'M264,104 L278,112 L290,100 L302,112 L316,104', part: 'snow' },
      { d: c(552, 70, 34), part: 'sun' },
      { d: 'M300,250 C258,300 380,322 330,400' },
      { d: 'M342,250 C322,300 446,322 420,400', part: 'river' },
      { d: 'M90,330 L120,268 L150,330 Z' },
      { d: 'M120,330 L120,352' },
      { d: 'M500,322 L530,262 L560,322 Z' },
      { d: 'M530,322 L530,344', part: 'trees' },
      { d: 'M150,70 Q162,58 174,70 Q186,58 198,70', part: 'birds' }
    ] },
    { id: 'beach', theme: 'big', w: 640, h: 400, word: 'beach', ko: '바닷가', phrase: 'a sunny beach', sentence: 'We play on the beach.', strokes: [
      { d: c(530, 86, 40), part: 'sun' },
      { d: 'M0,190 L640,190', part: 'sea' },
      { d: 'M296,180 L352,180 L342,192 L306,192 Z' },
      { d: 'M324,180 L324,136 L350,176 Z', part: 'boat' },
      { d: wave(228, 0, 640, 80, 20), part: 'waves' },
      { d: 'M0,270 C160,250 400,294 640,262', part: 'sand' },
      { d: 'M120,318 Q180,256 240,318 Z' },
      { d: 'M180,318 L180,390', part: 'umbrella' },
      { d: 'M400,370 L400,326 L420,326 L420,338 L440,338 L440,326 L460,326 L460,370 Z', part: 'sandcastle' },
      { d: 'M200,104 Q212,92 224,104 Q236,92 248,104', part: 'seagull' }
    ] },
    { id: 'island', theme: 'big', w: 640, h: 400, word: 'island', ko: '섬', phrase: 'a little island', sentence: 'There is a little island in the sea.', strokes: [
      { d: c(110, 90, 40), part: 'sun' },
      { d: 'M470,92 C468,70 500,64 512,80 C522,62 558,66 556,90 C574,92 572,112 552,112 L480,112 C460,112 456,94 470,92 Z', part: 'cloud' },
      { d: 'M0,250 L640,250', part: 'sea' },
      { d: 'M196,250 Q320,166 444,250', part: 'island' },
      { d: 'M330,214 C324,170 336,130 350,100', part: 'palm tree' },
      { d: 'M350,100 C320,80 290,90 270,112' },
      { d: 'M350,100 C380,76 412,84 432,108' },
      { d: 'M350,100 C340,70 352,50 374,46', part: 'leaves' },
      { d: c(344, 114, 7), part: 'coconut' },
      { d: 'M500,236 L580,236 L568,250 L512,250 Z' },
      { d: 'M540,236 L540,184 L574,230 Z', part: 'boat' },
      { d: wave(300, 40, 600, 80, 16) },
      { d: wave(352, 0, 640, 80, 16), part: 'waves' }
    ] },
    { id: 'farm', theme: 'big', w: 640, h: 400, word: 'farm', ko: '농장', phrase: 'a big farm', sentence: 'I see a red barn on the farm.', strokes: [
      { d: c(100, 80, 36), part: 'sun' },
      { d: 'M0,250 Q150,180 372,238', part: 'hills' },
      { d: 'M380,330 L380,240 L440,196 L500,240 L500,330 Z', part: 'barn' },
      { d: 'M420,330 L420,280 L460,280 L460,330' },
      { d: 'M420,280 L460,330', part: 'door' },
      { d: 'M40,300 L340,300' },
      { d: 'M40,330 L340,330' },
      { d: 'M60,288 L60,346' },
      { d: 'M140,288 L140,346' },
      { d: 'M220,288 L220,346' },
      { d: 'M300,288 L300,346', part: 'fence' },
      { d: 'M570,334 L570,272' },
      { d: c(570, 238, 40), part: 'tree' },
      { d: 'M0,362 L640,362', part: 'ground' }
    ] },
    { id: 'camping', theme: 'big', w: 640, h: 400, word: 'tent', ko: '텐트', phrase: 'a tent under the stars', sentence: 'We sleep in a tent.', strokes: [
      { d: 'M0,230 L130,120 L230,200 L340,90 L460,210 L560,140 L640,200', part: 'mountains' },
      { d: 'M540,40 A36,36 0 1,0 572,104 A28,28 0 1,1 540,40 Z', part: 'moon' },
      { d: c(80, 60, 7) },
      { d: c(250, 50, 7) },
      { d: c(420, 70, 7), part: 'stars' },
      { d: 'M170,346 L266,214 L362,346 Z', part: 'tent' },
      { d: 'M238,346 L266,276 L294,346', part: 'door' },
      { d: 'M430,350 L506,328' },
      { d: 'M430,328 L506,350', part: 'logs' },
      { d: 'M448,328 C440,298 460,288 468,262 C476,288 496,298 488,328 Z', part: 'campfire' },
      { d: 'M0,354 L640,354', part: 'ground' }
    ] },
    { id: 'city', theme: 'big', w: 640, h: 400, word: 'city', ko: '도시', phrase: 'a big city', sentence: 'The city has tall buildings.', strokes: [
      { d: c(590, 64, 28), part: 'moon' },
      { d: 'M40,334 L40,200 L120,200 L120,334' },
      { d: 'M140,334 L140,120 L220,120 L220,334' },
      { d: 'M240,334 L240,230 L330,230 L330,334' },
      { d: 'M350,334 L350,150 L430,150 L430,334' },
      { d: 'M450,334 L450,90 L520,90 L520,334' },
      { d: 'M540,334 L540,210 L610,210 L610,334', part: 'buildings' },
      { d: 'M485,90 L485,46', part: 'antenna' },
      { d: r(160, 148, 40, 28) },
      { d: r(160, 210, 40, 28) },
      { d: r(370, 180, 40, 28) },
      { d: r(465, 120, 40, 28), part: 'windows' },
      { d: 'M0,334 L640,334' },
      { d: 'M0,390 L640,390', part: 'road' },
      { d: 'M60,362 L110,362' },
      { d: 'M200,362 L250,362' },
      { d: 'M340,362 L390,362' },
      { d: 'M480,362 L530,362', part: 'lines' }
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
