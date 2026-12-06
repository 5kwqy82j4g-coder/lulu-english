const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/g).map(x=>x.slice(8,-9)).join('\n');
const grab=(start,end)=>{const i=js.indexOf(start);const j=js.indexOf(end,i);if(i<0||j<0)throw new Error('missing '+start);return js.slice(i,j)};
const src=grab('const WD={','const RATE=')+'\n'+grab('const RATE=','const _lc=')+'\n'+grab('const ROOM=[','const DEFPOS')+'\n'+grab('const ITSAY=','\n')+'\nconst DEFPOS={};'+grab('const WALLS=','const ROOMKEYS');
const out=new Function(src.replace(/let viewDay[\s\S]*$/,'')+`;
const L=[];const add=(who,text)=>{if(!text)return;who=(who==='all'||who==='nar')?'lulu':who;L.push([who,text])};
for(const w of Object.keys(WD)){add('lulu',w);add('pip',w+'!');add('pip','Yes! '+w+'!');add('bobo',w+'?');add('bobo','Oh! '+w+'!');if(WD[w][0])add('pip',WD[w][0])}
for(let i=0;i<LS.length;i++){const l=mkLesson(i);for(const s of l.story)add(s.who,s.text);for(const sp of l.speak)add(sp[0],sp[1])}
["One more time! Faster!","Yay! Great singing!","Excellent!","Good job!","Great warm-up!","Let's start!","Welcome to my room!","Let's get some stars!","Great job! You did it!","Let's draw!","Yes!","No!"].forEach(t=>add('lulu',t));
Object.keys(WALLS).concat(Object.keys(FLOORS)).forEach(c=>add('lulu',c+'!'));
Object.values(ITSAY).forEach(t=>add('lulu',t));
["Yay! I'm right! Thank you!","Thank you, teacher!","You are a great Lulu!","Try again!"].forEach(t=>add('bobo',t));
ROOM.map(r=>r[0]).concat(['mic','stage','note']).forEach(k=>add('pip',k+'!'));add('bobo','Hmm...');
for(const A of ACTS){add('lulu',"I'm "+A[2]+'!');add('bobo','Lulu is '+A[2]+'.');add('pip','Lulu, '+A[0]+'!')}
const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o.l))o.l.forEach(t=>add('lulu',t));if(o.n)add('bobo',o.n);for(const v of Object.values(o))if(v&&typeof v==='object'&&!Array.isArray(v))walk(v)};Object.values(ITACT).forEach(walk);
Object.values(BODY).forEach(b=>{add('lulu',b[0]);add('lulu',b[1])});RFIX.forEach(r=>add(r[0],r[1]));
for(const A of ACTS){add('me',"I'm "+A[2]+'!');add('bobo','She is '+A[2]+'.')}
const walkMe=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o.l))o.l.forEach(t=>add('me',t));if(o.n)add('bobo',o.n.replace(/^Lulu /,'She '));for(const v of Object.values(o))if(v&&typeof v==='object'&&!Array.isArray(v))walkMe(v)};Object.values(ITACT).forEach(walkMe);
Object.values(BODYME).forEach(b=>{add('me',b[0]);add('me',b[1])});TOG.forEach(t=>t[3].forEach(l=>add(l[0],l[1])));
['pink','purple','blue','red','white','yellow'].forEach(c=>add('me',c+'!'));add('me','I like my hair!');
return L;`)();
const seen=new Set();const uniq=out.filter(([w,t])=>{const k=w+'|'+t;if(seen.has(k))return false;seen.add(k);return true});
fs.writeFileSync(process.argv[3],JSON.stringify(uniq));console.log('lines',uniq.length,'by',['lulu','bobo','pip'].map(w=>w+':'+uniq.filter(x=>x[0]===w).length).join(' '));
