/* Lulu와 영어 놀이 — 캐릭터 그림: 루루·보보·핍·나 (공용 파일: index.html·photo.html·game.html 이 함께 씀. 모듈 아님, 전역) */
function face(m,muzzle){if(m==='sleep')return (muzzle||'')+'<path d="M-20 -82q7 6 14 0M6 -82q7 6 14 0" stroke="#1f2a5a" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="-24" cy="-68" rx="7" ry="4.5" fill="#ffb3cb"/><ellipse cx="24" cy="-68" rx="7" ry="4.5" fill="#ffb3cb"/><ellipse cx="0" cy="-60" rx="4" ry="3" fill="#d94d7d"/>';const eyes=m==='sad'?'<circle cx="-13" cy="-80" r="4" fill="#1f2a5a"/><circle cx="13" cy="-80" r="4" fill="#1f2a5a"/><path d="M-20 -88l12 -5M20 -88l-12 -5" stroke="#1f2a5a" stroke-width="3" stroke-linecap="round"/>':'<circle cx="-13" cy="-82" r="5" fill="#1f2a5a"/><circle cx="13" cy="-82" r="5" fill="#1f2a5a"/><circle cx="-11" cy="-84" r="1.8" fill="#fff"/><circle cx="15" cy="-84" r="1.8" fill="#fff"/>';
 const mouth=m==='sad'?'<path d="M-8 -58 q8 -7 16 0" stroke="#1f2a5a" stroke-width="3" fill="none" stroke-linecap="round"/>':'<path d="M-10 -63 q10 11 20 0z" fill="#d94d7d"/>';
 return (muzzle||'')+eyes+'<ellipse cx="-24" cy="-68" rx="7" ry="4.5" fill="#ffb3cb"/><ellipse cx="24" cy="-68" rx="7" ry="4.5" fill="#ffb3cb"/>'+mouth}
const MEGL={pink:'#ff9ec0',purple:'#b48cff',blue:'#6fb6ff',red:'#ff6b6b'};const MEOUT={white:['#fffdf9','#e6d9d2'],pink:['#ffd6e4','#f0b5c9'],yellow:['#fff1b8','#e8d48a'],blue:['#d6ebff','#a9c8ea']};const MEHAIR={long:'긴 머리',pigtails:'양갈래',ponytail:'꽁지머리'};
function meLook(){const m=state.me||{};return {gl:MEGL[m.glasses]||MEGL.pink,c1:(MEOUT[m.outfit]||MEOUT.white)[0],c2:(MEOUT[m.outfit]||MEOUT.white)[1],hair:has(MEHAIR,m.hair)?m.hair:'long'}}
function girl(m,noGl){const O=meLook();
 const skin='#ffe3d3',sk2='#f5c9b3',hair='#2a2330',hl='#4a4150',cardi=O.c1,cl=O.c2,pink='#ffc2d6',pk2='#ff8fb3',gl=O.gl;
 return `
 ${O.hair==='long'?`<path d="M-37 -86 Q-44 -44 -36 -14 Q-30 -6 -20 -10 L20 -10 Q30 -6 36 -14 Q44 -44 37 -86 Q30 -116 0 -116 Q-30 -116 -37 -86Z" fill="\${hair}"/>
 <path d="M-36 -40 Q-38 -24 -33 -14 M36 -40 Q38 -24 33 -14" stroke="\${hl}" stroke-width="2" fill="none" opacity=".7"/>`:O.hair==='pigtails'?`<path d="M-30 -66 q-14 10 -12 34 q2 10 10 12 q-6 -18 4 -36z" fill="${hair}"/><path d="M30 -66 q14 10 12 34 q-2 10 -10 12 q6 -18 -4 -36z" fill="${hair}"/><circle cx="-31" cy="-64" r="4" fill="${pk2}"/><circle cx="31" cy="-64" r="4" fill="${pk2}"/><ellipse cx="0" cy="-82" rx="38" ry="38" fill="${hair}"/>`:`<path d="M10 -112 q30 -8 34 22 q3 22 -10 34 q8 -22 -6 -36 q-8 -10 -18 -20z" fill="${hair}"/><ellipse cx="0" cy="-82" rx="38" ry="38" fill="${hair}"/>`}
 <rect x="-11" y="-18" width="9" height="15" rx="3" fill="${pink}"/><rect x="2" y="-18" width="9" height="15" rx="3" fill="${pink}"/>
 <ellipse cx="-7" cy="-3" rx="8" ry="4.5" fill="#e8607e"/><ellipse cx="7" cy="-3" rx="8" ry="4.5" fill="#e8607e"/>
 <path d="M-24 -20 L24 -20 L29 -10 L-29 -10 Z" fill="${pink}"/>
 ${[-20,-8,4,16].map(x=>`<circle cx="${x}" cy="-15" r="2" fill="#fff" opacity=".8"/>`).join('')}
 <path d="M-20 -46 Q-25 -30 -25 -18 L25 -18 Q25 -30 20 -46 Q0 -50 -20 -46Z" fill="${cardi}" stroke="${cl}" stroke-width="2"/>
 <path d="M-8 -47 L8 -47 L0 -30 Z" fill="${pink}"/><circle cx="-2" cy="-42" r="1.5" fill="${pk2}"/><circle cx="3" cy="-38" r="1.5" fill="${pk2}"/>
 <path d="M0 -30 V-19" stroke="${cl}" stroke-width="1.5"/><circle cx="0" cy="-26" r="1.8" fill="#fff" stroke="${cl}"/>
 <path d="M-19 -43 L-29 -24" stroke="${cl}" stroke-width="13" stroke-linecap="round"/><path d="M-19 -43 L-29 -24" stroke="${cardi}" stroke-width="10" stroke-linecap="round"/>
 <path d="M19 -43 L29 -24" stroke="${cl}" stroke-width="13" stroke-linecap="round"/><path d="M19 -43 L29 -24" stroke="${cardi}" stroke-width="10" stroke-linecap="round"/>
 <circle cx="-30" cy="-20" r="4.5" fill="${skin}"/><circle cx="30" cy="-20" r="4.5" fill="${skin}"/>
 <rect x="-5" y="-52" width="10" height="7" fill="${sk2}"/>
 <circle cx="-33" cy="-76" r="6" fill="${skin}"/><circle cx="33" cy="-76" r="6" fill="${skin}"/>
 <ellipse cx="0" cy="-78" rx="32" ry="30" fill="${skin}"/>
 <path d="M-34 -82 C-36 -112 36 -112 34 -82 C30 -100 18 -108 0 -108 C-18 -108 -30 -100 -34 -82Z" fill="${hair}"/>
 <path d="M0 -109 C-10 -104 -26 -98 -34 -82 C-26 -88 -14 -92 -4 -95 C-1 -99 0 -104 0 -109Z" fill="${hair}"/>
 <path d="M0 -109 C10 -104 26 -98 34 -82 C26 -88 14 -92 4 -95 C1 -99 0 -104 0 -109Z" fill="${hair}"/>
 <path d="M-33 -86 Q-37 -70 -31 -56" stroke="${hair}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M33 -86 Q37 -70 31 -56" stroke="${hair}" stroke-width="6" fill="none" stroke-linecap="round"/>
 <path d="M-22 -104 Q-12 -109 -2 -108" stroke="${hl}" stroke-width="3" fill="none" stroke-linecap="round"/>
 ${m==='sleep'?`<path d="M-19 -74 q6 5 12 0M7 -74 q6 5 12 0" stroke="#3a2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`:
 `<ellipse cx="-13" cy="-74" rx="5" ry="6.2" fill="#3a2828"/><ellipse cx="13" cy="-74" rx="5" ry="6.2" fill="#3a2828"/>
  <circle cx="-11.3" cy="-76.5" r="2" fill="#fff"/><circle cx="14.7" cy="-76.5" r="2" fill="#fff"/><circle cx="-14.5" cy="-71.5" r="1" fill="#fff"/><circle cx="11.5" cy="-71.5" r="1" fill="#fff"/>
  <path d="M-19 -82 q6 -3 12 0M7 -82 q6 -3 12 0" stroke="#3a2828" stroke-width="1.6" fill="none" stroke-linecap="round"/>`}
 ${noGl?'':`<circle cx="-13" cy="-74" r="10.5" fill="#fff" fill-opacity=".12" stroke="${gl}" stroke-width="2.6"/><circle cx="13" cy="-74" r="10.5" fill="#fff" fill-opacity=".12" stroke="${gl}" stroke-width="2.6"/>
 <path d="M-3 -75 q3 -3 6 0" stroke="${gl}" stroke-width="2.4" fill="none"/>`}
 <ellipse cx="-21" cy="-61" rx="5.5" ry="3.5" fill="#ffaac4" opacity=".75"/><ellipse cx="21" cy="-61" rx="5.5" ry="3.5" fill="#ffaac4" opacity=".75"/>
 <path d="M-1 -66 q1 1.5 2 0" stroke="${sk2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
 ${m==='sad'?`<path d="M-6 -55 q6 -5 12 0" stroke="#c0567a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`:`<path d="M-7 -59 q7 6 14 0" stroke="#c0567a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}`}


function chrBase(who,m,noGl){if(who==='me')return girl(m,noGl);
 if(who==='lulu')return `<circle cx="27" cy="-18" r="11" fill="#fff" stroke="#f3c9d8" stroke-width="2"/><circle cx="29" cy="-20" r="4" fill="#ffe1ec"/><ellipse cx="0" cy="-27" rx="26" ry="24" fill="#fff" stroke="#f3c9d8" stroke-width="2"/><ellipse cx="0" cy="-24" rx="14" ry="14" fill="#fff0f5"/><ellipse cx="-24" cy="-34" rx="7" ry="12" fill="#fff" stroke="#f3c9d8" stroke-width="2" transform="rotate(25 -24 -34)"/><ellipse cx="24" cy="-34" rx="7" ry="12" fill="#fff" stroke="#f3c9d8" stroke-width="2" transform="rotate(-25 24 -34)"/><ellipse cx="-13" cy="-4" rx="13" ry="7" fill="#fff" stroke="#f3c9d8" stroke-width="2"/><ellipse cx="13" cy="-4" rx="13" ry="7" fill="#fff" stroke="#f3c9d8" stroke-width="2"/><ellipse cx="-13" cy="-4" rx="5" ry="3" fill="#ffc6d9"/><ellipse cx="13" cy="-4" rx="5" ry="3" fill="#ffc6d9"/><ellipse cx="-15" cy="-128" rx="10" ry="28" fill="#fff" stroke="#f3c9d8" stroke-width="2" transform="rotate(-10 -15 -128)"/><ellipse cx="-15" cy="-126" rx="4.5" ry="19" fill="#ffc6d9" transform="rotate(-10 -15 -126)"/><ellipse cx="15" cy="-128" rx="10" ry="28" fill="#fff" stroke="#f3c9d8" stroke-width="2" transform="rotate(10 15 -128)"/><ellipse cx="15" cy="-126" rx="4.5" ry="19" fill="#ffc6d9" transform="rotate(10 15 -126)"/><circle cx="0" cy="-78" r="36" fill="#fff" stroke="#f3c9d8" stroke-width="2"/><path d="M22 -108l12 -6 2 12z" fill="#ffc23a"/><circle cx="28" cy="-108" r="4" fill="#ff6f9f"/>${face(m,'<path d="M-4 -72h8l-4 4z" fill="#ff8fb3"/>')}`;
 if(who==='bobo')return `<ellipse cx="-30" cy="-34" rx="9" ry="14" fill="#b07a46" transform="rotate(25 -30 -34)"/><ellipse cx="30" cy="-34" rx="9" ry="14" fill="#b07a46" transform="rotate(-25 30 -34)"/><ellipse cx="0" cy="-28" rx="32" ry="27" fill="#c8925a"/><ellipse cx="-16" cy="-5" rx="14" ry="8" fill="#b07a46"/><ellipse cx="16" cy="-5" rx="14" ry="8" fill="#b07a46"/><ellipse cx="-16" cy="-5" rx="6" ry="3.5" fill="#e8b98a"/><ellipse cx="16" cy="-5" rx="6" ry="3.5" fill="#e8b98a"/><ellipse cx="0" cy="-22" rx="18" ry="16" fill="#e8c9a0"/><circle cx="-28" cy="-106" r="12" fill="#c8925a"/><circle cx="-28" cy="-106" r="6" fill="#e8b98a"/><circle cx="28" cy="-106" r="12" fill="#c8925a"/><circle cx="28" cy="-106" r="6" fill="#e8b98a"/><circle cx="0" cy="-78" r="38" fill="#c8925a"/>${face(m,'<ellipse cx="0" cy="-66" rx="16" ry="12" fill="#e8c9a0"/><ellipse cx="0" cy="-73" rx="6" ry="4.5" fill="#4a2e1a"/>')}`;
 return `<path d="M24 -20 q30 -10 22 -44" stroke="#ff9f43" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-26" rx="24" ry="22" fill="#ff9f43"/><ellipse cx="0" cy="-22" rx="12" ry="12" fill="#ffd2a3"/><ellipse cx="-11" cy="-4" rx="10" ry="6" fill="#ff9f43"/><ellipse cx="11" cy="-4" rx="10" ry="6" fill="#ff9f43"/><path d="M-14 -4v3M-10 -4v3M10 -4v3M14 -4v3" stroke="#e07b1f" stroke-width="1.5"/><path d="M-30 -96 L-24 -128 L-6 -108Z M30 -96 L24 -128 L6 -108Z" fill="#ff9f43"/><circle cx="0" cy="-78" r="33" fill="#ff9f43"/><path d="M-8 -110 l2 12 M0 -112 v12 M8 -110 l-2 12" stroke="#e07b1f" stroke-width="3" stroke-linecap="round"/><path d="M-40 -70h18M-40 -63h18M22 -70h18M22 -63h18" stroke="#1f2a5a" stroke-width="1.8"/>${face(m,'<path d="M-4 -72h8l-4 4z" fill="#ff6f9f"/>')}`}

/* 게임 상점 의상(OUTFIT): 나·루루에게 입힌 것. 등(날개·망토)은 몸 뒤, 머리·안경은 앞에 그림 */
const WEARAT={me:{top:-108,ey:-74,ex:13,by:-40},lulu:{top:-108,ey:-82,ex:13,by:-34}};
function worn(who){const e=state&&state.game&&state.game.equip&&state.game.equip[who];const out={};if(!e)return out;
 for(const s of ['head','eyes','back']){const o=OUTFIT.find(x=>x[0]===e[s]);if(o&&o[1]===s)out[s]=o[0]}return out}
function wearSvg(id,who){const A=WEARAT[who]||WEARAT.me;const star=(x,y,r,f,st)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;d+=(i?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1)}return `<path d="${d}Z" fill="${f}" ${st||''}/>`};
 const heart=(x,y,r)=>`<path d="M${x} ${y+r*.9} C${x-r*1.6} ${y-r*.1} ${x-r*.9} ${y-r*1.2} ${x} ${y-r*.45} C${x+r*.9} ${y-r*1.2} ${x+r*1.6} ${y-r*.1} ${x} ${y+r*.9}Z" fill="#fff" fill-opacity=".2" stroke="#ff4f8b" stroke-width="3"/>`;
 const t=A.top,y=A.ey,x=A.ex,b=A.by;
 const crown=(c,d)=>`<g transform="translate(0 ${t+4})"><path d="M-24 0 L-26 -24 L-13 -11 L0 -30 L13 -11 L26 -24 L24 0Z" fill="${c}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-8" r="4" fill="#ff6f9f"/><circle cx="-14" cy="-6" r="3" fill="#6fd3ff"/><circle cx="14" cy="-6" r="3" fill="#6fd3ff"/></g>`;
 switch(id){
 case 'hat_straw':return `<g transform="translate(0 ${t+6})"><ellipse cx="0" cy="0" rx="46" ry="10" fill="#f2cf74" stroke="#c9a043" stroke-width="2"/><path d="M-24 -2 q2 -26 24 -26 q22 0 24 26z" fill="#f2cf74" stroke="#c9a043" stroke-width="2"/><path d="M-23 -7 h46" stroke="#ff6f9f" stroke-width="6"/></g>`;
 case 'hat_wizard':return `<g transform="translate(0 ${t+6})"><path d="M-30 0 L4 -66 L30 0Z" fill="#7b5cff" stroke="#5a3fd6" stroke-width="2" stroke-linejoin="round"/><ellipse cx="0" cy="0" rx="42" ry="8" fill="#6246e0"/>${star(2,-30,8,'#ffc23a')}${star(-12,-12,4,'#fff')}${star(14,-14,4,'#fff')}</g>`;
 case 'hat_bow':return `<g transform="translate(${who==='lulu'?0:14} ${t+2})"><path d="M0 0 L-24 -14 L-22 14Z M0 0 L24 -14 L22 14Z" fill="#ff6f9f" stroke="#d94d7d" stroke-width="2" stroke-linejoin="round"/><circle r="6" fill="#ff9ec0" stroke="#d94d7d" stroke-width="2"/></g>`;
 case 'crown_gold':return crown('#ffc23a','#d9a020');
 case 'crown_pink':return crown('#ff9ec0','#e06a96');
 case 'crown_blue':return crown('#7cc4ff','#3d8fd9');
 case 'gl_star':return star(-x,y,14,'#fff','fill-opacity=".2" stroke="#ffb800" stroke-width="3" stroke-linejoin="round"')+star(x,y,14,'#fff','fill-opacity=".2" stroke="#ffb800" stroke-width="3" stroke-linejoin="round"')+`<path d="M-4 ${y-1} q4 -3 8 0" stroke="#ffb800" stroke-width="2.6" fill="none"/>`;
 case 'gl_heart':return heart(-x,y,11)+heart(x,y,11)+`<path d="M-4 ${y-2} q4 -3 8 0" stroke="#ff4f8b" stroke-width="2.6" fill="none"/>`;
 case 'wings_angel':return [-1,1].map(s=>`<path transform="scale(${s} 1)" d="M10 ${b} C40 ${b-44} 74 ${b-30} 70 ${b-6} C60 ${b+2} 54 ${b+10} 40 ${b+8} C30 ${b+16} 18 ${b+10} 10 ${b+6}Z" fill="#fff" stroke="#c9d6ee" stroke-width="2.5"/><path transform="scale(${s} 1)" d="M30 ${b-8} q14 -4 28 -6 M28 ${b+2} q10 0 22 -2" stroke="#c9d6ee" stroke-width="2" fill="none"/>`).join('');
 case 'wings_butterfly':return [-1,1].map(s=>`<g transform="scale(${s} 1)"><ellipse cx="34" cy="${b-14}" rx="24" ry="18" transform="rotate(-25 34 ${b-14})" fill="#b48cff" stroke="#7b5cff" stroke-width="2"/><ellipse cx="28" cy="${b+12}" rx="15" ry="12" transform="rotate(20 28 ${b+12})" fill="#ff9ec0" stroke="#e06a96" stroke-width="2"/><circle cx="38" cy="${b-16}" r="6" fill="#fff" opacity=".6"/></g>`).join('');
 case 'cape_red':return `<path d="M-18 ${b-8} L18 ${b-8} L36 ${b+38} Q0 ${b+46} -36 ${b+38}Z" fill="#e8452c" stroke="#b8321d" stroke-width="2" stroke-linejoin="round"/>`;
 }return ''}
function chr(who,m){if(who!=='me'&&who!=='lulu')return chrBase(who,m);const e=worn(who);
 return (e.back?wearSvg(e.back,who):'')+chrBase(who,m,!!e.eyes)+(e.eyes?wearSvg(e.eyes,who):'')+(e.head?wearSvg(e.head,who):'')}
