/* 냥냥 콤비 — 캐릭터 그림(SVG 글자). 새로 그린 고양이 두 마리와 바람 요정 (docs/ESCAPE.md)
   EA.momo() 주황 줄무늬 아기 고양이(손전등), EA.coco() 회색 큰 고양이(동그란 안경·암호책), EA.whee() 바람 요정, EA.clock(n) 별 시계 */
const EA=(()=>{
function cat(o){const f=o.fur,d=o.dark,b=o.belly;
 const stripes=o.stripes?`<path d="M70 38q10-6 20 0M66 50q14-7 28 0" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 128q-8 0-12 6M48 146q-8 0-12 6M108 128q8 0 12 6M112 146q8 0 12 6" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`:'';
 const glasses=o.glasses?`<g fill="none" stroke="#3a2456" stroke-width="4"><circle cx="62" cy="72" r="13" fill="rgba(255,255,255,.35)"/><circle cx="98" cy="72" r="13" fill="rgba(255,255,255,.35)"/><path d="M75 72h10"/></g>`:'';
 const item=o.item==='light'?`<g transform="translate(118 118) rotate(-25)"><rect x="0" y="0" width="16" height="30" rx="5" fill="#4f8dff"/><rect x="-3" y="-8" width="22" height="12" rx="4" fill="#ffd23a"/><path d="M-3 -6 L-30 -40 L40 -40 L19 -6Z" fill="#fff3a6" opacity=".55"/></g>`
  :o.item==='book'?`<g transform="translate(100 120) rotate(-8)"><rect x="0" y="0" width="40" height="30" rx="4" fill="#a873ff"/><rect x="4" y="4" width="32" height="22" rx="2" fill="#fff"/><path d="M20 4v22" stroke="#a873ff" stroke-width="3"/><text x="9" y="21" font-size="12" fill="#a873ff">★</text></g>`:'';
 const bow=o.bow?`<g transform="translate(104 22)"><path d="M0 8 L-14 0 L-14 16Z M0 8 L14 0 L14 16Z" fill="${o.bow}"/><circle cx="0" cy="8" r="5" fill="${o.bow}"/></g>`:'';
 return `<svg viewBox="0 0 160 190" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<ellipse cx="80" cy="182" rx="52" ry="7" fill="rgba(0,0,0,.12)"/>
<path d="M118 150q38-10 30-48q-4-14-12-8q4 30-24 40" fill="${f}" stroke="${d}" stroke-width="3"/>
<ellipse cx="80" cy="140" rx="46" ry="40" fill="${f}" stroke="${d}" stroke-width="3"/>
<ellipse cx="80" cy="148" rx="26" ry="26" fill="${b}"/>
<ellipse cx="58" cy="176" rx="14" ry="8" fill="${f}" stroke="${d}" stroke-width="3"/><ellipse cx="102" cy="176" rx="14" ry="8" fill="${f}" stroke="${d}" stroke-width="3"/>
${item}
<path d="M34 50 L40 6 L68 34Z M126 50 L120 6 L92 34Z" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
<path d="M42 40 L44 18 L58 32Z M118 40 L116 18 L102 32Z" fill="#ffb3cf"/>
<circle cx="80" cy="70" r="48" fill="${f}" stroke="${d}" stroke-width="3"/>
${stripes}
<ellipse cx="80" cy="92" rx="22" ry="16" fill="${b}"/>
<ellipse cx="62" cy="72" rx="7" ry="9" fill="#3a2456"/><ellipse cx="98" cy="72" rx="7" ry="9" fill="#3a2456"/>
<circle cx="64" cy="69" r="2.6" fill="#fff"/><circle cx="100" cy="69" r="2.6" fill="#fff"/>
<path d="M75 86 L85 86 L80 92Z" fill="#ff6f9f"/>
<path d="M80 92 q-6 7-12 3 M80 92 q6 7 12 3" stroke="#3a2456" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M36 86h-22M36 94l-20 6M124 86h22M124 94l20 6" stroke="#3a2456" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="50" cy="90" rx="7" ry="4" fill="#ff9fbf" opacity=".6"/><ellipse cx="110" cy="90" rx="7" ry="4" fill="#ff9fbf" opacity=".6"/>
${glasses}${bow}
</svg>`}
const momo=()=>cat({fur:'#ffad5a',dark:'#d97a2a',belly:'#fff1dc',stripes:1,item:'light',bow:'#ff6f9f'});
const coco=()=>cat({fur:'#aab3c5',dark:'#6f7a90',belly:'#eef1f7',glasses:1,item:'book'});
const whee=()=>`<svg viewBox="0 0 160 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="M30 80q-24 0-22-22q2-18 22-18q4-26 32-26q24 0 32 18q28-6 36 16q20 4 18 20q-2 14-20 12Z" fill="#e9f6ff" stroke="#8cc6ef" stroke-width="4"/>
<ellipse cx="66" cy="58" rx="6" ry="8" fill="#3a2456"/><ellipse cx="96" cy="58" rx="6" ry="8" fill="#3a2456"/>
<path d="M72 72q9 9 18 0" stroke="#3a2456" stroke-width="4" fill="none" stroke-linecap="round"/>
<ellipse cx="54" cy="70" rx="7" ry="4" fill="#ffb3cf"/><ellipse cx="108" cy="70" rx="7" ry="4" fill="#ffb3cf"/>
<path d="M140 30q14-4 16 6M146 50q12 0 10 10M10 30q-6-10 6-14" stroke="#8cc6ef" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
/* 별 시계: n 개 조각이 끼워진 모습(0~4), go 면 반짝 */
function clock(n,go){const pts=[0,1,2,3].map(i=>{const a=-Math.PI/2+i*Math.PI/2;return [80+46*Math.cos(a),80+46*Math.sin(a)]});
 return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<circle cx="80" cy="80" r="70" fill="#2b2a6e" stroke="#ffd23a" stroke-width="6"/>
${pts.map(([x,y],i)=>`<text x="${x}" y="${y+10}" text-anchor="middle" font-size="30" fill="${i<n?'#ffd23a':'#55538f'}">★</text>`).join('')}
<g class="${go?'spin':''}" style="transform-origin:80px 80px"><path d="M80 80 L80 34" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M80 80 L108 94" stroke="#ffb3cf" stroke-width="6" stroke-linecap="round"/></g>
<circle cx="80" cy="80" r="8" fill="#ffd23a"/></svg>`}
return {momo,coco,whee,clock};
})();
