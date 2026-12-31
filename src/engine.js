/* 画面に依存しないゲームの計算。Node でもそのまま動く */
(()=>{
const E=globalThis.FS_ERAS, SC=[1,1.35,1.75,2.2,2.8,3.6,4.6,6,7.7,10,13];
const N={},R={};
const key=(a,b)=>a<b?a+'+'+b:b+'+'+a;
const STAT={食:'food',資:'mat',知:'know',安:'stab',環:'env'};
function fx(s){const o={};for(const m of s.matchAll(/([食資知安環])(-?\d+)/g))o[STAT[m[1]]]=+m[2];return o}
for(const l of globalThis.FS_RAW.trim().split('\n')){
  const [n,k,e,c,t,f,r,d]=l.split('|');
  N[n]={n,k:[...k][0],era:+e,cat:c,tags:[...t],fx:fx(f),rec:r?r.split('/').map(x=>x.split('+')):[],d};
}
for(const l of (globalThis.FS_MORE||'').trim().split('\n')){const [n,r]=l.split('|');if(N[n]&&r)N[n].rec.push(...r.split('/').map(x=>x.split('+')))}
for(const n in N)for(const [a,b] of N[n].rec)R[key(a,b)]=n;

/* AI が作ったノードの登録 */
function addAI(x){ if(!N[x.n]) N[x.n]={...x,rec:[],ai:true}; }
function addAIRecipe(a,b,n){ const k=key(a,b); if(!R[k]&&N[n]){R[k]=n;N[n].rec.push([a,b])} }

const rnd=s=>{s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296};
function fresh(seed,relic,opt={}){
  const s={v:1,seed:seed>>>0||1,era:0,turn:1,year:E[0].y,pop:10,food:22,mat:26,know:4,stab:62,env:92,ap:3,
    own:[...globalThis.FS_BASE],board:Array(E[0].slots).fill(null),sealed:{},tried:{},hints:{},log:[],crisis:null,next:7,over:null,won:false,low:0,relic:null,eraTurn:1,world:opt.world,diff:opt.diff,heir:!!relic};
  if(relic&&N[relic]){ if(!s.own.includes(relic))s.own.push(relic); s.relic=relic; }
  s.seed0=s.seed;globalThis.FS?.X?.init(s);
  note(s,'火を囲む小さな群れが、歩き始めた。','start');
  return s;
}
function note(s,t,k){s.log.push({y:Math.round(s.year),t,k,e:s.era});if(s.log.length>400)s.log.splice(1,1)}

const nb=(i,len)=>{const r=[];if(i%4)r.push(i-1);if(i%4<3&&i+1<len)r.push(i+1);if(i>=4)r.push(i-4);if(i+4<len)r.push(i+4);return r};
function shares(a,b){return N[a]&&N[b]&&N[a].tags.some(t=>N[b].tags.includes(t))}
/* 隣どうしの結びつきの強さ（0＝なし 1＝同じ印 それ以上＝濃い印） */
const bond=(s,a,b)=>{const f=globalThis.FS?.X?.link;return f?f(s,a,b):shares(a,b)?1:0},LINK=.12;
function links(s){const L=[];s.board.forEach((c,i)=>{if(!c)return;for(const j of nb(i,s.board.length))if(j>i&&s.board[j]&&bond(s,c.n,s.board[j].n))L.push([i,j])});return L}
function mult(s,i){const c=s.board[i];if(!c)return 1;let k=0;for(const j of nb(i,s.board.length))if(s.board[j]){const v=bond(s,c.n,s.board[j].n);if(v)k+=v*(globalThis.FS.X?.bond?.(s,c.n,s.board[j].n)||1)}return 1+LINK*k+(c.l||0)*.28+(globalThis.FS.X?.mult(s,c.n,i)||0)}
function nodeFx(n,m=1){const o={},x=N[n];for(const k in x.fx){let v=x.fx[k];if(k!=='stab'&&k!=='env')v*=SC[x.era];if(v>0)v*=m;o[k]=v}return o}
const stale=s=>Math.min(60,Math.max(0,s.turn-s.eraTurn-(globalThis.FS?.X?.calm?.(s)??14)));
function rates(s){
  const t={food:8,mat:1+2.4*SC[s.era]+s.pop*.05,know:1+s.pop*.03,stab:0,env:0},tag={};
  s.board.forEach((c,i)=>{if(!c)return;const m=mult(s,i),f=nodeFx(c.n,m);for(const k in f)t[k]+=f[k];for(const g of N[c.n].tags)tag[g]=(tag[g]||0)+(1+N[c.n].era)*m;for(const g of s.mk?.[c.n]||[])tag[g]=(tag[g]||0)+(1+N[c.n].era)*m*.4});globalThis.FS.X?.pairs?.(s,t,tag);globalThis.FS.X?.fields?.(s,t,tag);
  const lv=globalThis.FS.X?.rates(s,t)||{};t.stab+=lv.stab||0;t.env+=lv.env||0;
  const envT=Math.max(0,Math.min(100,96-Math.min(9,s.era)*4.5+t.env));
  if(s.env<45)t.food*=.7+.3*s.env/45;
  const st=stale(s);t.food*=1-.025*Math.min(8,st);t.stab-=1.3*st; /* 同じ時代に長く留まると、土地がやせ、人々が倦む */
  const stabT=Math.max(0,Math.min(100,54-Math.min(9,s.era)*4.8+t.stab-(s.food<=0?18:0)-(s.env<35?8:0)));
  return {food:t.food,eat:s.pop*(globalThis.FS.X?.eat?.(s)||1),mat:t.mat,know:t.know,stabT,envT,tag};
}
const cost=(s,n)=>s.relic===n?0:Math.round(6.5*SC[N[n].era]*(1+N[n].era*.22)*(1+.24*Math.max(0,N[n].era-2))*(globalThis.FS.perk?.(s,'造り')?.8:1)*(s.early?.[n]&&N[n].era>s.era?1.5:1));

function ruin(s){const f=s.board.map((c,i)=>c?i:-1).filter(i=>i>=0);if(f.length>3){const i=f[Math.floor(rnd(s)*f.length)],n=s.board[i].n;s.board[i]=null;return n}}
const CR={
 疫病:{tags:['医','水'],t:'せきと熱が、家から家へ広がり始めた。',hit:(s,r)=>{s.pop*=1-.3*r}},
 寒波:{tags:['火','動'],t:'夏が来ない。川が凍りはじめた。',hit:(s,r)=>{s.food*=1-.6*r;s.pop*=1-.12*r}},
 襲来:{tags:['兵'],t:'地平線に、見慣れない旗が並んだ。',hit:(s,r)=>{s.mat*=1-.5*r;s.pop*=1-.14*r;s.stab-=14*r;if(r>.6)return ruin(s)}},
 干ばつ:{tags:['水','食'],t:'雨の季節に、一滴も降らない。',hit:(s,r)=>{s.food*=1-.75*r;s.pop*=1-.1*r}},
 反乱:{tags:['信','学'],t:'広場に集まる人の目が、険しくなっている。',hit:(s,r)=>{s.pop*=1-.1*r;s.stab-=10*r;if(r>.45)return ruin(s)}},
 大火:{tags:['水','工'],from:2,to:10,t:'乾いた風の夜、どこかで半鐘が鳴っている。',hit:(s,r)=>{s.mat*=1-.4*r;s.stab-=6*r;if(r>.5)return ruin(s)}},
 蝗害:{tags:['食','医'],from:1,to:7,t:'空の端が、黒くざわめいている。雲ではない。',hit:(s,r)=>{s.food*=1-.7*r;s.pop*=1-.08*r}},
 恐慌:{tags:['商','学'],from:6,to:10,t:'銀行の前に、朝から長い列ができている。',hit:(s,r)=>{s.mat*=1-.6*r;s.stab-=14*r}},
 土砂崩れ:{tags:['信'],env:1,t:'木のない山肌に、ひびが走っている。',hit:(s,r)=>{s.pop*=1-.2*r;s.mat*=1-.3*r}}};
function defence(s,name,q){
  const c=CR[name];let need=(1+s.era)*(2+s.era*.09),p=0;for(const t of c.tags)p+=(q.tag[t]||0);
  if(name==='襲来'){const r=globalThis.FS.X?.raid(s);if(r){p+=need*r.help;need*=r.need}}
  if(name==='反乱')p+=Math.max(0,s.stab-35)/30*need;
  need*=globalThis.FS.X?.need?.(s,name)||1;p+=need*(globalThis.FS.X?.help?.(s,name)||0);
  if(c.env)p=p*.5+Math.max(0,s.env-25)/35*need;
  return {p,need,r:1-Math.min(1,p/need)};
}
function pickCrisis(s,q){
  const o=[];for(const n in CR){if(s.era<(CR[n].from||0)||s.era>(CR[n].to??10)||n===s.lastCr)continue;if(n==='土砂崩れ'&&s.env>=55)continue;if(n==='反乱'&&s.stab>=52)continue;if(n==='襲来'&&s.era===0&&s.turn<12)continue;
    o.push([n,(1+1.5*defence(s,n,q).r)*(globalThis.FS.X?.weight?.(s,n)??1)])}
  let x=rnd(s)*o.reduce((a,b)=>a+b[1],0);for(const [n,w] of o){x-=w;if(x<=0)return n}return o[0][0];
}
/* 史実の時代を追い越した年月は、その年代の細かい刻みで進む */
const stepOf=s=>{let i=s.era;while(i<E.length-1&&E[i+1].y<=s.year)i++;return E[i].step};
function endTurn(s){
  const ev=[];if(s.over)return ev;
  const q=rates(s);
  s.mat+=q.mat;s.know=Math.min(s.know+q.know,Math.max(120*SC[s.era]+80,lore(s)*1.7));
  const net=q.food-q.eat;s.food+=net;
  if(s.food<0){s.pop+=s.food*.35;s.food=0;s.low++;s.stab-=3*Math.min(4,s.low);ev.push({k:'bad',t:s.low>1?'飢えが続き、人々の心が離れていく。':'食料が尽き、人々が去っていく。'})}
  else{s.low=0;if(net>0)s.pop+=net*.18}
  s.food=Math.min(s.food,s.pop*5+20);s.mat=Math.min(s.mat,85*SC[s.era]+60);
  s.stab+=(q.stabT-s.stab)*.3;s.env+=(q.envT-s.env)*.2;
  if(stale(s)===1&&s.won===false)ev.push({k:'stale',t:'土地がやせ、人々が変化を求めている。次の時代を急ごう。'});
  if(s.crisis){
    s.crisis.in--;
    if(s.crisis.in<=0){
      const n=s.crisis.n,d=defence(s,n,q),lost=d.r>.02?CR[n].hit(s,d.r):null;
      if(d.r<=.02){s.stab+=5;s.know+=4*SC[s.era];ev.push({k:'good',t:`${n}を乗り越えた。備えが実を結んだ。`,c:n});note(s,`${n}を乗り越える。`,'good')}
      else{ev.push({k:'bad',t:`${n}に襲われた。被害は${d.r>.66?'甚大':d.r>.33?'大きい':'小さい'}。`+(lost?`「${lost}」が失われた。`:''),c:n});note(s,`${n}に見舞われる。`+(lost?`${lost}が失われた。`:''),'bad')}
      s.crisis=null;s.next=s.turn+3+Math.floor(rnd(s)*3);
    }
  }else if(s.turn>=s.next){const n=pickCrisis(s,q);s.crisis={n,in:3};s.lastCr=n;ev.push({k:'warn',t:CR[n].t,c:n})}
  s.stab=Math.max(0,Math.min(100,s.stab));s.env=Math.max(0,Math.min(100,s.env));
  s.turn++;s.year+=stepOf(s);s.ap=3;s.think=0;globalThis.FS.X?.turn(s,ev);
  if(s.pop<4||s.stab<=2){s.over=s.pop<4?'人が絶え、火が消えた。':'争いの果てに、街は捨てられた。';note(s,s.over,'end')}
  return ev;
}
function combine(s,a,b){
  const k=key(a,b),n=R[k];s.tried[k]=1;
  if(!n)return {r:'miss'};
  if(s.own.includes(n))return {r:'known',n};
  const lk=globalThis.FS.X?.locked?.(s,n);if(lk)return {r:'locked',n,era:lk};
  if(N[n].era>s.era){const f=!s.sealed[n];s.sealed[n]=1;(s.how??={})[n]??=[a,b];return {r:'sealed',n,first:f}}
  (s.how??={})[n]=[a,b];gain(s,n);return {r:'new',n};
}
function gain(s,n){s.own.push(n);globalThis.FS.X?.gained?.(s,n);if(s.far)delete s.far[n];delete s.sealed[n];delete s.hints[n];note(s,`「${n}」が生まれる。`,'inv')}
/* 盤面に置けるもの（v3.0：内政と施設だけ） */
const sited=n=>globalThis.FS?.X?.sited?.(n)??true;
function place(s,i,n){
  if(s.over||i<0||i>=s.board.length||!s.own.includes(n)||!sited(n)||s.board.some(c=>c&&c.n===n))return 'no';
  const c=cost(s,n);if(s.ap<1)return 'ap';if(s.mat<c)return 'mat';
  s.mat-=c;s.ap--;if(s.relic===n)s.relic=null;s.board[i]={n,t:s.turn,c};globalThis.FS.X?.placed?.(s,n);return 'ok';
}
function remove(s,i){const c=s.board[i];if(!c)return;if(c.t===s.turn){s.ap++;s.mat+=c.c;if(!c.c&&cost(s,c.n))s.relic=c.n}s.board[i]=null}
/* 知恵を絞る：知識を使って、この手の行動を1つ増やす。同じ手の中では倍々に重くなる */
const thinkCost=s=>Math.round(14*SC[s.era]*2**(s.think||0));
function think(s){const c=thinkCost(s);if(s.over||s.know<c||(s.think||0)>=3)return false;s.know-=c;s.think=(s.think||0)+1;s.ap++;return true}
function swap(s,i,j){[s.board[i],s.board[j]]=[s.board[j],s.board[i]]}
/* 次の時代へ進むのに要る知識（進んでも減らない） */
const lore=s=>Math.round((s.era?55+Math.max(0,s.era-2)*17:14)*SC[s.era]*(globalThis.FS?.X?.lore?.(s)||1));
const popNeed=s=>Math.round(E[s.era].pop*(s.f3&&s.era>2?.93:1)*(globalThis.FS?.X?.pop?.(s)||1));
function gate(s){
  const e=E[s.era],last=s.era>=9,need=last?1:2;
  const keys=e.keys.map(n=>({n,own:s.own.includes(n),on:s.own.includes(n)})),k=keys.filter(x=>x.on).length;
  const L=[{t:last?`「${e.keys[0]}」を生み出す`:'鍵の発明を2つ生み出す',v:`${Math.min(k,need)}/${need}`,ok:k>=need,keys},
    {t:'人口の規模',v:`${Math.floor(s.pop)}/${popNeed(s)}`,ok:s.pop>=popNeed(s)},{t:'知識の蓄え',v:`${Math.floor(s.know)}/${lore(s)}`,ok:s.know>=lore(s)},{t:'安定',v:`${Math.round(s.stab)}/40`,ok:s.stab>=40}];
  const fg=globalThis.FS.X?.fieldGate?.(s);if(fg)L.splice(1,0,fg);
  if(last)L.push({t:'環境',v:`${Math.round(s.env)}/35`,ok:s.env>=35});
  return {L,ok:L.every(x=>x.ok)};
}
/* 時代が追いついた予言。鍵の発明から先に花開く */
const due=s=>Object.keys(s.sealed).filter(n=>N[n]&&N[n].era<=s.era).sort((a,b)=>E[s.era].keys.includes(b)-E[s.era].keys.includes(a));
function bloom(s,m){const l=due(s).slice(0,m);l.forEach(n=>gain(s,n));return l}
function advance(s){
  if(!gate(s).ok||s.over)return null;
  if(s.era===10){if(!s.won2){s.won2=true;note(s,'新しい大地に、最初の足あとがつく。','era')}return {win:true}}
  if(s.era===9){if(!s.won){s.won=true;s.winYear=s.year;s.winTurn=s.turn;s.winEnv=s.env;note(s,'星の船が、大地を離れた。','era')}return {win:true}}
  s.era++;const gap=E[s.era].y-s.year;if(gap>0)s.year+=gap*.85; /* 新しい技術が世に広まるまでの年月 */s.eraTurn=s.turn;s.stab=Math.min(100,s.stab+8);s.ap=3;
  while(s.board.length<E[s.era].slots)s.board.push(null);
  note(s,`${E[s.era].n}が始まる。`,'era');
  const caught=globalThis.FS.catchUp?.(s)||[],got=bloom(s,3);
  return {caught,got,rest:due(s).length,diff:E[s.era].y-s.year};
}
/* 星の船を打ち上げた後、星間時代へ */
function beyond(s){
  if(!s.won||s.era!==9)return null;s.era=10;s.eraTurn=s.turn;s.year=Math.max(s.year+30,E[10].y);s.stab=Math.min(100,s.stab+15);s.ap=3;while(s.board.length<E[10].slots)s.board.push(null);
  note(s,'星間時代が始まる。','era');globalThis.FS.catchUp?.(s);return bloom(s,3);
}
/* 今すぐ作れる未発見の合成。鍵につながるものを先に */
function ways(s){
  const own=new Set(s.own),out=[];
  for(const n in N)if(!own.has(n)&&N[n].era<=s.era&&!N[n].ai&&!globalThis.FS.X?.locked?.(s,n)){const r=N[n].rec.find(([a,b])=>own.has(a)&&own.has(b));if(r)out.push([n,r])}
  const want=new Set(),q=[...E[s.era].keys,...(globalThis.FS.X?.goals?.(s)||[])].filter(k=>!own.has(k));
  while(q.length){const n=q.pop();if(want.has(n))continue;want.add(n);const rs=N[n].rec.map(r=>r.filter(x=>!own.has(x))).sort((a,b)=>a.length-b.length);if(rs[0])q.push(...rs[0])}
  return out.sort((a,b)=>(want.has(b[0])-want.has(a[0]))||N[a[0]].era-N[b[0]].era).map(x=>({n:x[0],r:x[1],key:want.has(x[0])}));
}
function hint(s){
  const w=ways(s);if(!w.length)return null;
  const cur=w.find(x=>s.hints[x.n]&&s.hints[x.n]<3)||w[0],lv=(s.hints[cur.n]||0)+1,c=Math.round((2+2*lv)*SC[s.era]);
  return {...cur,lv,c};
}
/* 狙った発明の手がかり。lv: 1=謎かけだけ 2=片方 3=両方 */
function riddle(s,n){const own=new Set(s.own),r=N[n].rec.find(([a,b])=>own.has(a)&&own.has(b))||null,lv=Math.max(1,s.hints[n]||1),lk=!!globalThis.FS.X?.locked?.(s,n);return {n,r:lk?null:r,lk,lv,c:Math.round((2+2*(lv+1))*SC[s.era])}}
function buyRiddle(s,n){const q=riddle(s,n);if(!q.r||q.lv>2||s.know<q.c)return false;s.know-=q.c;s.hints[n]=q.lv+1;return true}
function buyHint(s){const h=hint(s);if(!h||s.know<h.c)return null;s.know-=h.c;s.hints[h.n]=h.lv;return h}
function missText(s,a,b){
  const own=new Set(s.own),left=x=>{const o=[];for(const n in N)if(!own.has(n)&&N[n].era<=s.era)for(const r of N[n].rec)if(r.includes(x)&&own.has(r[0])&&own.has(r[1]))o.push(r[0]===x?r[1]:r[0]);return o};
  const CN={自:'自然',技:'技術',生:'生業',社:'社会',文:'文化'},A=left(a),B=left(b);
  if(A.some(x=>N[x].cat===N[b].cat&&x!==b))return `惜しい。「${a}」は、別の〈${CN[N[b].cat]}〉となら結びつく。`;
  if(B.some(x=>N[x].cat===N[a].cat&&x!==a))return `惜しい。「${b}」は、別の〈${CN[N[a].cat]}〉となら結びつく。`;
  if(A.length)return `「${a}」にはまだ可能性がある。相手は〈${CN[N[A[0]].cat]}〉かもしれない。`;
  if(B.length)return `「${b}」にはまだ可能性がある。相手は〈${CN[N[B[0]].cat]}〉かもしれない。`;
  return '今の手持ちでは、どちらからも新しい発明は生まれそうにない。';
}
/* 今の困りごとに照らした、発明 n を枠 i に置く価値 */
function judge(s){
  const q=rates(s),k=SC[s.era],unit=cost(s,E[s.era].keys[0]),gap=q.food-q.eat,grow=popNeed(s)*1.05-q.food;
  const lag=s.turn-s.eraTurn>6&&grow>0,wF=gap<0&&s.food+gap*3<0?5:gap<3||lag?2.6:grow>0?1.5:grow>-.3*q.food?.45:.15,wM=q.mat<unit*1.3?2.2:q.mat>unit*4?.4:1,wK=s.know+q.know*3<lore(s)?1.7:.45,wS=q.stabT<45?2:q.stabT>85?.1:q.stabT>75?.3:1,wE=q.envT<45?2:q.envT>75?.08:.7;
  const cr=s.crisis&&CR[s.crisis.n],short=cr?Math.max(.25,defence(s,s.crisis.n,q).r):0,lean=globalThis.FS.X?.lean?.(s);
  return (n,i,on)=>{const x=nodeFx(n),near=nb(i,s.board.length).reduce((v,j)=>v+(s.board[j]?bond(s,s.board[j].n,n):0),0),pr=globalThis.FS.X?.pairAt?.(s,n,i),y=pr?globalThis.FS.pairFx(pr.n):{};for(const g in y)x[g]=(x[g]||0)+y[g];
    return (lean?lean(n):0)+(x.food||0)/k*wF+(x.mat||0)/k*wM+(x.know||0)/k*wK+(x.stab||0)*wS+(x.env||0)*wE+(globalThis.FS.X?.siteWorth?.(s,n)||0)+(globalThis.FS.X?.kataWorth?.(s,n,i)||0)+(on?(s.board[i].l||0)*4:0)+near*1.5+(globalThis.FS.fits?.(s,n,i)?1.6:0)+(cr&&N[n].tags.some(t=>cr.tags.includes(t))?short*(4+3*N[n].era):0)};
}
/* 枠 i に置く候補を、合う順に並べる。f=絞り込み（鍵・数値名・印） */
function recommend(s,i,f){
  const used=new Set(s.board.filter(Boolean).map(c=>c.n)),keys=E[s.era].keys,stat=['food','mat','know','stab','env'].includes(f),j=judge(s);
  let l=s.own.filter(n=>!used.has(n)&&N[n]&&sited(n));if(f)l=l.filter(n=>f==='施設'?globalThis.FS.isSite?.(n):f==='鍵'?keys.includes(n):stat?N[n].fx[f]>0:(s.mk?.[n]||[]).includes(f)||N[n].tags.includes(f));
  const m=new Map(l.map(n=>[n,stat?nodeFx(n)[f]:j(n,i)]));return l.sort((a,b)=>m.get(b)-m.get(a));
}
/* 盤面が埋まっているとき、外しても惜しくない枠と、代わりに置くとよい発明 */
function swapIdea(s){
  const j=judge(s);
  if(s.board.includes(null)){let b=null;s.board.forEach((c,i)=>{if(c)return;const n=recommend(s,i,'').find(n=>cost(s,n)<=s.mat);if(n){const v=j(n,i);if(!b||v>b.v)b={v,i,n,out:null}}});return b}
  let i=-1,v=1e9;s.board.forEach((c,x)=>{const y=j(c.n,x,true);if(y<v){v=y;i=x}});
  const n=recommend(s,i,'').find(n=>cost(s,n)<=s.mat);return n&&j(n,i)>v+1.5?{i,n,out:s.board[i].n}:null;
}
/* 系譜：実際に使った材料をたどる。path=いちばん長い一本道、all=関わった発明の数 */
function lineage(s,n){
  const own=new Set(s.own),memo={},all=new Set();
  const from=x=>(s.how?.[x])||N[x]?.rec.find(r=>r.every(y=>own.has(y)&&y!==x))||null;
  const go=(x,seen)=>{if(memo[x])return memo[x];const r=seen.has(x)?null:from(x);if(!r)return memo[x]=[x];const t=new Set(seen).add(x);all.add(x);
    const p=r.filter(y=>!t.has(y)).map(y=>go(y,t)).sort((a,b)=>b.length-a.length||(b[0]==='石')-(a[0]==='石'));return memo[x]=[...(p[0]||[]),x]};
  const path=go(n,new Set());return {path,all:all.size};
}
const people=p=>{const v=30*Math.pow(p/10,4.55);return v};
globalThis.FS={E,N,R,SC,CR,key,fresh,note,links,mult,nodeFx,rates,cost,defence,endTurn,combine,gain,place,remove,swap,gate,lore,popNeed,due,bloom,advance,beyond,ways,hint,buyHint,riddle,buyRiddle,missText,recommend,swapIdea,lineage,stale,think,thinkCost,people,shares,stepOf,nb,addAI,addAIRecipe};
})();
