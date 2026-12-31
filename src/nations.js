/* 生きている世界。6つの文明が同じ発明の木をたどり、土地を広げ、争い、分かれ、消えていく。
   新しい周の保存 s.w2 にだけ働き、v1 の周（s.w2 なし）は今までの外交と地図のまま動く。
   s.w2={v,rs:乱数,own:[マスの持ち主 -1なし 0自国 k=国の番号],na:[国],wars,first:{発明番号:国},news,hist:[[手,持ち主の並び]],seen:[見たマス],
        act:世界の一手を使った手,req:相手からの話,pres:威信,lord:宗主国,cong:会議の回数,origin:はじまりの気風,...} */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X,TERR=F.TERR,RES=F.RES;
const LIST=Object.keys(N).filter(n=>!N[n].path&&!N[n].dip&&N[n].era<10),ID=new Map(Object.keys(N).map((n,i)=>[n,i])),NAME=Object.keys(N);
/* 気質：好む印、土地の好み、広げる力、攻める気、研究、望み */
const TY={
 農耕の民:{k:'農',tag:['食','水'],land:{流域:2,平原:1.5},grow:1.15,war:.5,sci:.95,pow:.95,d:'急がず、増え、離れない。',want:'飢えない土地',secret:'地下水路',joint:'種子銀行'},
 海の民:{k:'海',tag:['水','商'],land:{coast:1.2},grow:1.05,war:.6,sci:1,pow:.95,sea:1,d:'水平線の向こうを、いつも気にしている。',want:'すべての港',secret:'星の航法',joint:'海底電線'},
 戦の民:{k:'戦',tag:['兵','火'],land:{平原:1,丘陵:1},grow:1,war:1.8,sci:.85,pow:1.2,d:'力のある者とだけ、対等に話す。',want:'並ぶ者のない力',secret:'合成弓',joint:'不戦の誓い'},
 商いの民:{k:'商',tag:['商','工'],land:{gate:2,res:1.2},grow:.95,war:.5,sci:1.05,pow:.85,d:'敵にも客にもなれる相手を、好んで選ぶ。',want:'世界じゅうの市場',secret:'割符',joint:'共通の物差し'},
 学びの民:{k:'学',tag:['学','医'],land:{丘陵:1},grow:.85,war:.4,sci:1.3,pow:.85,d:'答えより先に、問いを贈ってくる。',want:'誰も知らないことを知る',secret:'零',joint:'極地観測'},
 祈りの民:{k:'祈',tag:['信','学'],land:{砂漠:.8,山脈:.6},grow:.95,war:.8,sci:.95,pow:1,d:'同じ歌を知る者を、同胞と呼ぶ。',want:'同じ祈りが届く世界',secret:'聖歌',joint:'友好の祭典'}};
const TN=Object.keys(TY);
for(const t of TN){N[TY[t].secret].dip={k:'秘伝',ty:t};N[TY[t].joint].dip={k:'合作',ty:t}}
for(let i=LIST.length-1;i>=0;i--)if(N[LIST[i]].dip)LIST.splice(i,1);
/* 世界初として年表に残る発明 */
const MILE=['農耕','文字','青銅','車輪','帆船','鉄','貨幣','哲学','紙','火薬','羅針盤','活版印刷','外洋船','科学','蒸気機関','鉄道','電気','種痘','飛行機','抗生物質','原子力','計算機','人工衛星','月面着陸','インターネット','人工知能'];
const INFO=['言葉','文字','地図','街道','活版印刷','電信','電波探知','人工衛星'];
const BASE=['アシュカ','ヴェルナ','タオラン','オルメク','ケムリス','ノルダ','サヴァル','イリオナ','ムワリ','カジャール','ハルシオ','ユルガ'];
const COL=['#c9a227','#b4472f','#3f6fae','#7b4a94','#2f8a6b','#c46a1c','#8a5a3a','#5a6b2f','#a03a6b','#3d8795','#6a5acd','#94733f'];
const rnd=w=>{w.rs=(w.rs*1664525+1013904223)>>>0;return w.rs/4294967296},pick=(w,a)=>a[Math.floor(rnd(w)*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const W=s=>s.w2;
/* 国の持つ発明の集まり。保存は番号の並び */
const setOf=new WeakMap(),has=c=>{let m=setOf.get(c);if(!m||m.n!==c.inv.length){const S=new Set(c.inv.map(i=>NAME[i]));m={n:c.inv.length,S};setOf.set(c,m)}return m.S};
const mine=s=>n=>s.own.includes(n);
const cellsOf=(w,k)=>{const l=[];w.own.forEach((o,i)=>{if(o===k)l.push(i)});return l};
const alive=w=>w.na.map((c,k)=>k).filter(k=>k&&!w.na[k].dead);
const free=w=>alive(w).filter(k=>w.na[k].lord==null);
const nm=(s,k)=>k===0?'わたしたち':W(s).na[k].met?W(s).na[k].n:'まだ見ぬ国';
const R=(w,a,b)=>{const c=w.na[a];return c.r[b]??0},setR=(w,a,b,v)=>{for(const [x,y] of [[a,b],[b,a]])if(x)w.na[x].r[y]=Math.round(clamp((w.na[x].r[y]??0)+v,-100,100)*10)/10};
const warOf=(w,a,b)=>w.wars.find(x=>(x.a===a&&(b==null||x.d===b))||(x.d===a&&(b==null||x.a===b)));
function news(s,t,o={}){const w=W(s);w.news.push({t,y:Math.round(s.year),n:s.turn,k:o.k||'',big:o.big?1:0});if(w.news.length>60)w.news.shift();if(o.big||o.log)F.note(s,t,o.log||'wld')}
function frame(s){const w=W(s),o=w.own.map(x=>x<0?'.':x.toString(36)).join('');if(w.hist.at(-1)?.[1]!==o){w.hist.push([s.turn,o,Math.round(s.year)]);if(w.hist.length>140)w.hist.splice(1,1)}}

/* ---- はじまり ---- */
function nation(w,o){const c={n:'',ty:TN[0],col:COL[(w.na.length)%COL.length],home:0,inv:globalThis.FS_BASE.map(n=>ID.get(n)),era:0,pop:8,vig:.9+rnd(w)*.35,sci:0,r:{},t:0,f:0,c:0,met:false,lord:null,tr:false,ally:false,mem:[],plan:null,born:0,dead:0,cd:0,truce:{},...o};w.na.push(c);return w.na.length-1}
function begin(s){
  const A=F.atlas(s),w=s.w2={v:1,rs:(s.seed0^0x5bd1e995)>>>0||9,own:A.C.map(()=>-1),na:[],wars:[],first:{},news:[],hist:[],seen:[],act:0,req:null,reqAt:5,pres:0,lord:null,cong:0,origin:null,dip:{},cut:[]};
  const nn=[...BASE],ty=[...TN];nation(w,{n:'自国',ty:null,home:A.st[0],col:'#ffd23e',met:true});w.own[A.st[0]]=0;
  const hard=s.world==='群雄の平原';
  A.st.slice(1).forEach(i=>{const n=nn.splice(Math.floor(rnd(w)*nn.length),1)[0],t=ty.splice(Math.floor(rnd(w)*ty.length),1)[0],k=nation(w,{n,ty:t,home:i,t:t==='戦の民'?-12:hard?-10:4});w.own[i]=k});
  for(const a of alive(w))for(const b of alive(w))if(a<b)setR(w,a,b,rnd(w)*30-12-(w.na[a].ty==='戦の民'||w.na[b].ty==='戦の民'?12:0));
  look(s);frame(s);
}
/* ---- 見える範囲：自国のまわりと、斥候が毎手ひとつずつ ---- */
function look(s){
  const w=W(s),A=F.atlas(s),S=new Set(w.seen),h=mine(s);const M=cellsOf(w,0);
  if(h('人工衛星')){w.seen=A.L.slice();}
  else{let ring=new Set(M);const d=1+(h('地図')?1:0)+(w.origin==='狩り'?1:0);for(let k=0;k<d;k++){const nx=new Set();for(const i of ring)for(const j of A.C[i].nb)if(A.C[j].land&&!ring.has(j))nx.add(j);nx.forEach(j=>ring.add(j))}ring.forEach(i=>S.add(i));w.seen=[...S]}
  for(const k of alive(w)){const c=w.na[k];if(!c.met&&cellsOf(w,k).some(i=>w.seen.includes(i))){c.met=true;c.metT=s.turn;(w.meet??=[]).push(k)}}
}
function scout(s){
  const w=W(s),A=F.atlas(s),S=new Set(w.seen),h=mine(s),n=1+(h('馬')?1:0)+(h('羅針盤')?1:0)+(h('外洋船')?1:0)+(h('飛行機')?3:0);
  for(let k=0;k<n;k++){const l=F.frontier(A,[...S].filter(i=>!F.PASS[A.C[i].t]||F.canPass(h,A.C[i].t)||w.own[i]===0),h,w.origin==='水辺'?1:0).filter(x=>!x.block||x.block==='山脈'&&!x.sea);if(!l.length)break;S.add(pick(w,l).i);w.seen=[...S]}
  look(s);
}
/* ---- 国力 ---- */
const power=(s,k)=>{const w=W(s);
  if(k===0){const q=F.rates(s),L=cellsOf(w,0).length;return (5.2+Math.min(14,L)*.6)*(1+s.era*.55)*(1+Math.min(1.45,(q.tag.兵||0)/(4.8*(1+s.era))))*(.55+.45*Math.min(1,s.stab/65))*(s.diff==='過酷'?.88:s.diff==='穏やか'?1.2:1)}
  const c=w.na[k],L=cellsOf(w,k).length,b=[...has(c)].filter(n=>N[n].tags.includes('兵')&&N[n].era>=c.era-3).length;
  return (3+Math.min(16,L)*.9)*(1+c.era*.55)*(1+Math.min(.75,b*.07))*c.vig*TY[c.ty].pow+alive(w).filter(v=>w.na[v].lord===k).length*4};
/* 守りの固さ：〈兵〉の備えは、攻めるより守るほうに効く。攻めようとする国も、これを見てためらう */
const guard=s=>1+(s.f3?Math.min(.15,(F.rates(s).tag.兵||0)/(30*(1+s.era))):Math.min(.7,(F.rates(s).tag.兵||0)/(9*(1+s.era))))+(F.ward?.(s)||0);F.guard=guard;
const landScore=(A,c,i)=>{const x=A.C[i],t=TERR[x.t],y=TY[c.ty].land;return t.food+t.mat*.6+(y[x.t]||0)+(x.coast?y.coast||0:0)+(x.gate?1+(y.gate||0):0)+(x.res?1.3+(y.res||0):0)+(x.oas?1.2:0)};
const reach=(s,k)=>{const w=W(s),A=F.atlas(s),c=w.na[k],h=k?n=>has(c).has(n):mine(s);return F.frontier(A,cellsOf(w,k),h,k?(TY[c.ty].sea||0):w.origin==='水辺'?1:0)};

/* ---- 発明：持っている材料から実際に作る。隣国や交易相手が知る発明は早く伝わる ---- */
function learn(s,k,n,how){const w=W(s),c=w.na[k],i=ID.get(n);if(has(c).has(n))return false;c.inv.push(i);
  if(!(i in w.first)){w.first[i]=k;if(MILE.includes(n)&&how!=='教'){const t=`${nm(s,k)}が、世界で初めて「${n}」を生み出した。`;news(s,t,{k:'first',big:c.met});(w.cut??=[]).push({k:'first',n,by:k})}}
  return true}
function research(s,k,near){
  const w=W(s),c=w.na[k],H=has(c),y=TY[c.ty],e=c.era,o=[];
  for(const n of LIST){const x=N[n];if(H.has(n)||x.era>e||n==='星の船')continue;if(!x.rec.some(r=>H.has(r[0])&&H.has(r[1])))continue;o.push([n,(x.tags.some(t=>t===y.tag[0])?3:x.tags.includes(y.tag[1])?1.8:1)*(E[e].keys.includes(n)?2.2:1)*(near.has(n)?2.4:1)*(x.era<e-1?.4:1)])}
  if(!o.length)return false;let z=rnd(w)*o.reduce((a,b)=>a+b[1],0);for(const [n,p] of o){z-=p;if(z<=0){learn(s,k,n);return true}}return false;
}
function grow(s,k){
  const w=W(s),A=F.atlas(s),c=w.na[k],L=cellsOf(w,k),y=TY[c.ty];if(!L.length)return;
  const cap=L.reduce((a,i)=>a+TERR[A.C[i].t].food+(A.C[i].oas?1.2:0),0)*(1+c.era*.45)*6+4;c.pop+=(cap-c.pop)*.12;c.food=c.pop/cap;
  if(rnd(w)<.09){const L0=L.length;c.vt=clamp(.72+rnd(w)*.75-(L0>10?.14:0)+(L0<=3?.08:0),.6,1.5)}if(c.vt)c.vig+=(c.vt-c.vig)*.14;
  /* 研究。相手より大きく遅れていれば速く、突出していれば遅くなる（追いつける世界にする） */
  const nb=new Set(),near=new Set();for(const i of L)for(const j of A.C[i].nb)if(w.own[j]>0&&w.own[j]!==k)nb.add(w.own[j]);for(const b of nb)if(!warOf(w,k,b))has(w.na[b]).forEach(n=>near.add(n));if(c.tr)s.own.forEach(n=>N[n]&&near.add(n));
  const gap=c.era+c.k9/10-(s.era+Math.min(.9,(s.turn-s.eraTurn)/7)),lead=gap>1.6?.35:gap>.8?.75:gap<-1.6?(s.f3?3:1.7):gap<-.7?(s.f3?1.8:1.25):1;
  c.sci+=(1.62+.075*Math.sqrt(c.pop)+(w.share?.6:0))*y.sci*c.vig*lead*(warOf(w,k)?.75:1)*(s.diff==='過酷'?1.12:s.diff==='穏やか'?.85:1);
  let g=0;while(c.sci>=1&&g++<5){c.sci-=1;if(!research(s,k,near))break}
  const cnt=c.inv.filter(i=>N[NAME[i]].era===c.era).length;c.k9=Math.min(9,cnt);const need=c.era===0?10:9;
  if(c.era<9&&cnt>=need&&s.turn-(c.eraT||0)>=3){c.era++;c.eraT=s.turn;c.k9=0;const top=Math.max(...alive(w).filter(j=>j!==k).map(j=>w.na[j].era),s.era);if(c.era>top)news(s,`${nm(s,k)}が、どこよりも早く${E[c.era].n}に入った。`,{k:'era',big:c.met})}
  /* 領土 */
  const lim=3+c.era*1.15*y.grow;if(L.length<lim&&rnd(w)<.3*c.vig*y.grow){const f=reach(s,k).filter(x=>!x.block&&w.own[x.i]===-1).map(x=>[x.i,landScore(A,c,x.i)-(x.sea||0)*.5+rnd(w)*1.4]).sort((a,b)=>b[1]-a[1])[0];if(f)claim(s,f[0],k)}
}
function claim(s,i,k){const w=W(s);w.own[i]=k;(w.org??={})[i]??=k;if(k===0)look(s)}

/* ---- 国どうしの思惑 ---- */
/* 攻める理由を、状況から言葉にする */
function motive(s,a,b){
  const w=W(s),A=F.atlas(s),c=w.na[a],T=cellsOf(w,b),want=T.find(i=>w.org?.[i]===a&&a);if(want!=null)return {y:'奪われた土地を取り戻す',w:2.2,cell:want};
  const own=new Set(cellsOf(w,a).map(i=>A.C[i].res)),r=Object.keys(RES).find(r=>c.era>=RES[r].era-1&&!own.has(r)&&T.some(i=>A.C[i].res===r));if(r)return {y:`${r}を手に入れる`,w:1.5,cell:T.find(i=>A.C[i].res===r)};
  const g=T.find(i=>A.C[i].gate);if(g!=null&&c.ty==='商いの民')return {y:`要衝${A.C[g].nm}を押さえる`,w:1.3,cell:g};
  if(c.ty==='戦の民')return {y:'力を示す',w:1.4};const f=T.find(i=>A.C[i].riv);if(f!=null)return {y:`${A.C[f].nm}の実りを得る`,w:1,cell:f};return {y:'国境を広げる',w:.8}}
const adj=(s,a)=>{const w=W(s),o=new Map();for(const x of reach(s,a))if(!x.block&&w.own[x.i]>=0&&w.own[x.i]!==a)o.set(w.own[x.i],Math.min(o.get(w.own[x.i])??99,x.sea||0));return o};
function scheme(s,k){
  const w=W(s),c=w.na[k];if(c.lord!=null||warOf(w,k)||c.plan||c.era<1||s.turn<12||w.peace>s.turn)return;
  const pk=power(s,k);let best=null;
  for(const [b,sea] of adj(s,k)){if((c.truce[b]||0)>s.turn)continue;if(b===0&&(s.diff==='穏やか'||c.ally||w.lord!=null))continue;const B=w.na[b];if(b&&B.lord===k)continue;const chief=b&&B.lord!=null?B.lord:b;if(chief===0&&b&&c.ally)continue;
    const rel=b===0?c.t-(c.tr?-25:0):R(w,k,b),pb=power(s,b)*(b===0?guard(s):1)*(b===0&&w.lord==null?1+alive(w).filter(v=>w.na[v].ally&&v!==k).length*.35:1),q=b===0&&s.f3?Math.pow(pk/pb,.55)*1.25:pk/pb,m=motive(s,k,b),v=(q-1.05)*1.6*m.w*TY[c.ty].war-(rel>0?rel/28:rel/80)-sea*.12-(b===0?c.f/70:0)+(b===0?(s.turn<16?-9:0)+(cellsOf(w,0).length<=2?-.9:.5):0);
    if(q>(b===0&&s.f3?.8:.95)&&v+(b===0&&s.f3?.4:0)>(best?.v??.35))best={v:v+(b===0&&s.f3?.4:0),b,m,q}}
  if(best&&rnd(w)<(best.b===0&&s.f3?.13:.05)+Math.min(.16,best.v*.06)){c.plan={to:best.b,in:3+Math.floor(rnd(w)*2),y:best.m.y,cell:best.m.cell??null};if(best.b===0)w.quiet=0}
}
function plans(s,ev){
  const w=W(s);for(const k of free(w)){const c=w.na[k],p=c.plan;if(!p)continue;const b=w.na[p.to];
    const off=p.to&&b.dead||p.to===0&&(c.t>=35||c.ally||w.lord!=null||c.f>=70)||p.to&&(R(w,k,p.to)>45||b.lord===k)||warOf(w,k)||!adj(s,k).has(p.to);
    if(off){c.plan=null;if(c.met)news(s,`${nm(s,k)}は、兵を引いた。`);continue}
    if(--p.in>0)continue;c.plan=null;const lord=p.to&&b.lord!=null&&b.lord!==k?b.lord:null;war(s,k,p.to,p.y);if(p.to===0||lord===0)ev.push({k:'w2',a:'war',i:k,d:p.to})}
}
function war(s,a,d,y){const w=W(s);if(warOf(w,a,d))return;w.wars.push({a,d,t:0,p:0,y,s:s.turn});setR(w,a,d,-45);if(!a||!d){const c=w.na[a||d];c.t=clamp(c.t-35,-100,100);c.tr=false;c.ally=false}
  if(w.na[a].met||w.na[d].met||!a||!d)news(s,`${nm(s,a)}が${nm(s,d)}に攻め込んだ。${y?`${y}ためだという。`:''}`,{k:'war',big:!a||!d||w.na[a].met&&w.na[d].met})}
/* 1手ごとの戦い。勝った側が国境の土地を1つ取る。p>0 は攻め手の優勢 */
/* by が k を攻めるとき、ねらわれやすい国境の土地 */
const front=(s,by,k)=>{const w=W(s),A=F.atlas(s),f=reach(s,by).filter(z=>!z.block&&w.own[z.i]===k);return f.map(z=>[z,-TERR[A.C[z.i].t].def*2-(z.sea?1.5:0)-(w.na[k].home===z.i?3:0)+(w.org?.[z.i]===by?2:0)]).sort((p,q)=>q[1]-p[1])[0]?.[0]||null};
/* 国の装備。戦の初めに決め、その後は「前の戦いで見た相手」に合わせて、2手に1枠だけ替える */
function dress(s,x,k,ctx,foe){const c=W(s).na[k];if(x.nx&&x.nx.k===k){(c.eq??={})[x.nx.z]=x.nx.n;x.nx=null}if(!c.eq||c.eqW!==x.s){c.eq=F.muster(has(c),ctx);c.eqW=x.s}
  else if(x.t%2===0&&!x.nx&&(x.a===0||x.d===0)){const best=F.muster(has(c),ctx,foe),z=['w','g','s'].find(z=>best[z]&&best[z]!==c.eq[z]);if(z)x.plan={k,z,n:best[z]}}return c.eq}
function battle(s,x,ev){
  const w=W(s),A=F.atlas(s);x.t++;
  /* 助太刀の強さは、送り出す側の装備で変わる */
  let am=null;const help=k=>k===0?alive(w).filter(v=>(w.na[v].ally||w.na[v].lord===0)&&v!==x.a&&v!==x.d).reduce((a,v)=>a+power(s,v)*.35,0):alive(w).filter(v=>v!==x.a&&v!==x.d&&(w.na[v].lord===k||R(w,k,v)>=60)).reduce((a,v)=>a+power(s,v)*.25,0)+(w.na[k].lord===0?power(s,0)*.5:0)+(x.aid===k?power(s,0)*.4*(am?.m||1):0)+(x.co&&k&&(x.a===0||x.d===0)?x.co.filter(v=>!w.na[v].dead).reduce((a,v)=>a+power(s,v)*.4,0):0)+(k&&w.na[k].gift>=s.turn?power(s,0)*.2:0);
  const gd=x.d===0?guard(s):1;const tgt=(k,by)=>{const f=reach(s,by).filter(z=>!z.block&&w.own[z.i]===k);if(!f.length)return null;return f.map(z=>[z.i,-TERR[A.C[z.i].t].def*2-(z.sea?1.5:0)-(w.na[k].home===z.i?3:0)+(w.org?.[z.i]===by?2:0)+rnd(w)*1.5]).sort((p,q)=>q[1]-p[1])[0][0]};
  const v3=(!x.a||!x.d)&&s.f3&&F.clash3,front=v3?(F.w2.front(s,x.a,x.d)?.i??null):tgt(x.d,x.a),def=front!=null?TERR[A.C[front].t].def*(w.na[x.d].home===front?(x.d===0?s.f3?1.35:1.7:1.25):1):1.2;
  /* 装備 */
  const ctx={t:front!=null?A.C[front].t:'平原',sea:front!=null&&!!reach(s,x.a).find(z=>z.i===front)?.sea,n:x.t-1,era:Math.max(x.a?w.na[x.a].era:s.era,x.d?w.na[x.d].era:s.era)},mine=(!x.a||!x.d)&&F.eqNow?F.eqNow(s):null;
  let ea,ed,ga,gd2,mf,L3=null,learn3=null;
  if(v3){const fo=x.a||x.d,c3={...ctx,T:F.lanesAt(s,front),def:x.d===0};learn3=F.foeLearn(s,x,fo,c3);L3=F.clash3(s,fo,c3);L3.luck=[0,1,2].map(()=>.9+rnd(w)*.2);const r=L3.r.map((v,i)=>v*L3.luck[i]),m=[...r].sort((a,b)=>a-b)[1],me={...L3.me,m,why:[]},ot={...L3.foe,m:1,why:[]};L3.c=c3;mf=me;ga=x.a===0?me:ot;gd2=x.d===0?me:ot;L3.sw=r}
  else{ea=x.a?dress(s,x,x.a,{...ctx,def:false},x.saw):mine;ed=x.d?dress(s,x,x.d,{...ctx,def:true},x.saw):mine;ga=F.force(ea,ed,{...ctx,def:false},x.a?null:s.mk);gd2=F.force(ed,ea,{...ctx,def:true},x.d?null:s.mk);mf=x.a===0?ga:gd2;if(mine)x.saw={...mine};if(x.plan){x.nx=x.plan;x.plan=null}}
  if(x.aid!=null&&F.eqNow&&x.a&&x.d){const e=F.eqNow(s),of=x.aid===x.d?ea:ed;am=F.force(e,of,{...ctx,def:x.aid===x.d,era:Math.max(ctx.era,s.era)},s.mk)}
  const wd3=v3?.28:.56,ra=1-wd3/2+rnd(w)*wd3,rd=1-wd3/2+rnd(w)*wd3,ha=help(x.a)*ga.help,hd=help(x.d)*gd2.help,soft3=v=>v3?Math.pow(v/power(s,0),.55)*power(s,0):v,pa=soft3(power(s,x.a)+ha)*ra*ga.m*(x.d===0&&x.boost?1/x.boost:1)*(x.a===0&&x.boost?x.boost:1),pd=soft3(power(s,x.d)+hd)*rd*gd2.m*def*gd;
  const win=pa>pd?x.a:x.d,los=win===x.a?x.d:x.a,q=Math.max(pa,pd)/Math.min(pa,pd);let got=null;x.p+=(win===x.a?1:-1)*(q>1.5||L3?.st==='突破'&&win===0&&L3.sw[1]>=1?2:1);
  if(q>(L3?.st==='守る'&&win===0?1.6:1.12)){const i=win===x.a?front:tgt(x.a,x.d);if(i!=null){if(w.na[los].home===i&&(los===0||cellsOf(w,los).length>1&&q<1.6)){}else{got=i}}}
  if(got!=null){const cap=w.na[los].home===got;w.own[got]=win;(w.org??={})[got]??=los;if(win===0||los===0){look(s);F.note(s,`${A.C[got].nm}を${win===0?'手に入れた':'失った'}。`,win===0?'wld':'bad')}
    if(cap&&los!==0){const r=cellsOf(w,los);if(r.length)w.na[los].home=r[0]}}
  if(!x.a||!x.d){const me=x.a===0?x.p:-x.p,p0=s.pop;s.stab-=win===0?.5:3*mf.stab;if(los===0)s.pop*=1-.042*mf.pop;x.last={win,got,q};
    /* 戦況の説明。勝敗が偶然でひっくり返ったときは、そう書く */
    const pr3=L3&&(x.a===0?pa/ra/(pd/rd):pd/rd/(pa/ra))/ga.m/gd2.m,sure=L3?([...L3.r].sort((a,b)=>a-b)[1]*pr3>1)===(win===0):(pa/ra>pd/rd)===(win===x.a),foe=x.a||x.d,ff=x.a===0?gd2:ga,up=[],dn=[],soft=[],ally=x.a===0?ha:hd,fal=x.a===0?hd:ha,pow=power(s,0)/power(s,foe);
    for(const [v,t] of mf.why)(v>0?up:dn).push([Math.abs(v),t+'。']);for(const [v,t] of ff.why)if(v>0)dn.push([v,'敵の'+t.replace('相手の','こちらの')+'。']);
    if(pow>1.35)up.push([.1,'国力で上回っていた。']);else if(pow<.74)dn.push([.1,'国力の差が大きかった。']);
    if(front!=null&&TERR[ctx.t].def>=1.15)(x.d===0?up:dn).push([.07,`${ctx.t}の険しさが、守る側を助けた。`]);if(front!=null&&w.na[x.d].home===front)(x.d===0?up:dn).push([.06,x.d===0?'都を守る人々が、総出で立った。':'相手は、都を守ろうと総出で立った。']);if(ctx.sea)(x.d===0?up:dn).push([.05,'海を越える戦いは、攻める側に重い。']);
    if(ally>power(s,0)*.08)up.push([.08,'盟友の援軍が加わった。']);if(fal>power(s,foe)*.08)dn.push([.08,'相手にも援軍が加わった。']);
    if(L3){const f3=L3.sw.map(v=>v*pr3>=1);x.lanes=f3;if(f3.every(Boolean))s.f3.sweep=1;[0,1,2].forEach(i=>{const p=F.LANE[i]+'：';for(const [v,t] of L3.why[i])(v>0?up:dn).push([Math.abs(v)*(f3[i]===(v>0)?1.2:.6),p+t+'。']);for(const [v,t] of L3.why[3+i])if(v>0)dn.push([v*(f3[i]?.5:1.1),p+'敵の'+t.replace('相手の','こちらの')+'。'])});if(L3.over<.95)dn.push([.5,'兵站が足りず、全体の足が止まった。']);learn3()}
    if(los===0){const cut=.042*(1-mf.pop)*p0,N2=(L3?F.army(s).g.slice(3):[F.eqNow(s).s,F.eqNow(s).g]).filter(n=>n&&(F.GEAR[n].s?.k==='救護'||F.GEAR[n].g?.c.includes('人口')));if(cut>p0*.004&&N2.length)soft.push(`「${N2.join('」「')}」が、失われる人を${Math.round((1-mf.pop)*100)}%減らした。`);if(mf.stab<1)soft.push('人々の動揺が、小さく済んだ。')}
    else if(!L3&&F.eqNow(s).s&&F.GEAR[F.eqNow(s).s].s?.k==='救護')soft.push(`「${F.eqNow(s).s}」は、今回は出番がなかった。敗れたときに人を救う。`);
    const nm0=got!=null?A.C[got].nm:front!=null?A.C[front].nm:'前線',top=(win===0?up:dn).sort((a,b)=>b[0]-a[0]);up.sort((a,b)=>b[0]-a[0]);
    x.rep={n:s.turn,win:win===0,lanes:L3?x.lanes:null,got,sure,h:got!=null?`${nm0}を${win===0?'手に入れた':'失った'}。`:win===0?(x.d===0?`${nm0}を守り切った。`:`${nm0}で押し勝った。`):x.d===0?`${nm0}で押された。`:`${nm0}を攻めきれなかった。`,s:L3?`${x.lanes.filter(Boolean).length}列を取った。`+(sure?(top[0]?.[1]||''):win===0?'運も味方した。':'風向きが悪かった。'):sure?(top[0]?.[1]||'力は互いに近かった。'):win===0?'運も味方した。':'風向きが悪かった。',up:up.slice(0,3).map(x=>x[1]),dn:dn.sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]),soft};
    ev.push({k:'w2',a:'front',i:foe,win:win===0,got,me})}
  if(am){const won=win===x.aid,b=am.why.filter(y=>y[0]>0).sort((p,q)=>q[0]-p[0])[0],bad=am.why.find(y=>y[0]<0);s.pop*=1-(won?.004:.014)*am.pop;s.stab-=(won?.3:1.2)*am.stab;x.am={win:won,got,h:won?`${nm(s,x.aid)}と、前線を守った。`:`${nm(s,x.aid)}の前線が押された。`,s:won?b?b[1]+'。':'':bad?bad[1]+'。':'相手の勢いが勝った。',best:b?.[1].match(/「([^」]+)」/)?.[1]||x.am?.best||null};ev.push({k:'w2',a:'aidf',i:x.aid,win:won})}
  end(s,x,ev);
}
function end(s,x,ev){
  const w=W(s),A=F.atlas(s),la=cellsOf(w,x.a).length,ld=cellsOf(w,x.d).length,n=k=>nm(s,k),drop=()=>{w.wars=w.wars.filter(z=>z!==x);for(const [p,q] of [[x.a,x.d],[x.d,x.a]])if(p)w.na[p].truce[q]=s.turn+12;w.calm=s.turn+3};
  /* 自国が敗れるときは滅びず、属国になって続く */
  if(!x.a||!x.d){const foe=x.a||x.d,me=x.a===0?x.p:-x.p,L=x.a===0?la:ld;
    if(L===0||me<=-6||L===1&&me<=-5){if(L===0)w.own[w.na[0].home]=0;drop();w.lord=foe;w.lordT=s.turn;s.stab=Math.max(s.stab,32);F.note(s,`${n(foe)}に敗れ、その属国となる。`,'bad');news(s,`わたしたちは、${n(foe)}の属国になった。`,{k:'war'});ev.push({k:'w2',a:'fall',i:foe});return}
    if((x.a===0?ld:la)===0){drop();perish(s,foe,0);ev.push({k:'w2',a:'conquer',i:foe});return}
    if(me>=5&&!x.won){x.won=1;ev.push({k:'w2',a:'upper',i:foe})}
    if(x.t>=9){drop();news(s,`${n(foe)}との長い戦いが、疲れはてて終わった。`,{k:'war',big:1})}return}
  if(!ld||!la){const l=ld?x.a:x.d,v=ld?x.d:x.a;drop();perish(s,l,v);return}
  if(x.t>=4&&(Math.abs(x.p)>=4||rnd(w)<.3)){const v=x.p>0?x.a:x.d,l=x.p>0?x.d:x.a,c=w.na[l];drop();setR(w,v,l,-8);
    if(Math.abs(x.p)>=4&&cellsOf(w,l).length<=4&&w.na[v].ty!=='戦の民'){c.lord=v;c.lordT=s.turn;for(const u of alive(w))if(w.na[u].lord===l)w.na[u].lord=v;news(s,`${n(l)}は、${n(v)}の属国になった。`,{k:'war',big:c.met})}
    else if(c.met||w.na[v].met)news(s,`${n(v)}と${n(l)}が和を結んだ。`)}
}
function perish(s,l,v){const w=W(s),A=F.atlas(s),c=w.na[l];if(c.dead)return;c.dead=s.turn;c.deadY=Math.round(s.year);c.plan=null;c.tr=c.ally=false;w.wars=w.wars.filter(x=>x.a!==l&&x.d!==l);for(const u of alive(w))if(w.na[u].lord===l)w.na[u].lord=null;(w.ruin??=[]).push({i:c.home,n:c.n,y:Math.round(s.year)});for(const i of cellsOf(w,l))w.own[i]=v??-1;if(w.lord===l)w.lord=null;if(c.met||v===0)news(s,`${c.n}が滅びた。${A.C[c.home].nm}に、遺跡だけが残った。`,{k:'fall',big:1})}
/* ---- 盛衰：分裂、独立、再興、統合 ---- */
function tides(s,ev){
  const w=W(s),A=F.atlas(s);if(w.na.length>22)return;
  for(const k of alive(w)){const c=w.na[k],L=cellsOf(w,k);
    if(!L.length){perish(s,k,null);continue}
    if(c.lord!=null){const v=c.lord,q=power(s,k)/Math.max(1,power(s,v)+(v?0:c.t/20));if(s.turn-(c.lordT||0)>7&&q>.42&&rnd(w)<(v===0?(c.t<20?.06:0):.1)){c.lord=null;setR(w,k,v,-10);if(v===0){c.t-=8;ev.push({k:'w2',a:'leave',i:k})}news(s,`${nm(s,k)}が、${nm(s,v)}からの独立を宣言した。`,{k:'free',big:c.met})}continue}
    if(L.length>=7&&c.vig<.92&&rnd(w)<.07+(L.length-7)*.014){ /* 分裂 */
      const h=A.C[c.home],far=[...L].sort((a,b)=>Math.hypot(A.C[b].x-h.x,A.C[b].y-h.y)-Math.hypot(A.C[a].x-h.x,A.C[a].y-h.y)),s0=far[0],q=[s0],S=new Set([s0]);while(q.length&&S.size<Math.floor(L.length*.45)){const a=q.shift();for(const j of A.C[a].nb)if(w.own[j]===k&&j!==c.home&&!S.has(j)&&S.size<L.length*.45){S.add(j);q.push(j)}}
      const n=(s.year>-800?pick(w,['新','東','西','自由']):'')+(s.year>-800&&rnd(w)<.5?c.n:F.mkName('rb'+w.rs,3)),id=nation(w,{n:n.length>7?F.mkName('rc'+w.rs,3):n,ty:rnd(w)<.5?c.ty:pick(w,TN),home:s0,inv:[...c.inv],era:c.era,eraT:s.turn,pop:c.pop*.4,vig:1.15,born:s.turn,met:c.met,t:Math.round(c.t*.3)});
      S.forEach(i=>{w.own[i]=id;(w.org??={})[i]=id});c.vig=1;c.vt=1.05;setR(w,k,id,-35);news(s,`${nm(s,k)}で内乱が起き、「${w.na[id].n}」が分かれた。`,{k:'split',big:c.met});continue}
    /* 海の向こうの開拓地は、近世から独り立ちすることがある */
    if(c.era>=6){const g=A.C[c.home].g,o=L.filter(i=>A.C[i].g!==g);if(o.length>=2&&rnd(w)<.09){const id=nation(w,{n:F.mkName('col'+w.rs,3),ty:pick(w,TN),home:o[0],inv:[...c.inv],era:c.era,eraT:s.turn,pop:c.pop*.3,vig:1.25,born:s.turn,met:c.met,t:5});o.forEach(i=>{w.own[i]=id;(w.org??={})[i]=id});setR(w,k,id,-15);news(s,`${nm(s,k)}の海外の開拓地が、「${w.na[id].n}」として独立した。`,{k:'free',big:c.met})}}
  }
  /* 滅びた国の再興：支配する国が弱ると、もとの民が立ち上がる */
  for(let k=1;k<w.na.length;k++){const c=w.na[k];if(!c.dead||s.turn-c.dead<6)continue;const l=Object.keys(w.org||{}).map(Number).filter(i=>w.org[i]===k&&w.own[i]>=0&&w.own[i]!==k);if(!l.length)continue;const o=w.own[l[0]],weak=o===0?s.stab<38:w.na[o].vig<.95;if(!weak||cellsOf(w,o).length<4||rnd(w)>.14)continue;const g=l.filter(i=>w.own[i]===o&&i!==w.na[o].home).slice(0,3);if(!g.length)continue;
    c.dead=0;c.home=g[0];c.lord=null;c.vig=1.3;c.vt=1.2;c.born=s.turn;c.inv=o===0?s.own.map(n=>ID.get(n)).filter(i=>i!=null&&!N[NAME[i]].ai&&!N[NAME[i]].path&&!N[NAME[i]].dip&&N[NAME[i]].era<=s.era):[...w.na[o].inv];c.era=o===0?s.era:w.na[o].era;c.eraT=s.turn;c.pop=20;g.forEach(i=>w.own[i]=k);if(o===0){c.t=Math.min(c.t,-20);ev.push({k:'w2',a:'rise',i:k})}news(s,`${Math.max(1,Math.round((s.year-c.deadY)/10)*10)}年ぶりに、${c.n}が再び国を名乗った。`,{k:'free',big:1});break}
  /* 仲のよい小国どうしの統合 */
  const fr=free(w);for(const a of fr)for(const b of fr)if(a<b&&w.na[a].era>=4&&R(w,a,b)>=28&&cellsOf(w,a).length+cellsOf(w,b).length<=9&&adj(s,a).has(b)&&!w.na[a].ally&&!w.na[b].ally&&rnd(w)<.05&&fr.length>3){const [x,y]=cellsOf(w,a).length>=cellsOf(w,b).length?[a,b]:[b,a],A1=w.na[x],B1=w.na[y];news(s,`${A1.n}と${B1.n}が、ひとつの国になった。`,{k:'merge',big:A1.met||B1.met});for(const i of cellsOf(w,y))w.own[i]=x;for(const i of B1.inv)if(!A1.inv.includes(i))A1.inv.push(i);B1.dead=s.turn;B1.deadY=Math.round(s.year);B1.tr=B1.ally=false;B1.plan=null;for(const u of alive(w))if(w.na[u].lord===y)w.na[u].lord=x;A1.vig=1.2;return}
}
function drift(s){
  const w=W(s),l=alive(w);for(const a of l){const c=w.na[a],b=TY[c.ty].war>1?-6:3;c.t+=Math.sign(b+(c.ally?35:0)+(c.tr?16:0)-c.t)*Math.min(.55,Math.abs(b+(c.ally?35:0)+(c.tr?16:0)-c.t));
    const q=power(s,0)/power(s,a);c.f+=((q>1.7?34:q>1.25?14:0)-c.f)*.06;const p=F.path(s);if(p==='商業')c.t+=.3;if(p==='城塞')c.t-=.2;
    if(c.tr&&(w.wars.some(x=>x.a===a&&!x.d||x.d===a&&!x.a)||c.t<-15)){c.tr=false;(w.cut??=[]).push({k:'route',by:a});news(s,`${nm(s,a)}との交易路が途絶えた。`,{k:'war',big:1})}
    if(c.ally&&c.t<20){c.ally=false;news(s,`${nm(s,a)}との盟約が解けた。`,{k:'war',big:1})}
    for(const d of l)if(a<d){const near=cellsOf(w,a).some(i=>F.atlas(s).C[i].nb.some(j=>w.own[j]===d));setR(w,a,d,(near?-.35:.1)+(TY[c.ty].tag[0]===TY[w.na[d].ty].tag[0]?.4:0)+(rnd(w)-.48)*1.2)}
    c.t=clamp(c.t,-100,100);c.f=clamp(c.f,0,100);c.c=clamp(c.c,0,100)}
}

/* ---- 自国：拓く、土地の実り、資源 ---- */
F.w2Act=s=>W(s).act!==s.turn;
F.settleable=s=>{const w=W(s);return reach(s,0).map(x=>({...x,own:w.own[x.i],seen:w.seen.includes(x.i)}))};
F.settle2Cost=s=>Math.round(5*SC[s.era]*(1+s.era*.16)*(1+.1*(cellsOf(W(s),0).length-1)));
F.settle2=(s,i)=>{const w=W(s),x=F.settleable(s).find(x=>x.i===i);if(s.over||!x||x.block||x.own!==-1)return 'no';if(!F.w2Act(s))return 'ap';const c=F.settle2Cost(s);if(s.mat<c)return 'mat';s.mat-=c;w.act=s.turn;claim(s,i,0);const A=F.atlas(s).C[i];F.note(s,`${A.nm}を拓く。${A.res&&s.era>=RES[A.res].era-1?`${A.res}が見つかった。`:''}`,'map');frame(s);return 'ok'};
F.cellGain=(s,i)=>{const c=F.atlas(s).C[i],t=TERR[c.t],k=SC[s.era]*.27,p=F.path(s),g={food:(t.food+(c.oas?1.4:0))*k,mat:t.mat*k*.8};if(c.gate)g.mat+=1.6*k;if(p==='海洋'&&c.coast)g.food+=.9*k;if(p==='農業'&&(c.riv||c.t==='平原'))g.food+=.8*k;if(p==='城塞'&&(c.t==='丘陵'||c.t==='山脈'))g.mat+=1*k;if(p==='商業'&&(c.gate||c.res))g.mat+=1*k;return g};
/* 資源の出どころ。own=自国の土地  国の番号=交易で届く */
F.supply=s=>{const w=W(s),A=F.atlas(s),o={};for(const i of cellsOf(w,0)){const r=A.C[i].res;if(r)o[r]='own'}for(const k of alive(w)){const c=w.na[k];if(c.tr||c.lord===0)for(const i of cellsOf(w,k)){const r=A.C[i].res;if(r&&!o[r])o[r]=k}}return o};
const resMul=(s,n)=>{let m=0;const x=N[n];w2sup(s);for(const r in RES){const q=RES[r];if(s.era<q.era||x.era<q.era-1||!x.tags.some(t=>q.tag.includes(t)))continue;m+=supC.o[r]?.1:s.own.includes(q.sub)?0:-.08}return m};
let supC={};function w2sup(s){const w=W(s),k=s.seed0+'|'+s.turn+'|'+w.own.join('')+w.na.map(c=>+c.tr+(c.lord===0?2:0)).join('');if(supC.k!==k)supC={k,o:F.supply(s)}}

/* ---- はじまりの気風：旧石器時代に何を先に見つけ、何を暮らしの中心に置いたか ---- */
const ORIGIN={狩り:{set:['槍','狩猟','弓','罠','犬','獣','太鼓','石器'],tag:{兵:.12},d:'獣を追って歩いた人々。遠くまで見通す。',h:'〈兵〉+12%、見える範囲が広い'},火:{set:['焚き火','洞窟','壁画','粘土','毛皮','踊り','精霊信仰'],tag:{火:.12,工:.08},d:'火のまわりで物語った人々。手を動かすことを好む。',h:'〈火〉+12%、〈工〉+8%'},採集:{set:['採集','種','薬草','蜂蜜','縄','埋葬','森'],tag:{食:.08,医:.1},env:4,d:'森と話した人々。取りすぎないことを知っている。',h:'〈食〉+8%、〈医〉+10%、環境+4'},水辺:{set:['漁労','丸木舟','貝塚','川','笛'],tag:{水:.14},d:'水ぎわに暮らした人々。向こう岸をいつも見ていた。',h:'〈水〉+14%、舟がひとつ遠くまで届く'}};
F.ORIGIN=ORIGIN;
F.originNow=s=>{const v={};for(const k in ORIGIN){const S=ORIGIN[k].set;let a=0;s.own.forEach((n,i)=>{const j=S.indexOf(n);if(j>=0&&N[n].era===0)a+=1/(1+Math.max(0,i-6)*.12)});for(const c of F.active?F.active(s):s.board)if(c&&S.includes(c.n))a+=.8*Math.min(1,(c.w??1)*2);v[k]=a/Math.sqrt(S.length)*({狩り:1.55,火:.86,水辺:1.05}[k]||.95)}return Object.keys(v).sort((a,b)=>v[b]-v[a])[0]};

/* 都のある土地がくれる得手 */
const GIFT={平原:['動','見渡すかぎりの道'],流域:['食','大河の土'],森林:['工','尽きない木'],丘陵:['兵','見張りのきく丘'],砂漠:['商','隊商の休む泉'],雪原:['火','絶やせない火'],山脈:['兵','岩の壁']};
F.homeGift=s=>{const c=F.atlas(s).C[W(s).na[0].home],isl=F.atlas(s).G[c.g].length<=4,g=isl||c.coast&&c.t!=='流域'?['水','潮の満ち引き']:GIFT[c.t];return {tag:g[0],d:g[1],c}};

/* ---- 情報の精度 0〜3 ---- */
F.intel=(s,k)=>{const n=INFO.filter(x=>s.own.includes(x)).length,c=k!=null&&W(s).na[k];return Math.min(3,Math.floor(n/2.4)+(c&&(c.ally||c.tr||c.lord===0)?1:0))};
F.threats=s=>{const w=W(s),A=F.atlas(s),o=[];for(const k of free(w)){const c=w.na[k],p=c.plan;if(!p)continue;const v=F.intel(s,k),me=p.to===0||w.na[p.to].lord===0;if(!c.met&&!me)continue;const t=nm(s,p.to),h=A.C[w.na[0].home],q=A.C[c.home],dir=Math.abs(q.x-h.x)>Math.abs(q.y-h.y)?(q.x>h.x?'東':'西'):(q.y>h.y?'南':'北');
  o.push({k,me,lv:v,t:v===0?`${dir}のほうで、不穏な動きがある。`:v===1?`${c.n}が兵を集めている。`:v===2?`${c.n}が、${t}への侵攻を準備している。`:`${c.n}は${p.in}手後に${t}へ攻め込む見込み。${p.y}ためだという。`})}return o.sort((a,b)=>b.me-a.me)};

/* ---- 世界初 ---- */
F.claimFirsts=s=>{const w=W(s);if(!w)return [];const o=[];for(const n of s.own){const i=ID.get(n);if(i==null||N[n].ai||i in w.first)continue;w.first[i]=0;if(MILE.includes(n)){o.push(n);w.pres+=3;s.stab=Math.min(100,s.stab+2);s.know+=5*SC[s.era];for(const k of alive(w))if(w.na[k].met){w.na[k].t+=2;w.na[k].f+=2}F.note(s,`世界で初めて「${n}」を生み出す。`,'first')}}w.pres=Math.round(w.pres*10)/10;return o};
F.MILE=MILE;F.milesOf=s=>{const w=W(s);return MILE.map(n=>({n,by:w.first[ID.get(n)]??null,mine:s.own.includes(n)}))};
/* 面識のある国がもう知っている発明は、合成のとき最初から手がかりが出る */
F.knownAbroad=(s,n)=>{const w=W(s);return !!w&&alive(w).some(k=>w.na[k].met&&has(w.na[k]).has(n))};

/* ---- 計算への割り込み ---- */
const adv=F.advance;F.advance=s=>{const x=adv(s);if(x&&s.w2&&!s.w2.origin&&s.era>=1){s.w2.origin=F.originNow(s);F.note(s,`${s.w2.origin}を重んじる人々として、歩み出す。`,'path')}return x};
const old={init:X.init,mult:X.mult,rates:X.rates,locked:X.locked,goals:X.goals,turn:X.turn,weight:X.weight};
X.init=s=>{old.init(s);s.civs=[];begin(s)};
X.locked=(s,n)=>N[n].dip?(s.w2?.dip[n]?0:'dip'):old.locked(s,n);
X.goals=s=>[...old.goals(s),...Object.keys(s.w2?.dip||{}).filter(n=>N[n].era<=s.era)];
X.weight=(s,n)=>s.w2&&n==='襲来'?0:old.weight(s,n);
X.mult=(s,n,i)=>{let m=old.mult(s,n,i);const w=W(s);if(!w)return m;const o=ORIGIN[w.origin]?.tag;if(o)for(const t of N[n].tags)m+=o[t]||0;const h=F.homeGift(s);if(N[n].tags.includes(h.tag))m+=.1;return m+resMul(s,n)};
const mg=F.mapGain;F.mapGain=s=>{const w=W(s);if(!w)return mg(s);const g={food:0,mat:0,know:0,stab:0,env:0};for(const i of cellsOf(w,0)){if(i===w.na[0].home)continue;const x=F.cellGain(s,i);g.food+=x.food;g.mat+=x.mat}return g};
X.rates=(s,t)=>{const l={...old.rates(s,t)},w=W(s);if(!w)return l;const k=SC[s.era],p=F.path(s);let n=0;for(const a of alive(w)){const c=w.na[a];if(c.tr){n++;t.mat+=1.3*k*(p==='海洋'?1.5:1)/(1+n*.18);t.food+=.8*k/(1+n*.18)}else if(c.lord===0)t.mat+=.8*k}
  if(w.origin)l.env=(l.env||0)+(ORIGIN[w.origin].env||0);if(w.wars.some(x=>!x.a||!x.d)){t.food*=.94;l.stab=(l.stab||0)-5}if(w.lord!=null){t.mat*=.86;t.know*=.94;l.stab=(l.stab||0)-3}if(w.env>s.turn)l.env=(l.env||0)+8;return l};
/* 世界が動く時間をとる：次の時代に要る蓄えと人口を増やし、停滞の始まりも遅らせる */
const lr=X.lore,pp=X.pop,cl=X.calm;X.lore=s=>lr(s)*(s.w2&&s.era?1.4:1);X.pop=s=>pp(s)*(s.w2&&s.era?1.36:1);X.calm=s=>cl(s)+(s.w2?4:0);
/* おすすめも、土地の得手と気風に少し寄せる */
const ln=X.lean;X.lean=s=>{const p=ln(s),w=W(s);if(!w)return p;const h=F.homeGift(s).tag,o=ORIGIN[w.origin]?.tag||{},war=w.wars.some(x=>!x.a||!x.d)||w.na.some((c,k)=>k&&c.plan?.to===0&&F.intel(s,k)>=1);return n=>{const t=N[n].tags;return (p?p(n):0)+(t.includes(h)?2.2:0)+(t.some(x=>o[x])?1.6:0)+(war&&t.includes('兵')?6:0)+(N[n].dip?5:0)}};
X.turn=(s,ev)=>{old.turn(s,ev);const w=W(s);if(!w)return;
  if(!w.origin&&s.era>=1){w.origin=F.originNow(s);F.note(s,`${w.origin}を重んじる人々として、歩み出す。`,'path')}
  scout(s);drift(s);if(s.era>=9)w.netT=F.netReady?.(s)?(w.netT||0)+1:0;for(const k of alive(w)){w.na[k].k9??=0;grow(s,k)}for(const k of free(w))scheme(s,k);plans(s,ev);for(const x of [...w.wars])if(w.wars.includes(x))battle(s,x,ev);tides(s,ev);
  F.claimFirsts(s);F.talkTurn?.(s,ev);frame(s);
  for(const k of w.meet||[])ev.push({k:'w2',a:'meet',i:k});w.meet=[];s.stab=clamp(s.stab,0,100);
  if(s.stab<=2&&!s.over){s.over='争いの果てに、街は捨てられた。';F.note(s,s.over,'end')}
  const n=F.checkEnd(s);if(n&&!ev.some(e=>e.k==='end'))ev.push({k:'end',n})};
Object.assign(F,{TY,w2:{front,cellsOf,alive,free,power,reach,adj,war,warOf,news,R,setR,has,learn,perish,claim,nm,rnd,pick,clamp,ID,NAME,frame,look,nation,LIST}});
})();
