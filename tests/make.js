/* 作り方が文明になる（v2.1）の検査と測定。 node tests/make.js 回数 [far] */
const fs=require('fs');for(const f of ['data','data2','notes','data3','data4','data5','data6','data7','engine','world','events2','events3','events4','worlds','land','early','trial','path','atlas','nations','talk','make','arms','voice','fray','army','fields','bonds','drill'])if(fs.existsSync(__dirname+'/../src/'+f+'.js'))require('../src/'+f+'.js');
const F=FS,{N,E}=F,assert=require('assert'),RUNS=+process.argv[2]||10,NEW=!!F.passes;
if(NEW){
  /* --- 規則 --- */
  const s=F.fresh(11);assert.deepEqual(s.mk,{});s.era=4;s.own=Object.keys(N).filter(n=>N[n].era<4&&!N[n].path&&!N[n].dip);s.mat=s.know=1e4;s.pop=80;s.food=300;s.board=Array(12).fill(null);
  /* 受け継ぎ：相手の印が1つ移る。無印なら、もう片方から */
  const n0=Object.keys(N).find(n=>N[n].era===4&&!F.X.locked(s,n)&&N[n].rec.some(r=>r.every(x=>s.own.includes(x))&&N[r[1]].tags.length)),r0=N[n0].rec.find(r=>r.every(x=>s.own.includes(x))&&N[r[1]].tags.length),w=F.passes(s,...r0);
  assert(N[r0[1]].tags.includes(w));assert.equal(F.attempt(s,...r0).r,'new');assert.deepEqual(F.marks(s,n0),[w]);
  assert.equal(F.passes(s,'土','木'),null,'どちらも無印');assert.equal(F.passes(s,'火','木'),'火','無印の相手なら自分から');
  /* 濃い印は強く結びつき、次へ移りやすい */
  s.mk={弓:['兵']};assert.deepEqual(F.deep(s,'弓'),['兵']);const o=s.own.find(n=>n!=='弓'&&N[n].tags.includes('兵'));assert(F.X.link(s,'弓',o)>1);assert.equal(F.X.link(s,'土','木'),0);
  /* 組：結果を知らなければ働かない。結果が盤面にあれば働かない。1駒1組 */
  s.mk={};let k=0;for(const n of s.own.filter(n=>N[n].era>=2))for(const [a,b] of N[n].rec){if(a===b||!s.own.includes(a)||!s.own.includes(b)||k>40)continue;s.board.fill(null);s.board[0]={n:a};s.board[1]={n:b};const p=F.pairs(s);if(!p.length)continue;k++;assert.equal(p.length,1);const m=p[0].n,own=s.own;s.own=own.filter(x=>x!==m);assert.equal(F.pairs(s).length,0,'未発見');s.own=own;s.board[11]={n:m};assert.equal(F.pairs(s).length,0,'盤面にある')}assert(k>20);
  for(let t=0;t<60;t++){const l=[...s.own].sort((a,b)=>F.h32(t,a)-F.h32(t,b));s.board=s.board.map((_,i)=>({n:l[i],t:0,c:0}));const u=F.pairs(s).flatMap(p=>[p.i,p.j]);assert.equal(new Set(u).size,u.length,'1つの駒は1組だけ')}
  /* 仕立て：回数を使い、印は2つまで。見積もりは盤面を変えない */
  s.tl=2;const b0=JSON.stringify([s.board,s.mk,s.own]),q=F.tailorIdeas(s);assert(q.length>0);assert.equal(JSON.stringify([s.board,s.mk,s.own]),b0);
  const x=q[0],was=F.net(s);assert(F.tailor(s,x.n,x.t));assert.equal(s.tl,1);for(const k in x.d)assert(Math.abs(F.net(s)[k]-was[k]-x.d[k])<1e-6,'見積もりどおり');
  s.tl=9;for(let i=0;i<9;i++){const r=F.routes(s,x.n);if(!r[0])break;F.tailor(s,x.n,r[i%r.length].t);assert(F.marks(s,x.n).length<=2)}s.tl=0;assert.equal(F.tailor(s,x.n,'兵'),false);
  /* 縁遠い発明：鍵などを塞がない。色が変われば戻る。外から伝われば消える */
  let far=0,m=0;for(let i=1;i<=12;i++)for(let e=1;e<=9;e++){const s=F.fresh(i*41);s.era=e;s.own=Object.keys(N).filter(n=>N[n].era<e&&!N[n].path&&!N[n].dip);s.board=s.own.slice(-E[e].slots).map(n=>({n,t:0,c:0}));const d=F.drift(s);far+=d.got.length;m++;
    for(const n of d.got){assert(!E.some(x=>x.keys.includes(n)));assert(!F.open(s).get(N[n].rec[0][0])?.h.some(h=>h[1]===n));assert(!F.ways(s).some(w=>w.n===n))}
    const n=d.got[0];if(n){assert.equal(F.X.locked(s,n),'far');F.gain(s,n);assert(!s.far[n])}}
  /* 古い保存 */
  const g=F.fresh(3);for(const k of ['mk','far','tl'])delete g[k];g.era=5;F.X.migrate(g);assert.equal(g.tl,F.TAILOR);F.rates(g);console.log('規則 OK　1時代に縁遠くなる発明',(far/m).toFixed(1));
}
/* --- 自動プレイ --- plan=道  taste=判断の癖  wise=見抜く割合 */
function play(seed,{plan=null,taste='',wise=.6,tailor=true}={}){
  const s=F.fresh(seed,null,{diff:'標準'});let r2=seed*13+5;const rr=()=>(r2=(r2*48271)%2147483647)/2147483647,put=new Set(),pr=new Set(),m={tap:0,dry:0,hue:[],tl:0,pairs:0,hub:{}};
  const pref={兵:['兵','動'],産:['食','工'],知:['学','信'],商:['商','水']}[taste]||[];
  while(!s.over&&!s.won&&s.turn<200){
    if(F.canRelief?.(s))F.rebuild(s);
    const e=F.pathDue(s);if(e!=null&&plan){const o=F.pathOptions(s);if(!o.includes(plan))s.pathOpt.l=[plan,...o.slice(0,2)];F.takePath(s,plan);m.tap+=2}
    let got=0;for(let k=0;k<8&&F.trials(s)>0;k++){const f=F.focus(s);if(!f.length)break;const a=f.find(n=>s.tr.c[n]?.x.length)||f[Math.floor(rr()*f.length)],c=F.partners(s,a),l=c.l.filter(b=>!c.x.includes(b));
      let h=l.filter(b=>{const n=F.R[F.key(a,b)];return n&&!s.own.includes(n)&&!F.X.locked(s,n)&&!(s.sealed[n]&&N[n].era>s.era)});if(pref.length)h.sort((x,y)=>{const v=z=>N[F.R[F.key(a,z)]].tags.some(t=>pref.includes(t));return v(y)-v(x)});if(taste==='珍')h.reverse();
      const r=F.attempt(s,a,rr()<wise+c.x.length*.15&&h[0]?h[0]:l[Math.floor(rr()*l.length)]);m.tap+=2;if(r.r==='new')got++}
    if(!got)m.dry++;const keys=E[s.era].keys;if(keys.filter(n=>s.own.includes(n)).length<2&&s.turn-s.eraTurn>3){const h=F.hint(s);if(h&&h.key&&s.know>h.c*1.5){const g=F.buyHint(s);m.tap+=2;if(g.lv===3)F.attempt(s,...g.r,true)}}
    const ln=F.X.lean;if(pref.length)F.X.lean=s=>{const g=ln(s);return n=>(g?g(n):0)+(N[n].tags.includes(pref[0])?5:N[n].tags.includes(pref[1])?2.5:0)};
    for(let a=0;a<3&&s.ap>0;a++){const w=F.swapIdea(s);if(!w)break;if(s.board[w.i])s.board[w.i]=null;F.place(s,w.i,w.n);m.tap+=1}
    F.X.lean=ln;
    if(NEW&&tailor&&s.tl>0&&s.turn-s.eraTurn>=2){const q=F.tailorIdeas(s)[0];if(q&&F.tailor(s,q.n,q.t)){m.tl++;m.tap+=2}}
    F.active?.(s).forEach(c=>c.w>=.12&&put.add(c.n));if(NEW){const P=F.pairs(s);m.pairs+=P.length;P.forEach(p=>{pr.add(p.n);for(const i of [p.i,p.j]){const n=s.board[i].n;m.hub[n]=(m.hub[n]||0)+1}})}
    const w=F.canWork(s).find(p=>F.workCost(s,p)<s.mat*.6);if(w)F.work(s,w);
    require('./hands.js')(s,{兵:'城塞',産:'農業',知:'学問',商:'商業',珍:'海洋'}[taste]||plan);if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);F.choose(s,c[Math.floor(rr()*c.length)][1]);m.tap++}
    if(F.gate(s).ok){if(NEW&&s.era>1)m.hue.push(F.hues(s)[0][1]);if(F.advance(s).win)break;continue}
    F.endTurn(s);m.tap++;
  }
  s.put=put;s.pr=pr;s.m=m;return s;
}
const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,mine=s=>s.own.filter(n=>N[n].rec.length),bd=s=>s.board.filter(Boolean).map(c=>c.n),face=s=>s.f3?[...new Set([...F.active(s).filter(x=>x.w>=.2).map(x=>x.n),...F.laws(s),...s.f3.i,s.f3.a])]:bd(s),ov=(a,b)=>{const B=new Set(b);return a.filter(x=>B.has(x)).length/Math.min(a.length,b.length)},pc=x=>Math.round(x*100)+'%';
const cross=(A,B,f)=>av(A.flatMap((a,i)=>B.filter((_,j)=>A!==B||j>i).map(b=>ov(f(a),f(b)))));
const K={道なし:{},軍事優先:{taste:'兵'},産出優先:{taste:'産'},知識優先:{taste:'知'},商い優先:{taste:'商'},未知優先:{taste:'珍'},海洋の道:{plan:'海洋'},農業の道:{plan:'農業'},学問の道:{plan:'学問'},城塞の道:{plan:'城塞'}},G={};
for(const k in K){const R=G[k]=Array.from({length:RUNS},(_,i)=>play((i+1)*31,K[k])),W=R.filter(s=>s.won);
  console.log(k.padEnd(6,'　'),'到達',W.length+'/'+RUNS,'滅亡',R.filter(s=>s.over).length,'手数',av(R.map(s=>s.turn)).toFixed(1),'押した数',av(R.map(s=>s.m.tap)).toFixed(0),'発明なしの手',pc(av(R.map(s=>s.m.dry/s.turn))),'発明',av(R.map(s=>mine(s).length)).toFixed(0),'働いた',pc(av(R.map(s=>new Set([...s.put,...s.pr].filter(n=>N[n].rec.length)).size/mine(s).length))),'うち置いた',pc(av(R.map(s=>[...s.put].filter(n=>N[n].rec.length).length/mine(s).length))),'同じ遊び方の重なり',pc(cross(R,R,mine)),'最後の盤面',pc(cross(R,R,bd)),'最後の姿',pc(cross(R,R,face)),NEW?`組/手 ${av(R.map(s=>s.m.pairs/s.turn)).toFixed(1)} 主な印 ${pc(av(R.flatMap(s=>s.m.hue)))}`:'')}
const L=Object.keys(K),inv=[],bo=[],fa=[];L.forEach((a,i)=>L.forEach((b,j)=>{if(j>i){inv.push(cross(G[a],G[b],mine));bo.push(cross(G[a],G[b],bd));fa.push(cross(G[a],G[b],face))}}));console.log('違う遊び方どうし　発明の重なり',pc(av(inv)),'最後の盤面の重なり',pc(av(bo)),'最後の姿の重なり',pc(av(fa)));
if(NEW){const h={},all=Object.values(G).flat();let z=0;for(const s of all)for(const n in s.m.hub){h[n]=(h[n]||0)+s.m.hub[n];z+=s.m.hub[n]}console.log('組によく使う駒',Object.entries(h).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,v])=>n+pc(v/z)).join(' '))}
