/* 装備・対話の返事・種類ごとの使いどころ（v2.2）の検査。 node tests/arms.js 回数 */
const {play,F,V,av,pct}=require('./nations.js');const {N,E}=F,assert=require('assert'),RUNS=+process.argv[2]||20;
/* --- 規則 --- */
for(const n in N){const k=F.kind(n);assert(k||!N[n].tags.length,'種類が無い '+n)}
for(const n in F.GEAR){assert(N[n],n);for(const z in F.GEAR[n])assert(F.GEAR[n][z].d,'ひとこと '+n)}
for(const z of ['w','g','s'])for(let e=1;e<=9;e++)assert(Object.keys(F.GEAR).filter(n=>F.GEAR[n][z]&&N[n].era<=e&&N[n].era>=e-2).length>=1,`${e}時代の${z}`);
{const c={t:'平原',sea:false,def:true,n:0,era:3},m=(a,b,x={})=>F.force(a,b,{...c,...x}).m;
 assert(m({w:'騎馬'},{})>m({w:'騎馬'},{},{t:'森林'}),'騎馬は平原');assert(m({w:'騎馬'},{g:'盾の陣'})<m({w:'騎馬'},{}),'盾の陣は騎馬を抑える');
 assert(m({w:'槍'},{w:'騎馬'})>m({w:'槍'},{w:'鉄の剣'}),'槍は騎馬に強い');assert(m({w:'大砲'},{g:'城壁'},{era:6})>m({w:'大砲'},{},{era:6}),'大砲は城壁を崩す');
 assert(m({g:'城壁'},{w:'大砲'})<m({g:'城壁'},{w:'鉄の剣'}));assert(m({w:'装甲艦'},{},{sea:true,era:7})>m({w:'装甲艦'},{},{era:7}));
 assert(F.force({s:'野戦病院'},{},c).pop<F.force({s:'医学'},{},c).pop);assert(F.force({g:'防空壕'},{},{...c,era:8}).m<1.05,'防空壕は領土を守らない');
 for(let i=0;i<4000;i++){const g=z=>{const l=Object.keys(F.GEAR).filter(n=>F.GEAR[n][z]);return l[F.h32(i,z)%1===0?0:Math.floor(F.h32(i,z)*l.length)]},r=F.force({w:g('w'),g:g('g'),s:g('s')},{w:g('g')&&g('w'),g:g('g')},{...c,era:Math.floor(F.h32(i,'e')*11),n:i%9});assert(r.m>=1&&r.m<=1.5)}}
/* 対話：表示と実際が一致し、見せるだけ・援助では技が渡らない */
{const c={教:0,返:0,見:0,援:0},says=new Set();for(let i=1;i<=RUNS*2;i++){const s=play(i,'開拓',{max:12+i%30}),w=s.w2;s.mat=9999;for(const k of V.alive(w).filter(k=>w.na[k].met))for(const n of F.talkCards(s,k))for(const p of F.talkPlan(s,k,n)){if(!p.ok)continue;const a=JSON.parse(JSON.stringify(s));a.w2.act=0;a.w2.na[k].cd=0;const x=a.w2.na[k],had=V.has(x).has(n),r=F.show(a,k,n,0,p.m);assert(r&&r.say&&!r.say.includes('{'),'返事');c[p.m]++;says.add(r.say);
   for(const q of ['t','f','c'])assert.equal(Math.round(x[q]),p.to[q],`${p.m} ${n} ${q}`);assert.equal(V.has(x).has(n),had||p.m==='教'||p.m==='返');if(had)assert(p.m==='見'||p.m==='援');if(p.x.get)assert(a.own.includes(p.x.get)&&!s.own.includes(p.x.get))}}
 console.log('規則 OK　対話の試し',JSON.stringify(c),'返事の文の種類',says.size)}
/* --- 助太刀・小競り合い・連合・和（v2.3） --- */
{let n={},win=0,ex=0,tot=0;const cp=s=>JSON.parse(JSON.stringify(s));
 for(let i=1;i<=RUNS*2;i++){const s=play(i,'開拓',{max:18+i%28}),w=s.w2;if(s.over||w.lord!=null)continue;w.wars=[];s.st=0;const L=V.alive(w).filter(k=>w.na[k].met&&w.na[k].lord==null);if(L.length<2)continue;const k=L[0],e=L[1];
  /* 小競り合い：3つの返事がどれも通り、数値がこわれない */
  for(const id of ['fight','parley','yield']){const a=cp(s),m0=a.mat;a.w2.req={k:'raid',i:k,s:a.turn,z:0};assert.equal(F.reqInfo(a).o.length,3);const o=F.raidOdds(a,k),r=F.answer(a,id);assert(r&&r.t&&!a.w2.req);assert([a.mat,a.pop,a.stab].every(Number.isFinite)&&a.mat>=0);if(id==='fight'){tot++;ex+=o;if(a.mat>m0)win++;n[r.h]=(n[r.h]||0)+1}}
  /* 助太刀：装備で強さが変わり、終わると必ず話が届く */
  {const a=cp(s),x=a.w2.na[k];x.ally=true;x.lord=null;V.war(a,e,k,'国境を広げる');const ev=[];a.w2.req=null;a.event=null;F.talkTurn(a,ev);assert.equal(a.w2.req?.al,1,'盟友はすぐ呼ぶ');F.answer(a,'send');assert(F.aidWar(a));let t=0;while(a.w2.wars.some(z=>z.aid===k)&&t++<20&&!a.over){a.crisis=null;a.w2.req=null;F.endTurn(a);a.event=null}if(!a.over&&t<20)assert(a.w2.tell.some(z=>/ともに|もういない/.test(z.h)),'助太刀のあとの話')}
  {const a=cp(s),x=a.w2.na[k];x.ally=true;x.t=40;V.war(a,e,k,'');a.w2.req={k:'aid',i:k,e,s:a.turn,al:1};F.answer(a,'no');assert(x.t<40&&!x.ally,'断り続けると盟約は終わる')}
  /* 和の結び方 */
  for(const id of ['cede','repay','loose','peace','subdue']){const a=cp(s);V.war(a,0,k,'');const x=V.warOf(a.w2,0,k);x.p=5;x.t=3;a.w2.act=0;a.w2.na[e].lord=k;const d=F.deeds(a,k).find(d=>d.k===id);if(!d?.ok)continue;const l=V.cellsOf(a.w2,0).length,r=F.deed(a,k,id);assert(r&&r.t,id);assert(!V.warOf(a.w2,0,k));if(id==='cede')assert.equal(V.cellsOf(a.w2,0).length,l+1);if(id==='loose')assert(a.w2.na[e].lord==null);n[id]=(n[id]||0)+1}}
 /* 戦の目的 */
 {let m=0;for(let i=1;i<=RUNS*2;i++){const s=play(i,'開拓',{max:20+i%25}),w=s.w2;if(s.over||w.lord!=null)continue;w.wars=[];s.st=0;const k=V.alive(w).find(k=>w.na[k].met&&!w.na[k].ally&&w.na[k].lord==null&&V.adj(s,0).has(k));if(!k)continue;w.na[k].truce={};w.peace=0;for(const q of F.warAims(s,k)){const a=cp(s);a.w2.act=0;const r=F.deed(a,k,'war',q.k);if(!r)continue;m++;const x=V.warOf(a.w2,0,k);assert.equal(x.aim.k,q.k);x.p=q.done==='subdue'?3:2;x.t=2;a.w2.act=0;const d=F.deeds(a,k).find(d=>d.k===q.done);assert(d&&d.t.startsWith('【目的】'),q.k);const p=a.w2.pres,z=F.deed(a,k,q.done);assert(z&&a.w2.pres>=p+3&&z.lost.at(-1).includes('目的'));if(q.cell!=null)assert.equal(a.w2.own[q.cell],0,'目的の土地');if(q.cell!=null){const b=cp(s);b.w2.act=0;F.deed(b,k,'war',q.k);b.w2.own[q.cell]=0;V.warOf(b.w2,0,k).p=0;b.w2.act=0;const l=V.cellsOf(b.w2,0).length;assert(F.deeds(b,k).some(d=>d.t==='【目的】目的を果たして終える'));assert(F.deed(b,k,'cede'));assert.equal(V.cellsOf(b.w2,0).length,l)}}}console.log('戦の目的',m,'通り OK')}
 console.log('小競り合い　見込み',Math.round(ex/tot*100)+'%','実際',Math.round(win/tot*100)+'%',JSON.stringify(n))}
/* --- 平和な周 --- */
{const st={};for(const y of ['鎖国','友好']){const R=Array.from({length:RUNS},(_,i)=>play(i+1,y));console.log(y,'手数',av(R.map(s=>s.turn)).toFixed(1),'滅亡',R.filter(s=>s.over).length,'軍事の発明の割合',Math.round(av(R.map(s=>s.own.filter(n=>F.kind(n)==='軍事').length/s.own.length))*100)+'%','後日談/周',av(R.map(s=>(s.w2.tell||[]).length)).toFixed(1))}}
