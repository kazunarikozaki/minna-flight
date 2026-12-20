'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const wide=matchMedia('(min-width:900px)'), DEMO=new URLSearchParams(location.search).has('demo');
let D=null, ICON={}, tab='friends', who='', year='', rows=[], sel=null, hue={};
const now=()=>Date.now()/60000;

/* ---- 言葉と計算 ---- */
const AIR={NH:'ANA',JL:'JAL',HD:'エア・ドゥ',BC:'スカイマーク','7G':'スターフライヤー','6J':'ソラシドエア',NU:'日本トランスオーシャン航空',FW:'IBEX',MM:'ピーチ',GK:'ジェットスター・ジャパン',IJ:'スプリング・ジャパン',ZG:'ZIPAIR',NQ:'エアージャパン',OC:'オリエンタルエアブリッジ',JH:'フジドリームエアラインズ',HU:'海南航空',JX:'スターラックス航空',PG:'バンコクエアウェイズ','8B':'トランスヌサ',OS:'オーストリア航空',MH:'マレーシア航空',KE:'大韓航空',AS:'アラスカ航空',AF:'エールフランス',BA:'ブリティッシュ・エアウェイズ',UA:'ユナイテッド航空',MU:'中国東方航空',NZ:'ニュージーランド航空',LH:'ルフトハンザ',IB:'イベリア航空',JQ:'ジェットスター',QR:'カタール航空',TK:'ターキッシュエアラインズ',AY:'フィンエアー',LO:'LOTポーランド航空',TP:'TAPポルトガル航空',CX:'キャセイパシフィック航空',ZH:'深圳航空',SN:'ブリュッセル航空',KQ:'ケニア航空',PW:'プレシジョン・エア',TC:'タンザニア航空',DT:'TAAGアンゴラ航空',SQ:'シンガポール航空',AI:'エア・インディア',QF:'カンタス航空',AA:'アメリカン航空',AK:'エアアジア',D7:'エアアジアX',DL:'デルタ航空',U2:'イージージェット',HV:'トランサヴィア',SK:'スカンジナビア航空',CA:'中国国際航空',HO:'吉祥航空',S7:'S7航空',SU:'アエロフロート',F9:'フロンティア航空',EY:'エティハド航空',DE:'コンドル','7C':'チェジュ航空',OZ:'アシアナ航空',HX:'香港航空',UO:'香港エクスプレス',RS:'エアソウル',MI:'シルクエアー',LJ:'ジンエアー',NW:'ノースウエスト航空',CI:'チャイナエアライン',BR:'エバー航空',TG:'タイ国際航空',VN:'ベトナム航空',VJ:'ベトジェットエア',PR:'フィリピン航空',GA:'ガルーダ・インドネシア航空',EK:'エミレーツ航空',LA:'LATAM航空',AC:'エア・カナダ',WN:'サウスウエスト航空',B6:'ジェットブルー',HA:'ハワイアン航空',KL:'KLMオランダ航空',LX:'スイス',CZ:'中国南方航空',TR:'スクート',FR:'ライアンエアー',TW:'ティーウェイ航空',BX:'エアプサン',ET:'エチオピア航空',MS:'エジプト航空',AM:'アエロメヒコ'};
const code=f=>f.f.split(' ')[0], air=f=>AIR[code(f)]||'';
const wd='日月火水木金土', dd=(d,o=0)=>{const[y,m,n]=d.split('-').map(Number);return new Date(y,m-1,n+o)};
const day=(d,o)=>{const t=dd(d,o),n=new Date(),k=Math.round((t-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);return (k===0?'今日　':k===1?'明日　':'')+`${t.getFullYear()!==n.getFullYear()?t.getFullYear()+'年':''}${t.getMonth()+1}月${t.getDate()}日（${wd[t.getDay()]}）`};
const dur=m=>`${Math.floor(m/60)}時間${m%60?m%60+'分':''}`;
const city=c=>D.airports[c]?.[2]||c, at=c=>D.airports[c].slice(0,2);
const flying=f=>!f.x&&f.s&&f.s<=now()&&f.e>now(), prog=f=>Math.min(1,Math.max(0,(now()-f.s)/(f.e-f.s)));
const left=f=>{if(f.x)return'欠航';if(flying(f))return'飛行中';const t=f.s-now();if(t<0)return'到着';return t<60?`あと${Math.ceil(t)}分`:t<2880?`あと${Math.floor(t/60)}時間`:`あと${Math.floor(t/1440)}日`};
const R=Math.PI/180, vec=([x,y])=>[Math.cos(y*R)*Math.cos(x*R),Math.cos(y*R)*Math.sin(x*R),Math.sin(y*R)];
const ang=(a,b)=>{const p=vec(a),q=vec(b);return Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2])))};
const km=f=>Math.round(ang(at(f.a),at(f.b))*6371);
// 地球の上の最短の道すじ（大圏）
function mid(a,b,t){const w=ang(a,b);if(w<1e-6)return a;const p=vec(a),q=vec(b),s=Math.sin(w),k=Math.sin((1-t)*w)/s,l=Math.sin(t*w)/s,v=p.map((c,i)=>c*k+q[i]*l);return[Math.atan2(v[1],v[0])/R,Math.atan2(v[2],Math.hypot(v[0],v[1]))/R]}
function arc(a,b){const n=Math.max(8,Math.ceil(ang(a,b)/R)),o=[];for(let i=0;i<=n;i++){const p=mid(a,b,i/n);if(o.length){while(p[0]-o.at(-1)[0]>180)p[0]-=360;while(p[0]-o.at(-1)[0]<-180)p[0]+=360}o.push(p)}return o}
const head=(a,b)=>{const[x,y,u,v]=[a[0],a[1],b[0],b[1]].map(q=>q*R);return Math.atan2(Math.sin(u-x)*Math.cos(v),Math.cos(y)*Math.sin(v)-Math.sin(y)*Math.cos(v)*Math.cos(u-x))/R};

/* ---- 部品 ---- */
const PLANE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.500 21v-0h2l4.500-7.500h5a1.500 1.500 0 0 0 0-3h-5L10.500 3h-2l2.300 7.500H6L4.300 8H3l1 4-1 4h1.300L6 13.500h4.800z"/></svg>';
const icon=n=>ICON[n]||ICON[Object.keys(ICON).find(k=>k.startsWith(n+' ')||n.startsWith(k+' '))];
const av=n=>{const i=icon(n);return `<span class="av" style="--r:${n==='自分'?'#e8cf6a':`hsl(${Math.round(hue[n]??50)} 42% 72%)`};--c:hsl(${hue[n]??210} 30% 40%)${i?`;background-image:url(${i});--c:none`:''}">${i?'':esc([...n][0]||'?')}</span>`};
const logo=f=>`<img class="lg" src="https://www.gstatic.com/flights/airline_logos/70px/${encodeURIComponent(code(f))}.png" alt="" loading="lazy" referrerpolicy="no-referrer" data-c="${esc(code(f))}">`;
addEventListener('error',e=>{const t=e.target;if(t.classList?.contains('lg')){const s=document.createElement('span');s.className='lg';s.textContent=t.dataset.c;t.replaceWith(s)}},true);
const plus=o=>o?`<sup>${o>0?'+':'−'}${Math.abs(o)}日</sup>`:'';
const line=f=>{const p=flying(f)?prog(f):null;return `<div class="ln" style="${p===null?'':`--p:${(p*100).toFixed(1)}%`}"><i>${f.e>f.s?dur(f.e-f.s):''}</i>${PLANE}</div>`};
const stat=f=>`<span class="st${flying(f)?' fly':f.x?' bad':''}">${left(f)}</span>`;
const same=f=>tab==='friends'&&D.mine.some(m=>m.f===f.f&&m.d===f.d);
function card(f,i){return `<button class="f${f.x?' x':''}" data-i="${i}"><div class="top">${logo(f)}<span class="n">${esc(f.f)}</span><span class="air">${esc(air(f))}</span>${stat(f)}</div>
<div class="rt"><div><b>${esc(f.a)}</b><small>${esc(city(f.a))}</small><time>${f.t}</time></div>${line(f)}<div><b>${esc(f.b)}</b><small>${esc(city(f.b))}</small><time>${f.u}${plus(f.o)}</time></div></div>
${tab==='friends'?`<div class="pp">${f.w.map(n=>`<span>${av(n)}${esc(n)}</span>`).join('')}${same(f)?'<em>自分も同じ便</em>':''}</div>`:''}</button>`}

/* ---- 一覧・詳細・記録 ---- */
const live=l=>l.filter(f=>f.e>now());
function people(){
  const c={};for(const f of live(D.friends))for(const n of f.w)c[n]=(c[n]||0)+1;
  const names=Object.keys(c).sort((a,b)=>c[b]-c[a]);names.forEach((n,i)=>hue[n]??=(i*137.5+205)%360);
  if(who&&!c[who])who='';
  $('#who').innerHTML=`<button data-w="" aria-pressed="${!who}"><span class="av all"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="8" r="4"/><circle cx="17" cy="9" r="3"/><path d="M1.500 20c0-4 3.200-6.500 7.500-6.500s7.500 2.500 7.500 6.500zM18 20h4.500c0-3.500-2-6-5.500-6 1 1.500 1 3.500 1 6z"/></svg></span><span>全員</span></button>`+names.map(n=>`<button data-w="${esc(n)}" aria-pressed="${who===n}">${av(n)}<span>${esc(n)}</span></button>`).join('');
}
function list(){
  let h='',g='';
  if(tab==='past')return record();
  rows=live(tab==='mine'?D.mine:D.friends).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.s-b.s);
  if(tab==='friends'&&who)rows=rows.filter(f=>f.w.includes(who));
  const up=rows.filter(flying);if(up.length)h+=`<h2>いま空の上</h2>`+up.map(f=>card(f,rows.indexOf(f))).join('');
  rows.forEach((f,i)=>{if(flying(f))return;if(f.d!==g){g=f.d;h+=`<h2>${day(g)}</h2>`}h+=card(f,i)});
  return h||`<p class="none">${tab==='mine'?'これからの便はありません。Flightyに便を足してから更新すると、ここに出ます。':'友達のこれからの便はありません。'}</p>`;
}
function detail(f){
  const past=!f.s,mates=[...new Set([...(f.w||[]).filter(n=>n!=='自分'),...D.friends.filter(g=>g.f===f.f&&g.d===f.d).flatMap(g=>g.w)])],me=f.w?.[0]==='自分'||D.mine.some(m=>m.f===f.f&&m.d===f.d);
  return `<div class="det"><button class="back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>一覧</button>
<div class="top">${logo(f)}<span><span class="n">${esc(f.f)}</span>${esc(air(f))}</span>${past?'':stat(f)}</div>
<div class="board"><div class="rt"><div><b>${esc(f.a)}</b><small>${esc(city(f.a))}</small>${past?'':`<time>${f.t}</time><p>${day(f.d).replace(/^.+　/,'')}</p>`}</div>${past?`<div class="ln">${PLANE}</div>`:line(f)}<div><b>${esc(f.b)}</b><small>${esc(city(f.b))}</small>${past?'':`<time>${f.u}</time><p>${day(f.d,f.o).replace(/^.+　/,'')}</p>`}</div></div></div>
<dl><div><dt>距離</dt><dd>${km(f).toLocaleString()} km</dd></div>${past?`<div><dt>乗った日</dt><dd>${f.d.replaceAll('-','/')}</dd></div>`:`<div><dt>飛行時間</dt><dd>${dur(f.e-f.s)}</dd></div><div><dt>${flying(f)?'到着まで':'出発まで'}</dt><dd>${f.x?'欠航':dur(Math.max(0,Math.round((flying(f)?f.e:f.s)-now())))}</dd></div>`}</dl>
${!past&&(mates.length||me)?`<h2 style="margin-bottom:8px">乗る人</h2>${me?`<div class="ab">${av('自分')}自分</div>`:''}${mates.map(n=>`<button class="ab" data-p="${esc(n)}">${av(n)}${esc(n)}</button>`).join('')}`:''}
${past?'':`<a class="go" target="_blank" rel="noopener noreferrer" href="https://www.flightradar24.com/data/flights/${encodeURIComponent(f.f.replace(' ','').toLowerCase())}">Flightradar24でこの便を見る</a>`}</div>`;
}
function record(){
  const ys={};for(const f of D.past)ys[f.d.slice(0,4)]=(ys[f.d.slice(0,4)]||0)+1;
  rows=D.past.filter(f=>!year||f.d.startsWith(year)).sort((a,b)=>a.d<b.d?1:-1);
  const done=rows.filter(f=>!f.n),tot=done.reduce((s,f)=>s+km(f),0),top=(g,n=5)=>{const c={};for(const f of done)for(const k of[g(f)].flat())c[k]=(c[k]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1])};
  const airs=top(code),ports=top(f=>[f.a,f.b]),rts=top(f=>[f.a,f.b].sort().join(' – ')),mx=Math.max(...Object.values(ys)),yk=Object.keys(ys).sort().slice(-8);
  let h=`<div class="rec"><div class="sum"><b>${rows.length}</b><span>便${year?`（${year}年）`:''}</span></div><p>${tot.toLocaleString()} km、地球${(tot/40030).toFixed(1)}周分。${ports.length}空港、${airs.length}社。</p>
<h2>年ごとの便数</h2><div class="yr${year?'':' any'}">${yk.map(y=>`<button data-y="${y}" aria-pressed="${y===year}" aria-label="${y}年 ${ys[y]}便"><span class="n">${ys[y]}</span><i style="height:${Math.max(3,ys[y]/mx*84)}px"></i>${y}</button>`).join('')}</div>
<h2>よく乗る航空会社</h2>${airs.slice(0,5).map(([c,n])=>`<div class="rk">${logo({f:c+' '})}<span>${esc(AIR[c]||c)}</span><span class="n">${n}</span></div>`).join('')}
<h2>よく使う空港</h2>${ports.slice(0,5).map(([c,n])=>`<div class="rk"><b>${esc(c)}</b><span>${esc(city(c))}</span><span class="n">${n}</span></div>`).join('')}
<h2>よく飛ぶ区間</h2>${rts.slice(0,5).map(([c,n])=>`<div class="rk"><b>${esc(c)}</b><span></span><span class="n">${n}</span></div>`).join('')}</div>`,g='';
  rows.forEach((f,i)=>{const k=f.d.slice(0,7);if(k!==g){g=k;h+=`<h2>${+k.slice(0,4)}年${+k.slice(5)}月</h2>`}h+=`<button class="pf" data-i="${i}">${logo(f)}<span><b>${esc(f.a)} – ${esc(f.b)}</b><small>${esc(city(f.a))} – ${esc(city(f.b))}</small></span><span class="r"><span class="n">${esc(f.f)}</span><br>${dd(f.d).getDate()}日${f.n?`<br>${esc(f.n)}`:''}</span></button>`});
  return h;
}
let keep=0;
function render(top=true){
  if(!D)return;const l=$('#list'),y=l.scrollTop;
  for(const b of $('nav').children)b.setAttribute('aria-pressed',b.dataset.t===tab);
  people();$('#who').hidden=tab!=='friends'||!!sel;
  const h=list();l.innerHTML=sel?detail(sel):h;l.scrollTop=top?0:y;draw();
}
function open(f,fromMap){if(!sel){keep=$('#list').scrollTop;history.pushState({d:1},'')}sel=f;render();if(snap==='peek'||snap==='full'&&!fromMap)setSnap('half');fit([f])}
function close(){if(!sel)return;sel=null;render();$('#list').scrollTop=keep}
addEventListener('popstate',close);
const setTab=t=>{if(sel){sel=null;history.back()}tab=t;year='';render();if(t==='past'&&snap==='peek')setSnap('half');home()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t)};
$('#who').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=$('#who').scrollLeft;who=b.dataset.w;render();$('#who').scrollLeft=x;who?fit(rows.slice(0,12)):home()};
$('#list').onclick=e=>{const t=e.target;
  if(t.closest('.back'))return history.back();
  const p=t.closest('[data-p]');if(p){who=p.dataset.p;tab='friends';sel=null;history.back();render();return fit(rows.slice(0,12))}
  const y=t.closest('[data-y]');if(y){year=year===y.dataset.y?'':y.dataset.y;return render(false)}
  const b=t.closest('[data-i]');if(b)open(rows[b.dataset.i])};

/* ---- シートの上げ下げ ---- */
let snap='half',recenter=()=>{};const sheet=$('#sheet'),H=()=>innerHeight-58,size={peek:()=>126,half:()=>Math.round(H()*.52),full:()=>H()-40};
function setSnap(s){snap=s;sheet.classList.toggle('full',s==='full');document.documentElement.style.setProperty('--h',size[s]()+'px');recenter()}
let T=null;
const begin=(x,y)=>T={x,y,h:sheet.offsetHeight,m:null,l:y,v:0,t:performance.now()};
function moveTo(x,y,e){if(!T||wide.matches)return;const dy=y-T.y,dx=x-T.x;
  if(!T.m){if(Math.abs(dx)>Math.abs(dy)){T.m='side'}else if(dy!==0)T.m=snap!=='full'||T.grab||($('#list').scrollTop<=0&&dy>0)?'drag':'list'}
  if(T.m!=='drag')return;e.cancelable&&e.preventDefault();const t=performance.now();T.v=(y-T.l)/Math.max(1,t-T.t);T.l=y;T.t=t;
  sheet.classList.add('drag');document.documentElement.style.setProperty('--h',Math.max(90,Math.min(size.full(),T.h-dy))+'px')}
function end(){if(!T)return;const t=T;T=null;sheet.classList.remove('drag');if(t.m!=='drag')return;
  const h=sheet.offsetHeight,o=['peek','half','full'];let best=o.reduce((a,b)=>Math.abs(size[b]()-h)<Math.abs(size[a]()-h)?b:a);
  if(Math.abs(t.v)>.5)best=t.v<0?o.find(s=>size[s]()>h)||'full':[...o].reverse().find(s=>size[s]()<h)||'peek';setSnap(best)}
sheet.addEventListener('touchstart',e=>{if(e.touches.length===1){begin(e.touches[0].clientX,e.touches[0].clientY);T.grab=!e.target.closest('#list')}},{passive:true});
sheet.addEventListener('touchmove',e=>moveTo(e.touches[0].clientX,e.touches[0].clientY,e),{passive:false});
for(const t of['touchend','touchcancel'])sheet.addEventListener(t,end);
$('#grab').onclick=()=>setSnap(snap==='half'?'full':'half');
addEventListener('resize',()=>setSnap(snap));setSnap('half');

/* ---- 地図 ---- */
const ja=['coalesce',['get','name:ja'],['get','name:latin'],['get','name']];
const PHOTO={version:8,projection:{type:'globe'},glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 sky:{'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,5,.9,7,0]},
 sources:{sat:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,attribution:'<a href="https://s2maps.eu">Sentinel-2 cloudless 2020 by EOX</a>（Copernicus Sentinel data 2020）'},
  omt:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
 layers:[{id:'bg',type:'background',paint:{'background-color':'#0b1a33'}},{id:'sat',type:'raster',source:'sat',paint:{'raster-brightness-min':.04,'raster-contrast':.04,'raster-saturation':-.25}},
  {id:'road',type:'line',source:'omt','source-layer':'transportation',minzoom:8,filter:['in',['get','class'],['literal',['motorway','trunk','primary']]],paint:{'line-color':'#ffe9b0','line-opacity':.45,'line-width':['interpolate',['linear'],['zoom'],8,.5,14,3]}},
  {id:'rwy',type:'line',source:'omt','source-layer':'aeroway',minzoom:10,filter:['==',['get','class'],'runway'],paint:{'line-color':'#fff','line-opacity':.7,'line-width':['interpolate',['exponential',1.6],['zoom'],10,1,15,18]}},
  {id:'bd',type:'line',source:'omt','source-layer':'boundary',filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],paint:{'line-color':'#fff','line-opacity':.35,'line-width':.8}},
  {id:'apt',type:'symbol',source:'omt','source-layer':'aerodrome_label',minzoom:9,layout:{'text-field':ja,'text-font':['Noto Sans Regular'],'text-size':12},paint:{'text-color':'#ffe680','text-halo-color':'#06101f','text-halo-width':1.4}},
  {id:'city',type:'symbol',source:'omt','source-layer':'place',minzoom:4,filter:['in',['get','class'],['literal',['city','town']]],layout:{'text-field':ja,'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],4,11,10,15],'symbol-sort-key':['get','rank']},paint:{'text-color':'#fff','text-halo-color':'#06101f','text-halo-width':1.3}},
  {id:'ctry',type:'symbol',source:'omt','source-layer':'place',minzoom:1.5,maxzoom:7,filter:['==',['get','class'],'country'],layout:{'text-field':ja,'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],1,10,6,15],'symbol-sort-key':['get','rank']},paint:{'text-color':'#fff','text-opacity':.85,'text-halo-color':'#06101f','text-halo-width':1.3}}]};
let map=null,ready=false,pins=[],mode='photo';
const fc=features=>({type:'FeatureCollection',features}), geo=(type,coordinates,properties={})=>({type:'Feature',properties,geometry:{type,coordinates}});
function plane(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,32);x.beginPath();for(const[a,b]of[[0,-27],[4,-20],[4,-8],[27,7],[27,12],[4,5],[3,18],[10,23],[10,27],[0,24],[-10,27],[-10,23],[-3,18],[-4,5],[-27,12],[-27,7],[-4,-8],[-4,-20]])x.lineTo(a,b);x.closePath();x.lineJoin='round';x.lineWidth=5;x.strokeStyle='#0d1724';x.stroke();x.fillStyle='#ffd500';x.fill();return x.getImageData(0,0,64,64)}
function layers(){
  map.setProjection({type:'globe'});
  if(!map.hasImage('plane'))map.addImage('plane',plane(),{pixelRatio:2});
  for(const s of['rt','ports','sel','air'])if(!map.getSource(s))map.addSource(s,{type:'geojson',data:fc([])});
  const add=l=>map.getLayer(l.id)||map.addLayer(l);
  add({id:'rt-case',type:'line',source:'rt',layout:{'line-cap':'round'},paint:{'line-color':'#06101f','line-opacity':['*',.5,['get','o']],'line-width':['+',2,['get','w']]}});
  add({id:'rt',type:'line',source:'rt',layout:{'line-cap':'round'},paint:{'line-color':['get','c'],'line-opacity':['get','o'],'line-width':['get','w']}});
  add({id:'sel-case',type:'line',source:'sel',layout:{'line-cap':'round'},paint:{'line-color':'#06101f','line-width':8,'line-opacity':.7}});
  add({id:'sel',type:'line',source:'sel',layout:{'line-cap':'round'},paint:{'line-color':'#ffd500','line-width':4}});
  add({id:'ports',type:'circle',source:'ports',paint:{'circle-radius':['case',['get','b'],6,3],'circle-color':['case',['get','b'],'#ffd500','#fff'],'circle-stroke-color':'#06101f','circle-stroke-width':1.5}});
  add({id:'codes',type:'symbol',source:'ports',layout:{'text-field':['get','c'],'text-font':['Noto Sans Bold'],'text-size':['case',['get','b'],17,12],'text-offset':[0,1.1],'text-anchor':'top','symbol-sort-key':['case',['get','b'],0,1]},paint:{'text-color':'#fff','text-halo-color':'#06101f','text-halo-width':2}});
  add({id:'air',type:'symbol',source:'air',layout:{'icon-image':'plane','icon-size':1.1,'icon-rotate':['get','r'],'icon-rotation-alignment':'map','icon-allow-overlap':true}});
  ready=true;draw();
}
function draw(){
  if(!ready||!D)return;
  const out=[],used=new Map(),seen=new Set();
  for(const f of rows){if(!D.airports[f.a]||!D.airports[f.b])continue;const near=tab!=='friends'||who||f.s<now()+2880,n=(tab==='friends'&&who)||f.w?.[0]||'',k=f.a+f.b+n;
    if(seen.has(k))continue;seen.add(k);if(!sel){used.set(f.a,0);used.set(f.b,0)}
    out.push(geo('LineString',arc(at(f.a),at(f.b)),{c:tab==='friends'?`hsl(${Math.round(hue[n]??50)},42%,72%)`:tab==='mine'?'#e8cf6a':'#a9c3da',w:near&&tab!=='past'?2.2:1.1,o:sel?.12:near&&tab!=='past'?.9:.38}))}
  if(sel){used.set(sel.a,1);used.set(sel.b,1)}
  map.getSource('rt').setData(fc(out.reverse()));
  map.getSource('sel').setData(fc(sel?[geo('LineString',arc(at(sel.a),at(sel.b)))]:[]));
  map.getSource('ports').setData(fc([...used].map(([c,b])=>geo('Point',at(c),{c,b:!!b}))));
  const up=(sel?[sel]:tab==='past'?[]:rows).filter(flying),pos=f=>mid(at(f.a),at(f.b),prog(f));
  map.getSource('air').setData(fc(up.map(f=>geo('Point',pos(f),{r:head(pos(f),at(f.b))}))));
  for(const p of pins)p.remove();pins=[];
  if(tab==='past')return;
  const add=(p,f,names,txt,cls,off)=>{const e=document.createElement('button');e.className='pin '+cls;e.setAttribute('aria-label',names.join('、')+' '+f.f);e.innerHTML=`<div class="set">${names.slice(0,3).map(av).join('')}</div><span>${txt}</span>`;e.onclick=v=>{v.stopPropagation();open(f,1)};pins.push(new maplibregl.Marker({element:e,anchor:'bottom',offset:[0,off],opacityWhenCovered:'0'}).setLngLat(p).addTo(map))};
  for(const f of up)add(pos(f),f,f.w,esc(f.f),'air',-16);
  if(!sel){const g=[],put=new Set(up.flatMap(f=>f.w));   // これから24時間の便。1人につき、次に乗る便の空港1か所だけ。近くの空港どうしは1つにまとめる
    for(const f of rows.filter(f=>!f.x&&f.s>now()&&f.s<now()+1440).sort((a,b)=>a.s-b.s)){const who_=f.w.filter(n=>!put.has(n));if(!who_.length)continue;for(const n of who_)put.add(n);
      const k=g.find(l=>ang(at(l.f.a),at(f.a))<.1);k?k.w.push(...who_):g.push({f,w:who_})}
    for(const l of g)add(at(l.f.a),l.f,l.w,left(l.f).replace('あと',''),'',-6)}
}
// 見えている部分の広さから、地球の大きさ（ズーム）を決める
const inset=()=>wide.matches?{left:400,top:0,right:0,bottom:0}:{left:0,right:0,top:70,bottom:58+size[snap==='full'?'half':snap]()};
const room=()=>{const p=inset();return Math.min(innerWidth-p.left-p.right,innerHeight-p.top-p.bottom)};
const zoomFor=(r,lat)=>Math.log2(r*2*Math.PI*Math.cos(lat*R)/512);
// 今の見え方（全体・選んだ便・自分で動かした）を覚えておき、一覧の高さが変わったら真ん中に直す
let view=null;
function fit(l){
  view=()=>fit(l);
  l=l.filter(f=>D.airports[f.a]&&D.airports[f.b]);if(!map||!l.length)return;
  const pts=l.flatMap(f=>[at(f.a),at(f.b),mid(at(f.a),at(f.b),.5)]),v=pts.map(vec).reduce((s,p)=>s.map((c,i)=>c+p[i])),n=Math.hypot(...v);
  const c=n<.2*pts.length?pts.at(-1):[Math.atan2(v[1],v[0])/R,Math.atan2(v[2],Math.hypot(v[0],v[1]))/R];c[1]=Math.max(-65,Math.min(65,c[1]));
  const w=Math.max(.01,...pts.map(p=>ang(c,p))),z=w>1.4?zoomFor(room()*.5,c[1]):zoomFor(room()*.36/Math.sin(w),c[1]);
  map.flyTo({center:c,zoom:Math.min(8.5,z),padding:inset(),duration:900})}
const base=()=>{const p=inset();return zoomFor(wide.matches?.46*room():Math.min(.47*innerWidth,.56*(innerHeight-p.top-p.bottom)),28)};
function home(){view=home;map?.flyTo({center:[138,28],zoom:base(),padding:inset(),bearing:0,pitch:0,duration:900})}
$('#home').onclick=home;
$('#mode').onclick=()=>{mode=mode==='photo'?'map':'photo';ready=false;map.setStyle(mode==='photo'?PHOTO:'https://tiles.openfreemap.org/styles/liberty',{diff:false,transformStyle:(_,s)=>({...s,projection:{type:'globe'},layers:s.layers.map(l=>l.layout?.['text-field']&&/name/.test(JSON.stringify(l.layout['text-field']))?{...l,layout:{...l.layout,'text-field':ja}}:l)})});say(mode==='photo'?'衛星写真':'地図');clearTimeout(say.t);say.t=setTimeout(()=>say(''),1500)};
try{
  map=new maplibregl.Map({container:'map',style:PHOTO,center:[138,28],zoom:base(),maxPitch:60,attributionControl:false,localIdeographFontFamily:'"Zen Kaku Gothic New","Noto Sans CJK JP",sans-serif',fadeDuration:100});
  map.setPadding(inset());map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-left');
  view=home;for(const t of['dragstart','zoomstart','rotatestart'])map.on(t,e=>{if(e.originalEvent)view=null});
  recenter=()=>{if(snap==='full'&&!wide.matches)return;view?view():map.easeTo({padding:inset(),duration:500})};
  map.on('style.load',layers);map.on('click',()=>{if(!wide.matches&&snap==='full')setSnap('half')});map.once('idle',()=>document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
}catch(e){console.error(e)}
setInterval(()=>{if(!D||document.hidden)return;if(snap!=='full'&&!T)render(false);else draw()},60000);

/* ---- ログイン・データ・更新 ---- */
const V='https://www.gstatic.com/firebasejs/13.5.1/';
let F,db,user,busy=null,timer=0,stops=[],last={},leave=()=>{};
const say=t=>$('#msg').textContent=t;
const gate=(t,btn)=>{$('#gate').hidden=!t;$('#why').textContent=t||'';$('#in').hidden=!btn};
const done=t=>{clearTimeout(timer);busy=null;$('#upd').classList.remove('on');say(t);setTimeout(()=>{if($('#msg').textContent===t&&!busy)say('')},7000)};
const fresh=()=>{clearTimeout(timer);timer=setTimeout(()=>done('MacBookから返事がありません。電源とネットを確認してください。'),busy.go?300000:90000)};
const hm=s=>new Date(s*1000).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'});
$('#upd').onclick=()=>{if(busy)return;const on=last.seen&&Date.now()/1000-last.seen<200;
  $('#dinfo').textContent=(D?.updated?`最後の更新は${hm(D.updated)}。`:'')+(last.left!=null&&new Date(last.seen*1000).toDateString()===new Date().toDateString()?`今日はあと${last.left}回。`:'')+(DEMO?'':on?'MacBookにつながっています。':'MacBookが動いていないようです。電源と、start.commandが開いているかを確認してください。');$('#dlg').showModal()};
$('#cl').onclick=()=>$('#dlg').close();$('#dlg').onclick=e=>{if(e.target.id==='dlg')$('#dlg').close();const m=e.target.closest('[data-m]');if(m){$('#dlg').close();ask(m.dataset.m)}};
$('#out').onclick=()=>leave();
async function ask(m){
  if(DEMO)return done('見本なので更新はできません。');
  if(busy||!user)return;if(!navigator.onLine)return done('スマホがネットにつながっていません。');
  busy={id:crypto.randomUUID()};$('#upd').classList.add('on');say('MacBookに依頼しました');fresh();
  try{await F.setDoc(F.doc(db,'app','request'),{id:busy.id,mode:m,at:Math.floor(Date.now()/1000)})}catch(e){done('依頼を送れませんでした。（'+(e.code||e.message)+'）')}
}
function status(s){last=s;if(!busy||s.id!==busy.id)return;
  if(s.running){busy.go=1;say(s.step||'更新中');fresh()}
  else if(s.error)done('更新できませんでした：'+s.error);
  else done(D?`更新しました（追加${D.added||0}・変更${D.changed||0}・削除${D.removed||0}）${D.lost?.length?`。${D.lost.join('、')}は読めなかったので前のままです`:''}`:'更新しました')}
function data(d){D=d;if(sel){const n=[...D.friends,...D.mine].find(f=>f.f===sel.f&&f.d===sel.d&&f.a===sel.a);if(n)sel=n}render(false);gate('')}
const denied=e=>{for(const f of stops)f();stops=[];gate(e.code==='permission-denied'?`${user?.email||'このアカウント'} では見られません。`:'読み込めませんでした。（'+e.code+'）',true)};
async function start(){
  const[{initializeApp},A,S,c]=await Promise.all([import(V+'firebase-app.js'),import(V+'firebase-auth.js'),import(V+'firebase-firestore.js'),fetch('config.json').then(r=>r.json())]);
  F=S;const app=initializeApp(c),auth=A.getAuth(app);
  db=S.initializeFirestore(app,{localCache:S.persistentLocalCache()});   // 最後に見たデータはスマホに残り、電波がなくても一覧は見られる
  $('#in').onclick=async()=>{try{const g=new A.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});await A.signInWithPopup(auth,g)}catch(e){gate('ログインできませんでした。（'+(e.code||e.message)+'）',true)}};
  leave=async()=>{for(const f of stops)f();stops=[];await A.signOut(auth);await S.terminate(db);await S.clearIndexedDbPersistence(db).catch(()=>{});location.reload()};
  const watch=(n,f,bad)=>S.onSnapshot(S.doc(db,'app',n),d=>f(d.exists()?d.data():null,d),bad||(()=>{}));
  A.onAuthStateChanged(auth,u=>{for(const f of stops)f();stops=[];user=u;
    if(!u)return gate('自分のGoogleアカウントでログインしてください。',true);
    gate('データを読み込んでいます…');
    stops=[watch('data',(v,d)=>v?data(JSON.parse(v.json)):!d.metadata.fromCache&&gate('まだデータがありません。MacBookのプログラムを動かすと、ここに出ます。'),denied),
      watch('icons',v=>{if(v){ICON=JSON.parse(v.json);render(false)}}),watch('status',v=>v&&status(v))]});
}
// 見本（?demo）：作りものの便で見た目だけ確かめる。本物のデータは使わない
function demo(){
  const P={HND:[139.78,35.55,'東京/羽田'],CTS:[141.69,42.78,'札幌/新千歳'],ITM:[135.44,34.78,'大阪/伊丹'],OKA:[127.65,26.2,'沖縄/那覇'],LHR:[-.46,51.47,'ロンドン'],SIN:[103.99,1.36,'シンガポール'],HNL:[-157.92,21.32,'ホノルル'],LAX:[-118.41,33.94,'ロサンゼルス'],HEL:[24.96,60.32,'ヘルシンキ'],NRT:[140.39,35.76,'東京/成田'],FUK:[130.45,33.59,'福岡']};
  const n0=Math.floor(now()),z=n=>String(n).padStart(2,'0'),mk=(f,a,b,h,m,w,x)=>{const s=n0+Math.round(h*60),t=new Date(s*6e4),u=new Date((s+m)*6e4),d=q=>`${q.getFullYear()}-${z(q.getMonth()+1)}-${z(q.getDate())}`,c=q=>z(q.getHours())+':'+z(q.getMinutes());return{d:d(t),f,a,b,t:c(t),u:c(u),o:Math.round((dd(d(u))-dd(d(t)))/864e5),s,e:s+m,w,...(x?{x:1}:{})}};
  const fr=[mk('JL 041','HND','LHR',-6,860,['ハル']),mk('NH 053','HND','CTS',-.6,95,['ミナト','ソラ']),mk('NH 467','HND','OKA',3,165,['ソラ']),mk('JL 111','HND','ITM',5,65,['アオイ']),mk('SQ 638','SIN','NRT',8,420,['レン']),mk('AY 062','HEL','HND',20,780,['ユイ']),mk('NH 184','HNL','NRT',26,520,['ミナト']),mk('JL 305','HND','FUK',30,120,['ハル'],1),mk('NH 106','HND','LAX',75,600,['レン','ハル'])];
  data({airports:P,friends:fr,mine:[mk('NH 467','HND','OKA',3,165,['自分']),mk('JL 062','LAX','NRT',300,700,['自分'])],past:[['2026-11-03','NH 053','HND','CTS'],['2026-08-12','NH 184','HND','HNL'],['2026-08-20','NH 183','HNL','HND'],['2025-12-01','JL 111','HND','ITM'],['2025-05-03','SQ 638','SIN','NRT'],['2024-02-11','JL 041','HND','LHR']].map(([d,f,a,b])=>({d,f,a,b})),updated:Math.floor(Date.now()/1000)});
}
DEMO?demo():start().catch(()=>gate('準備できませんでした。ネットの接続を確認して、開き直してください。'));
