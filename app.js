/* ДУБРАВА v2 */
(()=>{
const {$,$$,reduce,fine}=Kit;Kit.hold=!reduce;
const fmt=n=>'€ '+Math.round(n).toLocaleString('ru-RU');

/* ── шум и породы ── */
const perm=new Uint8Array(512);(()=>{let s=1234567;const p=[...Array(256).keys()];for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)perm[i]=p[i&255]})();
const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),xi=X&255,yi=Y&255,xf=x-X,yf=y-Y,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=perm[perm[xi]+yi],b=perm[perm[xi+1]+yi],c=perm[perm[xi]+yi+1],d=perm[perm[xi+1]+yi+1];return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)/255};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.03,y*2.03)*.25+vn(x*4.01,y*4.01)*.125+vn(x*8.1,y*8.1)*.0625;
const WD={
 'Дуб натуральный':{k:'oak',l:[218,182,134],d:[166,120,74],p:[128,88,52],s:'Тёплый, медовый. Самый популярный.'},
 'Дуб копчёный':{k:'smk',l:[146,106,72],d:[94,64,42],p:[64,44,29],s:'Глубокий шоколад — дуб темнеет в парах аммиака.'},
 'Ясень белёный':{k:'ash',l:[238,229,211],d:[211,194,165],p:[178,158,124],s:'Светлый, почти скандинавский.'},
 'Орех':{k:'wal',l:[138,98,74],d:[88,58,44],p:[56,37,30],s:'Тёмный, с лиловым отливом.'}};
const WN=Object.keys(WD),css=c=>`rgb(${c.join(',')})`;
WN.forEach(n=>{WD[n].url=`img/wood/${WD[n].k}-s.jpg`});
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${WN.map(n=>{const w=WD[n];return `<pattern id="g-${w.k}" patternUnits="userSpaceOnUse" width="360" height="220"><image href="${w.url}" width="360" height="220" preserveAspectRatio="none"/></pattern>`}).join('')}</defs></svg>`);

/* ── кольца ── */
function rings(n,R){let r=R*.012;const rs=[];for(let i=0;i<n;i++){r+=(1.7-1.25*i/n)*(.75+.5*vn(i*.37,7.1));rs.push(r)}
  const k=R*.985/r,pts=80;let out='';
  rs.forEach((r0,i)=>{const rr=r0*k;let d='';
    for(let j=0;j<=pts;j++){const a=j/pts*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),q=rr*(1+(fbm(ca*1.1+4,sa*1.1+4)-.47)*.17*Math.min(1,rr/R*3)+(vn(ca*3+i*.05,sa*3)-.5)*.014);
      d+=(j?'L':'M')+(ca*q).toFixed(1)+' '+(sa*q).toFixed(1)}
    out+=`<path d="${d}Z" stroke-width="${((.45+vn(i*.9,2.3)*1.5)*R/300).toFixed(2)}" pathLength="1"/>`});
  return {svg:out,rs:rs.map(x=>x*k)}}

/* ── каталог ── */
const D=[['Обеденный стол «Нева»','Столы',1450,'Дуб натуральный',95,0,'dining'],['Стол «Волга» раздвижной','Столы',1890,'Орех',80,1,'ext'],['Журнальный стол «Камень»','Столы',520,'Дуб натуральный',70,0,'coffee'],['Письменный стол «Тиса»','Столы',780,'Ясень белёный',74,1,'desk'],
 ['Стул «Кама»','Стулья',240,'Дуб натуральный',99,0,'chair'],['Стул «Ока» с мягким сиденьем','Стулья',290,'Дуб натуральный',72,0,'chairS'],['Барный стул «Тимок»','Стулья',260,'Дуб копчёный',60,1,'bar'],
 ['Комод «Ловчен»','Хранение',1120,'Орех',88,0,'chest'],['Шкаф «Эльбрус»','Хранение',2350,'Дуб натуральный',76,0,'ward'],['Тумба ТВ «Валдай»','Хранение',890,'Орех',84,1,'tv'],['Буфет «Селигер»','Хранение',1680,'Ясень белёный',66,0,'buffet'],
 ['Кровать «Алтай» 160×200','Кровати',1980,'Дуб натуральный',92,0,'bed'],['Кровать «Байкал» с изголовьем','Кровати',2640,'Орех',70,1,'bedH'],['Прикроватная тумба «Шар»','Кровати',360,'Дуб натуральный',81,0,'night'],
 ['Стеллаж «Ступени»','Полки',940,'Дуб натуральный',77,0,'rack'],['Полка настенная «Мост»','Полки',210,'Дуб копчёный',64,0,'shelf']].map((r,i)=>({i,n:r[0],c:r[1],p:r[2],w:r[3],pop:r[4],nw:!!r[5],a:r[6]}));
const art=(a,wn,alt='')=>`<img src="img/cat/${a}.webp" alt="${alt}" loading="lazy" decoding="async" draggable="false">`;

/* ── запрос КП ── */
const Q=new Map(),qb=$('#qb'),qn=$('#qn');
function addQ(key,item,src){if(Q.has(key)){Q.get(key).q++}else Q.set(key,{...item,q:1});renderQ();fly(src);syncAdd()}
function syncAdd(){$$('[data-a]').forEach(b=>{const on=Q.has('p'+b.dataset.a);b.classList.toggle('on',on);b.textContent=on?'✓':'+';b.setAttribute('aria-label',on?'Уже в запросе':'Добавить в запрос КП')})}
function renderQ(){const L=[...Q.entries()],n=L.reduce((s,[,v])=>s+v.q,0);qn.textContent=n;
  qb.classList.remove('bump');void qb.offsetWidth;qb.classList.add('bump');
  $('#kpl').innerHTML=L.length?L.map(([k,v])=>`<div class="kp-i"><div class="th">${v.art}</div><div><b>${v.n}</b><span>${v.w}</span><div class="kp-q"><button type="button" data-q="${k}" data-d="-1" aria-label="Меньше">−</button><em>${v.q}</em><button type="button" data-q="${k}" data-d="1" aria-label="Больше">+</button></div></div><div><div class="pr2">${fmt(v.p*v.q)}</div><button type="button" class="rm" data-r="${k}">Убрать</button></div></div>`).join('')
   :`<div class="kp-e"><svg viewBox="-50 -50 100 100">${rings(14,46).svg.replace(/<path/g,'<path fill="none" stroke="#B8834F"')}</svg>Пока пусто. Добавьте модели из каталога<br>или соберите стол под свой размер.</div>`;
  $('#kpt').textContent=fmt(L.reduce((s,[,v])=>s+v.p*v.q,0));$('#kpf').style.display=L.length?'':'none'}
$('#kpl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.r){Q.delete(b.dataset.r)}else if(b.dataset.q){const it=Q.get(b.dataset.q);it.q+=+b.dataset.d;if(it.q<1)Q.delete(b.dataset.q)}renderQ();syncAdd()});
function fly(src){if(!src||reduce)return;const r=src.getBoundingClientRect(),t=qb.getBoundingClientRect(),f=document.createElement('div');f.className='fly';
  f.innerHTML=src.innerHTML;Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.append(f);
  gsap.timeline({onComplete:()=>f.remove()}).to(f,{left:t.left+t.width-34,width:30,height:30,borderRadius:'50%',duration:.85,ease:'power3.inOut'},0)
   .to(f,{top:t.top+8,duration:.85,ease:'back.in(1.4)'},0).to(f,{opacity:0,duration:.2},.7)}
let kpOpen=false;const H=document.documentElement;
function kp(o){kpOpen=o;H.classList.toggle('kp-on',o);o?Kit.stop():Kit.start();if(o)setTimeout(()=>$('.kp-x').focus(),400)}
qb.onclick=()=>kp(true);$('.kp-x').onclick=()=>kp(false);$('.ov').onclick=()=>kp(false);
addEventListener('keydown',e=>{if(e.key==='Escape'){kp(false);menu(false)}});
$('#kpf').addEventListener('submit',e=>{e.preventDefault();const f=e.target;let ok=true;['n','c'].forEach(k=>{const el=f.elements[k],bad=!el.value.trim();el.classList.toggle('err',bad);if(bad)ok=false});
  if(!ok)return;$('#kpn').textContent=f.elements.n.value.trim().split(' ')[0];$('.kp').classList.add('sent');
  if(!reduce)gsap.from('.kp-ok>*',{y:24,opacity:0,stagger:.08,duration:.8,ease:'expo.out'})});
$('#kpa').onclick=()=>{$('.kp').classList.remove('sent');Q.clear();renderQ();syncAdd();kp(false)};
renderQ();qb.classList.remove('bump');

/* ── шапка и меню ── */
const hd=$('#hd'),mn=$('#mn');let mOpen=false;
function menu(o){if(o===mOpen)return;mOpen=o;H.classList.toggle('mo',o);$('#bg').setAttribute('aria-expanded',o);
  if(reduce){mn.style.visibility=o?'visible':'hidden';mn.style.clipPath='none';return}
  if(o){Kit.stop();gsap.set(mn,{visibility:'visible'});gsap.to(mn,{clipPath:'circle(150% at 100% 0%)',duration:.9,ease:'expo.inOut'});gsap.fromTo('.mn nav a',{y:40,opacity:0},{y:0,opacity:1,stagger:.06,duration:.8,ease:'expo.out',delay:.3})}
  else{Kit.start();gsap.to(mn,{clipPath:'circle(0% at 100% 0%)',duration:.6,ease:'expo.inOut',onComplete:()=>gsap.set(mn,{visibility:'hidden'})})}}
$('#bg').onclick=()=>menu(!mOpen);$$('.mn a').forEach(a=>a.addEventListener('click',()=>menu(false)));
let ly=0;addEventListener('scroll',()=>{const y=scrollY;hd.classList.toggle('sc',y>20);hd.classList.toggle('hid',y>ly&&y>500&&!mOpen);ly=y},{passive:true});

/* ── герой ── */
const HR=rings(46,300);
$('.h-rings').innerHTML=`<svg viewBox="-310 -310 620 620"><g fill="none" stroke="#B8834F" stroke-opacity=".5">${HR.svg}</g></svg>`;
$('.hot .add').onclick=e=>addQ('p4',{n:D[4].n,w:D[4].w,p:D[4].p,art:art(D[4].a,D[4].w)},$('.h-fr'));
$('.hot .add').dataset.a=4;

/* ── сигнатура: кольца ── */
const RR=rings(80,300),RS=RR.rs;
$('#rgs').innerHTML=`<svg viewBox="-330 -330 660 660" aria-hidden="true"><defs>
 <radialGradient id="hw"><stop offset="0" stop-color="#9E6A3C"/><stop offset=".5" stop-color="#AE7A48"/><stop offset=".6" stop-color="#C39460"/><stop offset=".66" stop-color="#DDBE8F"/><stop offset="1" stop-color="#E6CB9E"/></radialGradient>
 <clipPath id="agc"><circle id="agec" r="4"/></clipPath>
 <clipPath id="tH"><rect x="-400" y="-400" width="800" height="400"/></clipPath><clipPath id="bH"><rect x="-400" y="0" width="800" height="400"/></clipPath>
 <g id="trunk"><g clip-path="url(#agc)"><image href="img/rings.webp" x="-314" y="-314" width="628" height="628" preserveAspectRatio="xMidYMid slice"/></g>
  <circle id="bark" r="6" fill="none" stroke="#3A291C" stroke-width="6"/></g></defs>
 <use href="#trunk" id="uT" clip-path="url(#tH)"/><use href="#trunk" id="uB" clip-path="url(#bH)"/></svg><i class="saw"></i>`;
const MS=[[0,'1946','Жёлудь падает в лесу под Костромой. Через год из него поднимется росток.'],[12,'1958','Первые годы дуб растёт быстро — кольца широкие и светлые.'],[34,'1980','С возрастом кольца сжимаются: древесина становится плотнее и твёрже.'],[56,'2002','Сердцевина темнеет. Это ядро — самая прочная часть ствола.'],[78,'2026','Восемьдесят лет. Только теперь из этого дуба можно делать мебель.']];
const cap=$('.rg-cap'),ageB=$('#age'),agec=$('#agec'),bark=$('#bark'),rbar=$('.rg-bar i');let ms=-1;
$('.rg-bar').insertAdjacentHTML('beforeend',[1946,1966,1986,2006,2026].map((y,i)=>`<span style="left:${i*25}%">${y}</span>`).join(''));
const rst={a:0};
function ra(){const a=Math.max(0,Math.min(80,rst.a)),i=Math.floor(a),f=a-i,r0=i?RS[i-1]:4,r1=RS[Math.min(i,79)],r=i>=80?RS[79]:r0+(r1-r0)*f;
  agec.setAttribute('r',(r*1.03+2).toFixed(1));bark.style.opacity=Math.max(0,Math.min(1,(78-a)/6));bark.setAttribute('r',(r*1.03+2+Math.max(2,r*.018)).toFixed(1));bark.setAttribute('stroke-width',Math.max(2.5,r*.036).toFixed(1));
  ageB.textContent=Math.round(a);rbar.style.transform=`scaleX(${a/80})`;
  let m=0;MS.forEach((x,j)=>{if(a>=x[0])m=j});
  if(m!==ms){const first=ms<0;ms=m;const swap=()=>{cap.innerHTML=`<div class="yr">${MS[m][1]}</div><p>${MS[m][2]}</p>`};
    if(first||reduce)swap();else gsap.timeline().to(cap,{opacity:0,y:-14,duration:.2,overwrite:true}).add(swap).fromTo(cap,{y:14},{opacity:1,y:0,duration:.45,ease:'expo.out'})}}
ra();

/* ── рубанок ── */
const bd=$('#bd'),cS=$('#cS'),cR=$('#cR'),pctEl=$('#pct'),okEl=$('.bd-ok'),hint=$('.bd-hint');
let wood=WN[0],bw=0,bh=0,bctx,done=false,last=null,dist=0,act=0,painted=false;
$('.sp').innerHTML=WN.map((n,i)=>`<button type="button" data-w="${n}"${i?'':' class="on"'}><i style="background-image:url(${WD[n].url})"></i><span><b>${n}</b><span>${WD[n].s}</span></span><em>→</em></button>`).join('');
const BI={};function bimg(k,t){const u=`img/wood/board-${k}-${t}.webp`;if(!BI[u]){BI[u]=new Promise(r=>{const i=new Image();i.decoding='async';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u})}return BI[u]}
let pid=0;
function paint(){const r=bd.getBoundingClientRect();if(!r.width)return;const k=Math.min(devicePixelRatio||1,1.5),wk=WD[wood].k,id=++pid;
  painted=false;
  Promise.all([bimg(wk,'fin'),bimg(wk,'raw')]).then(([fi,ri])=>{if(id!==pid)return;
    bw=Math.round(r.width*k);bh=Math.round(r.height*k);[cS,cR].forEach(c=>{c.width=bw;c.height=bh});
    const cover=(c,i)=>{if(!i)return;const s=Math.max(bw/i.width,bh/i.height),w=i.width*s,h=i.height*s;c.drawImage(i,(bw-w)/2,(bh-h)/2,w,h)};
    cover(cS.getContext('2d'),fi);
    bctx=cR.getContext('2d');bctx.globalCompositeOperation='source-over';cover(bctx,ri);
    bctx.globalCompositeOperation='destination-out';bctx.lineCap='round';bctx.lineJoin='round';bctx.lineWidth=bh*.15;bctx.fillStyle='#000';
    cR.style.opacity=1;done=false;okEl.classList.remove('on');pctEl.textContent='0';hint.style.opacity=1;painted=true;
    WN.forEach(n=>{bimg(WD[n].k,'fin');bimg(WD[n].k,'raw')})})}
const mc=document.createElement('canvas');mc.width=64;mc.height=40;const mctx=mc.getContext('2d',{willReadFrequently:true});
function measure(){mctx.clearRect(0,0,64,40);mctx.drawImage(cR,0,0,64,40);const d=mctx.getImageData(0,0,64,40).data;let c=0;for(let i=3;i<d.length;i+=4)if(d[i]<40)c++;
  const p=c/(64*40);pctEl.textContent=Math.round(p*100);
  if(p>.68&&!done){done=true;okEl.classList.add('on');pctEl.textContent='100';reduce?cR.style.opacity=0:gsap.to(cR,{opacity:0,duration:1.2,ease:'power2.inOut'})}}
const SHC=()=>css(WD[wood].l.map(v=>Math.min(255,v+18)));
function shaving(px,py,dx){if(reduce||$$('.shv').length>34)return;const el=document.createElement('div');el.className='shv';
  el.innerHTML=`<svg viewBox="0 0 34 34"><path d="M17 17m-2 0a2 2 0 1 0 4 0a5 5 0 1 0-10 0a8 8 0 1 0 16 0a11 11 0 1 0-22 0" fill="none" stroke="${SHC()}" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  document.body.append(el);const rx=gsap.utils.random(-60,60),s=gsap.utils.random(.6,1.25);
  gsap.timeline({onComplete:()=>el.remove()}).set(el,{x:px,y:py,scale:.2,rotate:gsap.utils.random(0,360)})
   .to(el,{x:px-dx*.4+rx*.4,y:py-gsap.utils.random(20,50),scale:s,duration:.35,ease:'power2.out'})
   .to(el,{x:px-dx*.6+rx,y:py+gsap.utils.random(140,240),rotate:'+='+gsap.utils.random(180,520),duration:1.2,ease:'power1.in'})
   .to(el,{opacity:0,duration:.3},'-=.3')}
function plane(e){if(!painted||done)return;const r=bd.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*bw,y=(e.clientY-r.top)/r.height*bh;
  if(last){bctx.beginPath();bctx.moveTo(last.x,last.y);bctx.lineTo(x,y);bctx.stroke();dist+=Math.hypot(x-last.x,y-last.y);if(dist>bw*.03){dist=0;shaving(e.clientX,e.clientY,(x-last.x)/k1())}}
  else{bctx.beginPath();bctx.arc(x,y,bctx.lineWidth/2,0,7);bctx.fill()}
  last={x,y};hint.style.opacity=0;if(++act%10===0)measure()}
const k1=()=>bw/bd.getBoundingClientRect().width;
let tdown=false;
bd.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||tdown)plane(e)});
bd.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){tdown=true;last=null;plane(e)}});
['pointerup','pointercancel'].forEach(t=>bd.addEventListener(t,()=>{tdown=false;last=null;measure()}));
bd.addEventListener('pointerleave',()=>{last=null;measure()});
$('.sp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.w===wood)return;$$('.sp button').forEach(x=>x.classList.toggle('on',x===b));wood=b.dataset.w;
  paint();if(!reduce)gsap.fromTo(bd,{opacity:.35,scale:.985},{opacity:1,scale:1,duration:.7,ease:'expo.out'})});
new IntersectionObserver((en,ob)=>{if(en[0].isIntersecting){paint();ob.disconnect()}},{rootMargin:'700px'}).observe(bd);
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(painted&&Math.abs(bd.getBoundingClientRect().width*k1()-bw)>4)paint()},300)});
/* курсор-рубанок */
if(fine&&!reduce){const pl=$('.plane'),qx=gsap.quickTo(pl,'x',{duration:.08,ease:'power2'}),qy=gsap.quickTo(pl,'y',{duration:.08,ease:'power2'});
  bd.addEventListener('pointerenter',()=>{pl.classList.add('on');H.classList.add('pl-on')});bd.addEventListener('pointerleave',()=>{pl.classList.remove('on');H.classList.remove('pl-on')});
  addEventListener('mousemove',e=>{qx(e.clientX);qy(e.clientY)},{passive:true})}

/* ── конструктор стола ── */
const cfg={L:200,W:90,w:WN[0],lg:'Прямые'};
const RATE={'Дуб натуральный':620,'Дуб копчёный':680,'Ясень белёный':560,'Орех':820},LEG={'Прямые':180,'Трапеция':260,'Опоры':320};
const price=()=>Math.round((cfg.L*cfg.W/1e4*RATE[cfg.w]+LEG[cfg.lg])/10)*10;
const seats=()=>Math.max(2,Math.floor(cfg.L/60)*2);
$('#cw').innerHTML=WN.map((n,i)=>`<label title="${n}"><input type="radio" name="cw" value="${n}"${i?'':' checked'}><span style="background-image:url(${WD[n].url})"></span></label>`).join('');
function tableSVG(gid='gt'){const {L,W,w,lg}=cfg,wd=WD[w],s=1.42,C=[405,372],P=(x,y,z)=>[C[0]+(x-y)*.866*s,C[1]+(x+y)*.5*s-z*s];
  const st='stroke="#24201B" stroke-width=".9" stroke-linejoin="round"';
  const poly=(pts,f)=>`<path d="M${pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}Z" fill="${f}" ${st}/>`;
  const box=(x0,x1,y0,y1,z0,z1,t,fx,fy)=>poly([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],t)+poly([P(x1,y0,z1),P(x1,y1,z1),P(x1,y1,z0),P(x1,y0,z0)],fx)+poly([P(x0,y1,z1),P(x1,y1,z1),P(x1,y1,z0),P(x0,y1,z0)],fy);
  const dk=css(wd.d),md=css(wd.d.map((v,i)=>Math.round(v*.82+wd.l[i]*.18))),lt=css(wd.l),x2=L/2,y2=W/2;
  let legs='';
  if(lg==='Прямые')[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const x=a*(x2-10),y=b*(y2-8);legs+=box(x-3,x+3,y-3,y+3,0,71,lt,dk,md)});
  else if(lg==='Трапеция')[-1,1].forEach(a=>{const x=a*(x2-16),p=[P(x,-y2+4,0),P(x,-y2+16,71),P(x,y2-16,71),P(x,y2-4,0)];legs+=`<path d="M${p.map(q=>q.join(' ')).join('L')}" fill="none" stroke="#24201B" stroke-width="5" stroke-linejoin="round"/>`});
  else [-1,1].forEach(a=>{const x=a*(x2-16);legs+=box(x-2.5,x+2.5,-y2+7,y2-7,0,71,`url(#${gid})`,dk,md)});
  const sh=[P(-x2-4,-y2-4,0),P(x2+4,-y2-4,0),P(x2+4,y2+4,0),P(-x2-4,y2+4,0)];
  const a=P(-x2,y2+24,0),b=P(x2,y2+24,0),c=P(x2+24,-y2,0),d=P(x2+24,y2,0),m1=[(a[0]+b[0])/2,(a[1]+b[1])/2],m2=[(c[0]+d[0])/2,(c[1]+d[1])/2];
  const hz0=P(-x2,y2,0),hz1=P(-x2,y2,75);
  const tick=(p,ang)=>`<line x1="${p[0]-5*Math.cos(ang)}" y1="${p[1]-5*Math.sin(ang)}" x2="${p[0]+5*Math.cos(ang)}" y2="${p[1]+5*Math.sin(ang)}"/>`;
  return `<defs><pattern id="${gid}" patternUnits="userSpaceOnUse" width="360" height="220" x="-180" y="-110" patternTransform="matrix(${.866*s} ${.5*s} ${-.866*s} ${.5*s} ${C[0]} ${C[1]-75*s})"><image href="${wd.url}" width="360" height="220" preserveAspectRatio="none"/></pattern>
   <filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs>
   <path d="M${sh.map(q=>q.join(' ')).join('L')}Z" fill="#24201B" opacity=".13" filter="url(#bl)"/>
   ${legs}${box(-x2,x2,-y2,y2,71,75,`url(#${gid})`,dk,md)}
   <g class="dim"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>${tick(a,-1.05)}${tick(b,-1.05)}
    <text x="${m1[0]}" y="${m1[1]}" transform="rotate(30 ${m1[0]} ${m1[1]})" dy="20" text-anchor="middle">${L} см</text>
    <line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}"/>${tick(c,1.05)}${tick(d,1.05)}
    <text x="${m2[0]}" y="${m2[1]}" transform="rotate(-30 ${m2[0]} ${m2[1]})" dy="20" text-anchor="middle">${W} см</text>
    <line x1="${hz0[0]-30}" y1="${hz0[1]}" x2="${hz1[0]-30}" y2="${hz1[1]}"/>${tick([hz0[0]-30,hz0[1]],0)}${tick([hz1[0]-30,hz1[1]],0)}
    <text x="${hz0[0]-40}" y="${(hz0[1]+hz1[1])/2}" transform="rotate(-90 ${hz0[0]-40} ${(hz0[1]+hz1[1])/2})" text-anchor="middle">75 см</text></g>`}
const cpo={v:price()};let gqn=0;
function drawCfg(anim){$('#tv').innerHTML=tableSVG();window.DUBcfg={...cfg,k:WD[cfg.w].k};dispatchEvent(new CustomEvent('dub:cfg',{detail:window.DUBcfg}));$('#lv').textContent=cfg.L+' см';$('#wv').textContent=cfg.W+' см';$('#seats').textContent=seats()+' мест';$('#cwn').textContent=cfg.w;$('#ctg').textContent=cfg.w+' · '+cfg.lg;
  ['#cl','#cwd'].forEach(id=>{const r=$(id);r.style.setProperty('--f',((r.value-r.min)/(r.max-r.min)*100)+'%')});
  const to=price();if(reduce||!anim){cpo.v=to;$('#cp').textContent=fmt(to)}else gsap.to(cpo,{v:to,duration:.6,ease:'power3.out',overwrite:true,onUpdate:()=>$('#cp').textContent=fmt(Math.round(cpo.v/10)*10)})}
$('#cl').oninput=e=>{cfg.L=+e.target.value;drawCfg(1)};$('#cwd').oninput=e=>{cfg.W=+e.target.value;drawCfg(1)};
$('#cw').onchange=e=>{cfg.w=e.target.value;drawCfg(1)};$('#clg').onchange=e=>{cfg.lg=e.target.value;drawCfg(1)};
drawCfg(0);
$('#cadd').onclick=()=>{const k=`t${cfg.L}x${cfg.W}${cfg.w}${cfg.lg}`;addQ(k,{n:`Стол под размер ${cfg.L}×${cfg.W} см`,w:`${cfg.w} · ножки: ${cfg.lg.toLowerCase()}`,p:price(),art:$('.cf-v').classList.contains('on3')&&window.DUBsnap?`<img src="${window.DUBsnap()}" alt="" style="object-fit:cover">`:`<svg viewBox="0 0 800 560">${tableSVG('gq'+(++gqn))}</svg>`},$('.cf-v'))};

/* ── каталог ── */
const CAT=['Все','Столы','Стулья','Хранение','Кровати','Полки'];let fc='Все',so='pop';
$('#chips').innerHTML=CAT.map((c,i)=>`<button type="button" data-c="${c}"${i?'':' class="on"'}>${c}<sup>${i?D.filter(d=>d.c===c).length:D.length}</sup></button>`).join('')+'<i class="pill"></i>';
const pill=$('#chips .pill');
const mp=(b,i)=>{const o=b.parentElement.getBoundingClientRect(),q=b.getBoundingClientRect();gsap.to(pill,{x:q.left-o.left,y:q.top-o.top,width:q.width,duration:i||reduce?0:.6,ease:'expo.out'})};
function list(){let L=D.filter(d=>fc==='Все'||d.c===fc);L.sort((a,b)=>so==='lo'?a.p-b.p:so==='hi'?b.p-a.p:so==='new'?(b.nw-a.nw)||b.pop-a.pop:b.pop-a.pop);return L}
function card(d){return `<article class="pr"><div class="im">${art(d.a,d.w,d.n)}${d.nw?'<span class="nw">Новинка</span>':''}</div><div class="bd2"><h3>${d.n}</h3><span class="m"><i style="background-image:url(${WD[d.w].url})"></i>${d.w}</span>
  <div class="ft2"><span class="p">от ${fmt(d.p)}</span><button type="button" class="add" data-a="${d.i}" aria-label="Добавить в запрос КП">+</button></div></div></article>`}
function draw(anim){const g=$('#grid'),go=()=>{g.innerHTML=list().map(card).join('');syncAdd();
    if(anim&&!reduce)gsap.fromTo(g.children,{y:40,opacity:0},{y:0,opacity:1,duration:.8,stagger:.04,ease:'expo.out'});if(anim)ScrollTrigger.refresh()};
  if(anim&&!reduce&&g.children.length)gsap.to(g.children,{y:-16,opacity:0,duration:.25,stagger:.015,ease:'power2.in',onComplete:go});else go()}
draw(0);
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b||b.classList.contains('on'))return;$$('#chips button').forEach(x=>x.classList.toggle('on',x===b));mp(b);fc=b.dataset.c;draw(1)};
$('#so').onchange=e=>{so=e.target.value;draw(1)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.closest('.hot'))return;const d=D[+b.dataset.a];
  if(Q.has('p'+d.i)){kp(true);return}addQ('p'+d.i,{n:d.n,w:d.w,p:d.p,art:art(d.a,d.w)},b.closest('.pr')?.querySelector('.im')||b.closest('figure'))});
$$('[data-cat]').forEach(a=>a.addEventListener('click',()=>{const b=$(`#chips [data-c="${a.dataset.cat}"]`);if(b&&!b.classList.contains('on'))b.click()}));

/* ── интерьеры: перетаскивание ── */
const lt=$('.lk-t');let dx=null,sl=0,moved=0;
lt.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.target.closest('button'))return;dx=e.clientX;sl=lt.scrollLeft;moved=0;lt.classList.add('drag')});
addEventListener('pointermove',e=>{if(dx===null)return;moved=Math.abs(e.clientX-dx);lt.scrollLeft=sl-(e.clientX-dx)});
addEventListener('pointerup',()=>{if(dx===null)return;dx=null;lt.classList.remove('drag')});
$$('.lk-a button').forEach(b=>b.onclick=()=>lt.scrollBy({left:+b.dataset.d*lt.clientWidth*.6,behavior:reduce?'auto':'smooth'}));

/* ── reduced motion ── */
const pl=$('.pl');
if(reduce){pl.classList.add('off');rst.a=80;ra();return}

/* ── прелоадер ── */
Kit.stop();
const PR=rings(22,80);$('.pl svg').innerHTML=`<defs><clipPath id="plc"><circle id="plcc" r="0"/></clipPath></defs><g clip-path="url(#plc)"><circle r="80" fill="#D9B686" opacity=".12"/><g fill="none" stroke="#D9B686">${PR.svg}</g></g>`;
const po={v:0},pn=$('.pl-n b');
gsap.timeline().to(po,{v:1,duration:1.7,ease:'power2.inOut',onUpdate:()=>{$('#plcc').setAttribute('r',po.v*84);pn.textContent=Math.round(1998+po.v*28)}})
 .to('.pl-in',{scale:.9,opacity:0,duration:.5,ease:'power2.in'},'+=.1')
 .fromTo(pl,{clipPath:'inset(0% 0% 0% 0%)'},{clipPath:'inset(0% 0% 100% 0%)',duration:.9,ease:'expo.inOut'},'-=.15')
 .add(()=>{Kit.start();Kit.release();intro()},'-=.55').add(()=>pl.classList.add('off'));

function intro(){
  const s=new SplitText('.hero h1',{type:'lines,words',mask:'lines'});
  gsap.timeline()
   .from(s.words,{yPercent:115,duration:1.3,stagger:.06,ease:'expo.out'},0)
   .from('.hero .ey,.hero p.ld,.h-b,.h-st',{y:30,opacity:0,duration:1.1,stagger:.08,ease:'expo.out'},.35)
   .fromTo('.h-fr',{clipPath:'inset(100% 0% 0% 0% round 999px 999px 28px 28px)'},{clipPath:'inset(0% 0% 0% 0% round 999px 999px 28px 28px)',duration:1.6,ease:'expo.inOut'},.1)
   .from('.h-fr img',{scale:1.35,duration:2.2,ease:'expo.out'},.4)
   .fromTo('.h-rings path',{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.6,stagger:.018,ease:'power2.out'},.2)
   .from('.hot',{scale:0,opacity:0,duration:.8,ease:'back.out(2)'},1.4)
   .from('.h-seal',{scale:0,rotate:-90,duration:1,ease:'back.out(1.6)'},1.2)}

/* ── прокрутка ── */
Kit.ready(()=>{
  gsap.to('.h-rings',{rotate:70,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.h-fr img',{yPercent:10,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

  /* кольца */
  const saw=$('.saw'),sv=$('#rgs');
  const placeSaw=()=>{const r=sv.getBoundingClientRect(),p=sv.parentElement.closest('.rg').getBoundingClientRect();
    Object.assign(saw.style,{left:'0px',width:r.width+'px',top:r.height/2-1+'px'})};
  placeSaw();
  const tl=gsap.timeline({scrollTrigger:{trigger:'.rg',start:'top top',end:()=>'+='+innerHeight*3.4,pin:true,scrub:.6,onRefresh:placeSaw}});
  tl.to(rst,{a:80,duration:7,ease:'none',onUpdate:ra},0)
    .fromTo('#rgs svg',{rotate:-25,scale:.86},{rotate:0,scale:1,duration:7,ease:'none'},0)
    .fromTo(saw,{clipPath:'inset(0 100% 0 0)',opacity:1},{clipPath:'inset(0 0% 0 0)',duration:.9,ease:'power2.inOut'},7.2)
    .to(saw,{opacity:0,duration:.3},8.1)
    .to('#uT',{y:()=>innerWidth<=980?-300:-150,duration:1.6,ease:'power3.inOut'},8.1).to('#uB',{y:()=>innerWidth<=980?300:150,duration:1.6,ease:'power3.inOut'},8.1)
    .to('.rg-l,.rg-r,.rg-bar',{opacity:0,duration:.6},8.1)
    .fromTo('.rg-end',{opacity:0,scale:.92},{opacity:1,scale:1,duration:1,ease:'power2.out'},8.7)
    .to({},{duration:.6});

  /* рубанок, конструктор, каталог */
  gsap.from('.bd',{y:80,rotate:-2,opacity:0,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'.bd',start:'top 88%'}});
  gsap.from('.cf-v,.cf-c',{y:60,opacity:0,duration:1.2,stagger:.12,ease:'expo.out',scrollTrigger:{trigger:'.cf-g',start:'top 85%'}});
  ScrollTrigger.batch('.pr',{start:'top 92%',once:true,onEnter:b=>gsap.from(b,{y:60,opacity:0,duration:1,stagger:.07,ease:'expo.out'})});
  gsap.from('.lk-t figure',{x:160,opacity:0,duration:1.4,stagger:.08,ease:'expo.out',scrollTrigger:{trigger:'.lk-t',start:'top 85%'}});
  $$('.st4 article').forEach((a,i)=>gsap.from(a,{y:50,opacity:0,duration:1.1,delay:i*.08,ease:'expo.out',scrollTrigger:{trigger:'.st4',start:'top 85%'}}));
  gsap.from('.ft-big span',{yPercent:100,duration:1.3,stagger:.05,ease:'expo.out',scrollTrigger:{trigger:'.ft-big',start:'top 98%'}});
  mp($('#chips .on'),1);addEventListener('resize',()=>mp($('#chips .on'),1));
  ScrollTrigger.sort();ScrollTrigger.refresh();
});
})();
