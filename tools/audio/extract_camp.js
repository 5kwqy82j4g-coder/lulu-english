const fs=require('fs'),path=require('path');
/* 루루 캠프 음성 목록: node tools/audio/extract_camp.js lines.json [게임이 실제로 말한 문장 목록.txt]
   캠프 전용 단어(EXTRA), 카드·탑·신호 등 영어(en:), 길 안내·보물 쪽지·섬 인사·사진 말, 그리고 시험에서 모은 문장.
   이미 audio/index.json 에 있는 것은 빼요(루루 목소리 'lulu|문장'). gen.py 는 있는 목록에 더해요. */
const root=path.resolve(__dirname,'..','..');const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const words=rd('camp/words.js'),game=rd('camp/game.js'),play=rd('camp/play.js');
const out=new Set();const add=t=>{t=String(t||'').trim();if(t.length>=2&&!t.startsWith('#')&&/^[\x20-\x7E’]+$/.test(t)&&/[A-Za-z]{2}/.test(t)&&t.length<=80)out.add(t)};
Object.keys(new Function('return ({'+words.match(/const EXTRA=\{([\s\S]*?)\};/)[1]+'})')()).forEach(add);
for(const m of (game+play).matchAll(/en:'([^']+)'/g))add(m[1]);
for(const m of play.matchAll(/\['[a-z]+','([A-Z][^']*)'/g))add(m[1]);
for(const m of words.matchAll(/\["([^"]+)",'/g))add(m[1]);
for(const m of (game+play+words).matchAll(/(?:sayAll|CAMPW\.speak|speak)\(\s*(?:'([^'$]+)'|"([^"$]+)")\s*\)/g))add(m[1]||m[2]);
for(const m of (game+play).matchAll(/sayTo\(\w+,\s*(?:'([^'$]+)'|"([^"$]+)")\s*\)/g))add(m[1]||m[2]);
['Near the big tree!','Go left!','Go right!','Go up!','Go down!'].forEach(add);
for(const w of ['pond','beach','snow','tree','rock','boat','statue','bridge','tent']){add(`Go to the ${w}.`);add(`Dig by the ${w}!`)}
['turtle','parrot','penguin'].forEach(f=>add(`Hello, ${f}!`));
['Best friends!','Happy camping!','We did it!','I love camping!','Good night, camp!','Say cheese!','Cheese!'].forEach(add);
if(process.argv[3]&&fs.existsSync(process.argv[3]))fs.readFileSync(process.argv[3],'utf8').split('\n').forEach(add);
/* 빼요: 글자 소리(파닉스 'buh' 등은 기기 목소리 그대로), 날마다 바뀌는 아침 도전 문장 */
const phon=(()=>{const m=words.match(/const PHON=(\{[\s\S]*?\});/);try{return m?Object.values(new Function('return '+m[1])()):[]}catch(e){return []}})();
for(const t of [...out])if(phon.includes(t)||/^Good morning! Today:/.test(t))out.delete(t);
const idx=JSON.parse(rd('audio/index.json'));const lines=[...out].filter(t=>!idx['lulu|'+t]).sort().map(t=>['lulu',t]);
fs.writeFileSync(process.argv[2]||'lines.json',JSON.stringify(lines,null,0));console.log('camp lines',out.size,'need',lines.length);
