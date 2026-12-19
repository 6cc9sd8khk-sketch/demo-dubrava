/* Дубрава — годовые кольца дуба как таймлайн сайта.
   Спил нарисован в коде (img/oak-slice.webp, 80 колец: 1946–2025, узкие кольца 1972 и 2010).
   Здесь та же геометрия колец: метки мелом ложатся ровно на нужное кольцо. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOB=()=>matchMedia('(max-width: 860px)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rub=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
const plur=(n,f)=>{const a=Math.abs(n)%100,b=a%10;return f[a>10&&a<20?2:b>1&&b<5?1:b===1?0:2]};
const YRS=['год','года','лет'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- модель спила (та же, что в генераторе картинки) ---------- */
const M={C:[700,700],P:[686,718],RW:610,RB:652,H:[[2,.016,1.1],[3,.011,2.4],[5,.005,.3]],Y0:1946,
F:[0,0.01858,0.0333,0.04783,0.0638,0.07875,0.09475,0.11343,0.13346,0.15018,0.16387,0.18121,0.19408,0.21325,0.22815,0.24714,0.26609,0.28107,0.29524,0.31176,0.32385,0.34111,0.35834,0.37064,0.38292,0.3961,0.41166,0.41598,0.42812,0.44438,0.45882,0.47234,0.48544,0.49951,0.51196,0.52333,0.53908,0.55343,0.56911,0.58062,0.59228,0.60769,0.6201,0.62994,0.64309,0.65761,0.66758,0.67745,0.6886,0.70156,0.71266,0.72188,0.73165,0.74515,0.75673,0.76745,0.77613,0.78915,0.80188,0.81062,0.81915,0.82948,0.84132,0.85293,0.8618,0.86519,0.87575,0.88584,0.89757,0.9069,0.91557,0.92519,0.93456,0.94297,0.95058,0.95883,0.96569,0.97464,0.98323,0.99014,1]};
const edgeR=th=>{let r=M.RW;for(const[k,a,p]of M.H)r*=1+a*Math.sin(k*th+p);return r};
function E(th){const dx=Math.cos(th),dy=Math.sin(th),px=M.P[0]-M.C[0],py=M.P[1]-M.C[1];let t=M.RW;
  for(let i=0;i<4;i++){const qx=px+t*dx,qy=py+t*dy,R=edgeR(Math.atan2(qy,qx)),b=px*dx+py*dy,c=px*px+py*py-R*R;t=-b+Math.sqrt(b*b-c);}return t}
const wob=(th,f)=>(4.2*Math.sin(5*th+f*13)+2.6*Math.sin(9*th+f*21)+1.6*Math.sin(14*th+3+f*33)+1.0*Math.sin(23*th+1+f*9))*f;
const NA=240,ET=[];for(let i=0;i<=NA;i++){const th=-Math.PI+i/NA*2*Math.PI;ET.push([th,E(th)]);}
const RC=new Map();
/* граница кольца: f — доля радиуса (0 — сердцевина, 1 — край древесины). Путь идёт по часовой от θ=−π */
function ring(f){
  if(RC.has(f))return RC.get(f);
  let d='';ET.forEach(([th,e],i)=>{const r=f*e+wob(th,f);d+=(i?'L':'M')+(M.P[0]+r*Math.cos(th)).toFixed(1)+' '+(M.P[1]+r*Math.sin(th)).toFixed(1);});
  d+='Z';RC.set(f,d);return d;
}
const yearF=y=>M.F[clamp(y-M.Y0+1,0,80)];
const circ=R=>`M${M.C[0]-R} ${M.C[1]}A${R} ${R} 0 1 1 ${M.C[0]+R} ${M.C[1]}A${R} ${R} 0 1 1 ${M.C[0]-R} ${M.C[1]}`;
const off=th=>((th+Math.PI)/(2*Math.PI)*100).toFixed(2)+'%';
const futR=y=>M.RB+(y-2026)*4.3;

/* картинка спила: на телефоне — лёгкая версия */
$$('.sl-img').forEach(i=>i.setAttribute('href',MOB()?'img/oak-slice-s.webp':'img/oak-slice.webp'));

/* ---------- первый экран: разметка мелом ---------- */
(()=>{
  const g=$('#heroM'),f98=yearF(1998);
  /* [элемент, задержка появления, с]: кольца прорисовываются линией, подписи проявляются */
  g.innerHTML=`<defs><filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs>
  <text class="spray" x="760" y="1080" transform="rotate(-7 760 1080)">№ 417</text>
  <g filter="url(#chalk)">
  <circle class="mk-dot fd" data-d=".1" cx="${M.P[0]}" cy="${M.P[1]}" r="10"/>
  <text class="mk-t fd" data-d=".25" x="${M.P[0]+22}" y="${M.P[1]+40}">1946</text>
  <path id="hr98" class="mk dr" data-d=".4" pathLength="1" d="${ring(f98)}"/>
  <text class="mk-t fd" data-d="1.3" dy="-14"><textPath href="#hr98" startOffset="${off(-2.05)}">1998 — открыли мастерскую</textPath></text>
  <path id="hr26" class="mk dr" data-d="1.2" pathLength="1" d="${ring(1)}"/>
  <text class="mk-t fd" data-d="2.1" dy="-16"><textPath href="#hr26" startOffset="${off(-2.0)}">2026 — ваш стол</textPath></text>
  <path id="hrF" class="mk mk-d fd" data-d="2.3" d="${circ(812)}"/>
  <text class="mk-t fd" data-d="2.6" dy="-14"><textPath href="#hrF" startOffset="${off(-1.62)}">2126 — за ним обедают внуки</textPath></text>
  </g>`;
  if(RM)return;
  const dr=$$('.dr',g),fd=$$('.fd',g);
  dr.forEach(p=>{p.style.strokeDasharray='1';p.style.strokeDashoffset='1';});
  fd.forEach(el=>{el.style.opacity='0';});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    dr.forEach(p=>{p.style.transition=`stroke-dashoffset 1.1s cubic-bezier(.6,.1,.3,1) ${p.dataset.d}s`;p.style.strokeDashoffset='0';});
    fd.forEach(el=>{el.style.transition=`opacity .6s ease ${el.dataset.d}s`;el.style.opacity='1';});
  }));
})();

/* ---------- сцена: от жёлудя до внуков ---------- */
const MSX=[
  {y:1946,t:'Жёлудь',p:'Весной в лесу под Костромой проклюнулся дубок. Первое кольцо — в самом центре, тоньше спички.'},
  {y:1972,t:'Засуха',p:'Сухое жаркое лето. Кольцо узкое, его еле видно: дубу было не до роста.'},
  {y:1998,t:'Мастерская',p:'Под Костромой открылась «Дубрава». Дубу 52 года, и он пока ничего о нас не знает.'},
  {y:2010,t:'Жара',p:'Ещё одно узкое кольцо. Дуб пережил и это лето.'},
  {y:2025,t:'Последнее кольцо',p:'Зимой дуб спилили: в мороз в древесине меньше сока, и она меньше трескается. Кора — граница, дальше дерево не растёт.'},
  {y:2026,t:'Ваш стол',p:'Полгода доски сохли под навесом, две недели — в камере, до 8 % влажности. Столешницу собираем из одного ствола, чтобы рисунок совпал. Четыре недели — и стол у вас.'},
  {y:2036,t:'Первое масло',p:'Через десять лет обновите масло. Царапины уйдут, рисунок станет глубже.'},
  {y:2056,t:'Уроки',p:'За ним делают уроки ваши дети. Кто-то вырежет на торце своё имя. Мы не против.'},
  {y:2126,t:'Внуки',p:'Внуки спорят, кому он достанется. Дубу было бы 180 лет.'}
];
const rg=$('#koltsa'),rgM=$('#rgM'),rgZ=$('#rgZ'),rgY=$('#rgY'),rgA=$('#rgA'),rgCur=$('#rgCur'),rgR=$('#rgR');
$('#rgList').innerHTML=MSX.map(m=>`<li>${m.y}. ${m.t}. ${m.p}</li>`).join('');
const TREE=[1972,1998,2010,2025],LBL={1972:-2.35,1998:-2.0,2010:-1.6,2025:-1.25},FUT=[2036,2056,2126];
rgM.innerHTML=`<circle class="mk-dot" cx="${M.P[0]}" cy="${M.P[1]}" r="10"/><text class="mk-t lb" x="${M.P[0]+22}" y="${M.P[1]+40}">1946</text>`+
  TREE.map(y=>`<g class="ms" data-y="${y}"><path id="rgp${y}" class="mk" style="stroke-width:3.4;opacity:.75" d="${ring(yearF(y))}"/><text class="mk-t lb" dy="-12"><textPath href="#rgp${y}" startOffset="${off(LBL[y])}">${y}</textPath></text></g>`).join('')+
  FUT.map((y,i)=>`<g class="ms" data-y="${y}"><path id="rgf${y}" class="mk mk-d" d="${circ(futR(y))}"/><text class="mk-t lb" dy="-12"><textPath href="#rgf${y}" startOffset="${off(-1.9+i*.18)}">${y}</textPath></text></g>`).join('')+
  `<path id="rgMark" class="mk" style="stroke-width:7" d=""/>`;
const rgMark=$('#rgMark'),MSG=$$('.ms',rgM);
MSG.forEach(g=>{g.style.transition='opacity .4s';g.style.opacity='0';});
let rgYear=-1,rgIdx=-1;
function rgUpdate(){
  const r=rg.getBoundingClientRect(),tot=rg.offsetHeight-innerHeight;
  /* 0…A — 80 лет дерева, A…B — пауза на 2026 (ваш стол), B…1 — сто лет стола */
  const p=clamp(-r.top/tot,0,1),A=.56,B=.68;
  const y=p<A?Math.min(2025,1946+Math.floor(p/A*80)):p<=B?2026:Math.min(2126,2027+Math.floor((p-B)/(1-B)*100));
  const z=p<=B?1:1-.46*Math.min(1,(p-B)/(1-B)*1.7);
  rgZ.setAttribute('transform',`translate(700 700) scale(${z.toFixed(4)}) translate(-700 -700)`);
  if(y===rgYear)return;
  rgYear=y;
  rgY.textContent=y;
  rgA.textContent=y<=2025?(y===1946?'дубу меньше года':`дубу ${y-1946} ${plur(y-1946,YRS)}`):(y===2026?'дуб стал столом':`столу ${y-2026} ${plur(y-2026,YRS)}`);
  rgMark.setAttribute('d',y<=2025?ring(yearF(y)):circ(futR(y)));
  rgMark.style.strokeWidth=y<=2025?'7':String(7/z);
  rgR.parentElement.style.setProperty('--p',((y-1946)/180*100).toFixed(2)+'%');
  rgR.style.left=((y-1946)/180*100).toFixed(2)+'%';
  MSG.forEach(g=>{g.style.opacity=y>=+g.dataset.y?'1':'0';});
  let i=0;MSX.forEach((m,k)=>{if(y>=m.y)i=k;});
  if(i!==rgIdx){rgIdx=i;const m=MSX[i];$('h3',rgCur).textContent=`${m.y}. ${m.t}`;$('p',rgCur).textContent=m.p;rgCur.classList.remove('sw');void rgCur.offsetWidth;rgCur.classList.add('sw');}
}

/* ---------- породы и каталог ---------- */
const WD={
  'Дуб натуральный':{k:'oak',s:'Тёплый, медовый. Самый популярный.'},
  'Дуб копчёный':{k:'smk',s:'Глубокий шоколад: дуб темнеет в парах аммиака, краски нет.'},
  'Ясень белёный':{k:'ash',s:'Светлый, почти скандинавский. Твёрже дуба.'},
  'Орех':{k:'wal',s:'Тёмный, с лиловым отливом. Самый дорогой.'}
};
const WN=Object.keys(WD),sw=n=>`img/wood/${WD[n].k}-s.jpg`;
const D=[['Обеденный стол «Нева»','Столы',145000,'Дуб натуральный',95,0,'dining'],['Стол «Волга» раздвижной','Столы',189000,'Орех',80,1,'ext'],['Журнальный стол «Камень»','Столы',52000,'Дуб натуральный',70,0,'coffee'],['Письменный стол «Тиса»','Столы',78000,'Ясень белёный',74,1,'desk'],
 ['Стул «Кама»','Стулья',24000,'Дуб натуральный',99,0,'chair'],['Стул «Ока» с мягким сиденьем','Стулья',29000,'Дуб натуральный',72,0,'chairS'],['Барный стул «Тимок»','Стулья',26000,'Дуб копчёный',60,1,'bar'],
 ['Комод «Ловать»','Хранение',112000,'Орех',88,0,'chest'],['Шкаф «Эльбрус»','Хранение',235000,'Дуб натуральный',76,0,'ward'],['Тумба ТВ «Валдай»','Хранение',89000,'Орех',84,1,'tv'],['Буфет «Селигер»','Хранение',168000,'Ясень белёный',66,0,'buffet'],
 ['Кровать «Алтай» 160×200','Кровати',198000,'Дуб натуральный',92,0,'bed'],['Кровать «Байкал» с изголовьем','Кровати',264000,'Орех',70,1,'bedH'],['Прикроватная тумба «Шар»','Кровати',36000,'Дуб натуральный',81,0,'night'],
 ['Стеллаж «Ступени»','Полки',94000,'Дуб натуральный',77,0,'rack'],['Полка настенная «Мост»','Полки',21000,'Дуб копчёный',64,0,'shelf']]
 .map((r,i)=>({i,n:r[0],c:r[1],p:r[2],w:r[3],pop:r[4],nw:!!r[5],a:r[6]}));

/* ---------- запрос КП ---------- */
const Q=new Map(),qb=$('#qb'),qn=$('#qn'),kp=$('#kp'),ov=$('#ov'),kpl=$('#kpl'),kpf=$('#kpf'),kpok=$('#kpok');
function addQ(key,item){
  if(Q.has(key))Q.get(key).q++;else Q.set(key,{...item,q:1});
  renderQ();syncAdd();
  qb.classList.remove('bump');void qb.offsetWidth;qb.classList.add('bump');
}
function renderQ(){
  const L=[...Q.entries()],n=L.reduce((s,[,v])=>s+v.q,0);
  qn.textContent=n;qb.classList.toggle('has',n>0);
  qb.setAttribute('aria-label',`Запрос КП: ${n} ${plur(n,['позиция','позиции','позиций'])}`);
  kpl.innerHTML=L.length?L.map(([k,v])=>`<div class="kp-i"><div class="th">${v.art}</div><div><b>${esc(v.n)}</b><span>${esc(v.w)}</span>
    <div class="kp-q"><button type="button" data-q="${k}" data-d="-1" aria-label="Меньше: ${esc(v.n)}">−</button><em>${v.q}</em><button type="button" data-q="${k}" data-d="1" aria-label="Больше: ${esc(v.n)}">+</button></div></div>
    <div><div class="pr2">${rub(v.p*v.q)}</div><button type="button" class="rm" data-r="${k}">Убрать</button></div></div>`).join('')
    :`<div class="kp-e"><svg viewBox="0 0 110 110" aria-hidden="true"><g fill="none" stroke="#9a6c43" stroke-width="2">${[10,19,27,34,41,47,52].map(r=>`<circle cx="${54+r*.02}" cy="${56-r*.03}" r="${r}"/>`).join('')}</g></svg>Пока пусто. Добавьте модели из&nbsp;каталога или соберите стол под свой размер.</div>`;
  kpl.hidden=false;
  $('#kpt').textContent=rub(L.reduce((s,[,v])=>s+v.p*v.q,0));
  kpf.hidden=!L.length;
}
kpl.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.r)Q.delete(b.dataset.r);
  else if(b.dataset.q){const it=Q.get(b.dataset.q);it.q+=+b.dataset.d;if(it.q<1)Q.delete(b.dataset.q);}
  renderQ();syncAdd();
  const f=kpl.querySelector('button')||$('#kpX');f.focus();
});
let opener=null;
function openKP(){
  opener=document.activeElement;kpok.hidden=true;renderQ();
  kp.hidden=false;ov.hidden=false;document.documentElement.classList.add('kp-on');$('#kpX').focus();
}
function closeKP(){
  kp.hidden=true;ov.hidden=true;document.documentElement.classList.remove('kp-on');
  if(opener&&opener.focus)opener.focus();
}
qb.addEventListener('click',openKP);$('#kpX').addEventListener('click',closeKP);ov.addEventListener('click',closeKP);
$$('[data-kp]').forEach(b=>b.addEventListener('click',openKP));
document.addEventListener('keydown',e=>{
  if(kp.hidden)return;
  if(e.key==='Escape'){closeKP();return;}
  if(e.key==='Tab'){const f=$$('button,input,textarea,a[href]',kp).filter(x=>!x.closest('[hidden]')&&!x.disabled);if(!f.length)return;
    const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
});
kpf.addEventListener('submit',e=>{
  e.preventDefault();
  const n=kpf.elements.n,c=kpf.elements.c,er=$('#kpe');
  n.classList.toggle('bad',!n.value.trim());c.classList.toggle('bad',c.value.trim().length<5);
  if(!n.value.trim()){er.textContent='Напишите, как к вам обращаться.';n.focus();return;}
  if(c.value.trim().length<5){er.textContent='Оставьте телефон или ник в Telegram — пришлём туда КП.';c.focus();return;}
  er.textContent='';
  const code='Д-'+(1000+Math.floor(Math.random()*9000));
  $('#kpokT').textContent=`Спасибо, ${n.value.trim().split(' ')[0]}! Пришлём коммерческое предложение с ценой, сроком и образцами цвета в течение рабочего дня. Номер запроса ${code}.`;
  kpf.hidden=true;kpl.hidden=true;kpok.hidden=false;kpok.focus();
  Q.clear();qn.textContent='0';qb.classList.remove('has');syncAdd();kpf.reset();
});
$('#kpDone').addEventListener('click',()=>{renderQ();closeKP();});

/* ---------- стол под размер ---------- */
const cfg={L:200,W:90,w:WN[0],lg:'Прямые'};
const RATE={'Дуб натуральный':62000,'Дуб копчёный':68000,'Ясень белёный':56000,'Орех':82000},LEG={'Прямые':18000,'Трапеция':26000,'Опоры':32000};
const price=()=>Math.round((cfg.L*cfg.W/1e4*RATE[cfg.w]+LEG[cfg.lg])/100)*100;
const seats=()=>Math.max(2,Math.floor(cfg.L/60)*2);
$('#cwood').innerHTML=WN.map((n,i)=>`<label><input type="radio" name="wood" value="${n}"${i?'':' checked'}><span><i style="background-image:url(${sw(n)})"></i>${n}</span></label>`).join('');
$('#clg').innerHTML=Object.keys(LEG).map((n,i)=>`<label><input type="radio" name="leg" value="${n}"${i?'':' checked'}><span>${n}${LEG[n]>18000?` <small>+${rub(LEG[n]-18000)}</small>`:''}</span></label>`).join('');
const tv=$('#tv');
function tableSVG(){
  const {L,W,lg}=cfg,k=1.85,cx=400,cy=225,tw=L*k,th=W*k,x0=cx-tw/2,y0=cy-th/2,x1=x0+tw,y1=y0+th;
  const n=Math.max(1,Math.floor(L/60)),cd=40*k,cw=42*k;
  let ch='';
  for(let i=0;i<n;i++){const x=x0+(i+.5)*tw/n-cw/2;
    ch+=`<rect x="${x.toFixed(1)}" y="${(y0-cd*.62).toFixed(1)}" width="${cw.toFixed(1)}" height="${cd.toFixed(1)}" rx="8"/><path d="M${(x+6).toFixed(1)} ${(y0-cd*.62+5).toFixed(1)}h${(cw-12).toFixed(1)}"/>`;
    ch+=`<rect x="${x.toFixed(1)}" y="${(y1-cd*.38).toFixed(1)}" width="${cw.toFixed(1)}" height="${cd.toFixed(1)}" rx="8"/><path d="M${(x+6).toFixed(1)} ${(y1+cd*.62-5).toFixed(1)}h${(cw-12).toFixed(1)}"/>`;}
  const lam=Math.max(3,Math.round(W/14));let ll='';for(let i=1;i<lam;i++){const y=y0+i*th/lam;ll+=`M${x0} ${y.toFixed(1)}H${x1}`;}
  const ey=470,tk=4*k,fy=ey+tk+71*k;
  let legs='';const lgs='fill="url(#wp)" stroke="#5e4027" stroke-width="1.2"';
  if(lg==='Прямые'){[x0+8*k,x1-14*k].forEach(x=>{legs+=`<rect x="${x.toFixed(1)}" y="${(ey+tk).toFixed(1)}" width="${(6*k).toFixed(1)}" height="${(71*k).toFixed(1)}" ${lgs}/>`;});}
  else if(lg==='Трапеция'){[[x0+22*k,x0+6*k],[x1-22*k,x1-6*k]].forEach(([a,b])=>{const s=a<b?1:-1;
    legs+=`<path d="M${(a-3*k*s).toFixed(1)} ${(ey+tk).toFixed(1)}L${(a+3*k*s).toFixed(1)} ${(ey+tk).toFixed(1)}L${(b+3*k*s).toFixed(1)} ${fy.toFixed(1)}L${(b-3*k*s).toFixed(1)} ${fy.toFixed(1)}Z" ${lgs}/>`;});}
  else{[x0+10*k,x1-16*k].forEach(x=>{legs+=`<rect x="${x.toFixed(1)}" y="${(ey+tk).toFixed(1)}" width="${(6*k).toFixed(1)}" height="${(65*k).toFixed(1)}" ${lgs}/><rect x="${(x-14*k).toFixed(1)}" y="${(fy-6*k).toFixed(1)}" width="${(34*k).toFixed(1)}" height="${(6*k).toFixed(1)}" rx="2" ${lgs}/>`;});}
  const dy=y0-cd*.62-26,dx=x1+30,hx=x0-34;
  const tick=(x,y,v)=>v?`M${x-6} ${y}h12`:`M${x} ${y-6}v12`;
  return `<defs><pattern id="wp" patternUnits="userSpaceOnUse" width="540" height="330"><image href="${sw(cfg.w)}" width="540" height="330" preserveAspectRatio="none"/></pattern></defs>
  <g fill="#ebe7de" stroke="#8a7a66" stroke-width="1.3">${ch}</g>
  <rect x="${x0+5}" y="${y0+7}" width="${tw}" height="${th}" rx="5" fill="#000" opacity=".1"/>
  <rect x="${x0}" y="${y0}" width="${tw}" height="${th}" rx="5" fill="url(#wp)" stroke="#5e4027" stroke-width="1.3"/>
  <path d="${ll}" stroke="#3b2715" stroke-opacity=".16" stroke-width="1"/>
  <g class="dim"><path d="M${x0} ${dy}H${x1}${tick(x0,dy)}${tick(x1,dy)}"/><path d="M${dx} ${y0}V${y1}${tick(dx,y0,1)}${tick(dx,y1,1)}"/><path d="M${hx} ${ey}V${fy.toFixed(1)}${tick(hx,ey,1)}${tick(hx,fy,1)}"/></g>
  <text class="dim-t" x="${cx}" y="${dy-10}" text-anchor="middle">${L} см</text>
  <text class="dim-t" x="${dx+12}" y="${cy}" transform="rotate(90 ${dx+12} ${cy})" text-anchor="middle" dy="-2">${W} см</text>
  <text class="dim-t" x="${hx-12}" y="${(ey+fy)/2}" transform="rotate(-90 ${hx-12} ${(ey+fy)/2})" text-anchor="middle">75 см</text>
  <path d="M${x0-60} ${(fy+.5).toFixed(1)}H${x1+60}" stroke="#211e1b" stroke-opacity=".3"/>
  ${legs}
  <rect x="${x0}" y="${ey}" width="${tw}" height="${tk}" rx="1.5" fill="url(#wp)" stroke="#5e4027" stroke-width="1.2"/>
  <text x="${x0}" y="${fy+30}" font-size="15" fill="#5b5852">Вид сбоку</text><text x="${x0}" y="${y1+cd*.62+30}" font-size="15" fill="#5b5852">Вид сверху · ${seats()} мест</text>`;
}
let cpShown=0,cpRaf=0;
function drawCfg(anim){
  tv.innerHTML=tableSVG();
  tv.setAttribute('aria-label',`Чертёж стола ${cfg.L} на ${cfg.W} сантиметров, высота 75, ${cfg.w.toLowerCase()}, ножки: ${cfg.lg.toLowerCase()}, ${seats()} мест`);
  $('#lv').textContent=cfg.L+' см';$('#wv').textContent=cfg.W+' см';$('#seats').textContent=`${seats()} ${plur(seats(),['место','места','мест'])}`;
  $('#wn').textContent=WD[cfg.w].s;
  [['#cl'],['#cwd']].forEach(([id])=>{const r=$(id);r.style.setProperty('--f',((r.value-r.min)/(r.max-r.min)*100)+'%');});
  const to=price();cancelAnimationFrame(cpRaf);
  if(RM||!anim){cpShown=to;$('#cp').textContent=rub(to);return;}
  const from=cpShown,t0=performance.now();
  const step=t=>{const u=Math.min(1,(t-t0)/450),e=1-Math.pow(1-u,3);cpShown=from+(to-from)*e;$('#cp').textContent=rub(Math.round(cpShown/100)*100);if(u<1)cpRaf=requestAnimationFrame(step);};
  cpRaf=requestAnimationFrame(step);
}
$('#cl').addEventListener('input',e=>{cfg.L=+e.target.value;drawCfg(1);});
$('#cwd').addEventListener('input',e=>{cfg.W=+e.target.value;drawCfg(1);});
$('#cfgF').addEventListener('change',e=>{const t=e.target;if(t.name==='wood'){cfg.w=t.value;drawCfg(1);}if(t.name==='leg'){cfg.lg=t.value;drawCfg(1);}});
$('#cfgF').addEventListener('submit',e=>e.preventDefault());
drawCfg(0);
$('#cadd').addEventListener('click',()=>{
  addQ(`t${cfg.L}x${cfg.W}${WD[cfg.w].k}${cfg.lg}`,{n:`Стол под размер ${cfg.L}×${cfg.W} см`,w:`${cfg.w} · ножки: ${cfg.lg.toLowerCase()}`,p:price(),art:`<img src="${sw(cfg.w)}" alt="">`});
  const b=$('#cadd');b.textContent='Добавлено. Добавить ещё один';setTimeout(()=>{b.textContent='Добавить в запрос КП';},2200);
});

/* ---------- каталог ---------- */
const CATS=['Все','Столы','Стулья','Хранение','Кровати','Полки'];let fc='Все',so='pop';
$('#chips').innerHTML=CATS.map((c,i)=>`<button type="button" data-c="${c}" aria-pressed="${!i}">${c}<sup>${i?D.filter(d=>d.c===c).length:D.length}</sup></button>`).join('');
const list=()=>D.filter(d=>fc==='Все'||d.c===fc).sort((a,b)=>so==='lo'?a.p-b.p:so==='hi'?b.p-a.p:so==='new'?(b.nw-a.nw)||b.pop-a.pop:b.pop-a.pop);
const card=d=>`<article class="pr"><div class="im"><img src="img/cat/${d.a}.webp" alt="${esc(d.n)}" width="760" height="627" loading="lazy" decoding="async">${d.nw?'<span class="nw">Новинка</span>':''}</div>
  <div class="bd"><h3>${esc(d.n)}</h3><span class="m"><i style="background-image:url(${sw(d.w)})"></i>${d.w}</span>
  <div class="ft2"><span class="p">от ${rub(d.p)}</span><button type="button" class="add" data-a="${d.i}"></button></div></div></article>`;
function draw(){$('#grid').innerHTML=list().map(card).join('');syncAdd();}
function syncAdd(){$$('.add').forEach(b=>{const d=D[+b.dataset.a],on=Q.has('p'+d.i);b.classList.toggle('on',on);b.textContent=on?'✓':'+';b.setAttribute('aria-label',on?`${d.n} уже в запросе КП, открыть запрос`:`Добавить в запрос КП: ${d.n}`);});}
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fc=b.dataset.c;$$('#chips button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();});
$('#so').addEventListener('change',e=>{so=e.target.value;draw();});
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.add');if(!b)return;const d=D[+b.dataset.a];
  if(Q.has('p'+d.i)){openKP();return;}
  addQ('p'+d.i,{n:d.n,w:d.w,p:d.p,art:`<img src="img/cat/${d.a}.webp" alt="">`});b.focus();});
draw();renderQ();

/* ---------- скролл ---------- */
const hd=$('#hd');let tk=false;
function onScroll(){hd.classList.toggle('sc',scrollY>8);rgUpdate();}
addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;onScroll();});}},{passive:true});
addEventListener('resize',()=>{rgYear=-1;onScroll();});
onScroll();
})();
