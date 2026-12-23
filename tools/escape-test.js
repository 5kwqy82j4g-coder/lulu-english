/* 냥냥 콤비 퍼즐 규칙 시험: node tools/escape-test.js (escape/puz.js 를 800판 만들고 끝까지 풀어 봄) */
const EP=require(require('path').join(__dirname,'..','escape','puz.js'));
let bad=0;
for(let s=1;s<400;s++){for(const lvl of ['easy','hard']){const G=EP.newGame(lvl,s);
 G.rooms.forEach((room,ri)=>{const hots=room.puz.filter(p=>p.hot>=0).map(p=>p.hot);if(new Set(hots).size!==hots.length){bad++;console.log('dup hot',s)}
  room.puz.forEach(p=>{if(!p.d||(p.by!=='both'&&p.d.ans==null)){bad++;console.log('noans',s,p.type)}if(p.hints.length!==3)bad++;
   if(p.type==='plates'&&p.d.plates.length!==4){bad++;console.log('plates',s)}
   if(p.type==='stars'&&p.d.slots.length!==4){bad++;console.log('stars',s)}
   if(p.type==='key'&&p.d.keys.length!==4){bad++;console.log('keys',s,p.d.keys.length)}
   if(p.type==='animals'&&p.d.books.length!==8){bad++;console.log('books',s)}
  })});
 // play through
 EP.apply(G,'momo',{a:'ready'});EP.apply(G,'coco',{a:'ready'});if(G.phase!=='room')bad++;
 for(let ri=0;ri<4;ri++){const room=G.rooms[G.room];
  for(const p of room.puz.filter(p=>p.hot>=0)){EP.apply(G,'momo',{a:'search',hot:p.hot});
   if(p.type!=='key')EP.apply(G,'momo',{a:'answer',pid:p.id,val:'wrong'});
   const ok=EP.apply(G,p.by,{a:'answer',pid:p.id,val:p.d.ans});if(!p.solved){bad++;console.log('not solved',s,p.type,p.d.ans)}}
  const t=room.puz.find(p=>p.by==='both');if(t){EP.apply(G,'momo',{a:'press',pid:t.id},1000);EP.apply(G,'coco',{a:'press',pid:t.id},5000);if(t.solved){bad++;console.log('late press solved')}EP.apply(G,'momo',{a:'press',pid:t.id},6000);if(!t.solved){bad++;console.log('press fail')}}
  if(!room.star){bad++;console.log('no star',s,ri)}EP.apply(G,'coco',{a:'next'});}
 if(G.phase!=='end'){bad++;console.log('not end',s,G.phase)}
}}
// check shuffled-order tolerant answers
const G=EP.newGame('hard',7);const r=G.rooms[3].puz[0];console.log(r.type,r.d.ans,EP.check(r,r.d.ans.split(',').reverse().join(',')));
console.log('bad',bad);
const g2=EP.newGame('easy',5);g2.rooms.forEach(rm=>console.log(rm.k,rm.puz.map(p=>p.type+'@'+p.hot+' ans='+p.d.ans).join(' | ')));
console.log(JSON.stringify(g2).length,'bytes');
