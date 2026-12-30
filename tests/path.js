/* 文明の道・地図・結末の検査。 node tests/path.js 回数 */
for(const f of ['data','data2','notes','data3','data4','engine','world','events2','events3','worlds','land','early','trial','path'])require('../src/'+f+'.js');
const F=FS,{N,E}=F,assert=require('assert'),RUNS=+process.argv[2]||20,P=Object.keys(F.PATH);
/* --- 規則 --- */
{for(const w in F.WORLD)for(let i=1;i<=30;i++){const s=F.fresh(i*77,null,{world:w}),c=F.mapCells(s);assert.equal(c.filter(x=>x.f).length,8);assert.equal(c.filter(x=>x.f==='港').length,w==='群雄の平原'?0:2);assert.deepEqual(F.mapCells(JSON.parse(JSON.stringify(s))),c)}
 const s=F.fresh(5);assert(F.X.locked(s,'造船所'));s.era=3;s.own=Object.keys(N).filter(n=>N[n].era<=3&&!N[n].path);const o=F.pathOptions(s,{海洋:3});assert.equal(new Set(o).size,3);assert.deepEqual(F.pathOptions(s),o,'候補は変わらない');
 const n=F.takePath(s,o[0]);assert(!F.X.locked(s,n));assert.equal(F.pathLv(s,o[0]),.15);assert.equal(F.pathDue(s),null);assert(F.ways(s).some(w=>w.n===n&&w.key),'専用発明が目標に入る '+n);assert.equal(F.combine(s,...N[n].rec.find(r=>r.every(x=>s.own.includes(x)))).r,'new');
 s.era=7;assert.equal(F.pathDue(s),5);assert(F.pathOptions(s).includes(o[0]),'続ける道は必ず選べる');F.takePath(s,o[0]);assert(Math.abs(F.pathLv(s,o[0])-.2)<1e-9);const q=F.pathOptions(s).find(p=>p!==o[0]);F.takePath(s,q);assert.equal(F.pathLv(s,q),.15);assert(Math.abs(F.pathLv(s,o[0])-.1)<1e-9);assert(s.own.includes(n),'前の道の発明は残る');
 const m=F.fresh(9);m.era=2;m.mat=999;const c=[...Array(20).keys()].find(i=>F.canSettle(m,i));assert.equal(F.settle(m,c),'ok');assert.equal(F.settle(m,[...Array(20).keys()].find(i=>F.canSettle(m,i))),'ap','1手に1つ');m.turn++;assert(F.settle(m,3)!=='ok','他文明の地は拓けない');
 const old=F.fresh(4);delete old.map;delete old.paths;delete old.pathInv;delete old.ends;old.era=6;F.X.migrate(old);assert.equal(F.pathDue(old),3,'古い保存は後から選べる');F.rates(old);console.log('規則 OK')}
/* --- 自動プレイ。plan=3回の道  settle=開拓するか  wise=当たりを見抜く割合 */
function play(seed,plan,{settle=true,wise=.6,diff='標準',world='大河のほとり',end='船',greedy}={}){
  const s=F.fresh(seed,null,{diff,world});let r2=seed*13+5;const rr=()=>(r2=(r2*48271)%2147483647)/2147483647;const put=new Set();
  while(!s.over&&!F.cleared(s)&&s.turn<(end==='船'?200:260)){
    const e=F.pathDue(s);if(e!=null&&plan){const o=F.pathOptions(s),p=plan==='候補'?o[Math.floor(rr()*3)]:plan[[3,5,7].indexOf(e)];if(!o.includes(p))s.pathOpt.l=[p,...o.slice(0,2)];F.takePath(s,p)}
    if(!F.limited(s))for(let c=0;c<3;c++){const w=F.ways(s);if(!w.length)break;F.combine(s,...w[Math.floor(rr()*Math.min(w.length,8))].r)}
    else for(let k=0;k<8&&F.trials(s)>0;k++){const f=F.focus(s);if(!f.length)break;const a=f.find(n=>s.tr.c[n]?.x.length)||f[Math.floor(rr()*f.length)],c=F.partners(s,a),l=c.l.filter(b=>!c.x.includes(b)),h=l.filter(b=>{const n=F.R[F.key(a,b)];return n&&!s.own.includes(n)&&!F.X.locked(s,n)&&!(s.sealed[n]&&N[n].era>s.era)});F.attempt(s,a,rr()<wise+c.x.length*.15&&h[0]?h[0]:l[Math.floor(rr()*l.length)])}
    for(let a=0;a<3&&s.ap>0;a++){const w=F.swapIdea(s);if(!w)break;if(s.board[w.i])s.board[w.i]=null;F.place(s,w.i,w.n)}
    s.board.forEach(c=>c&&put.add(c.n));
    if(settle&&s.mat>F.settleCost(s)*1.8){const l=[...Array(20).keys()].filter(i=>F.canSettle(s,i));l.sort((a,b)=>!!F.mapCells(s)[b].f-!!F.mapCells(s)[a].f);if(l.length)F.settle(s,l[0])}
    const w=F.canWork(s).find(p=>F.workCost(s,p)<s.mat*.6);if(w)F.work(s,w);
    if(end!=='船'||rr()<.4)for(const c of F.met(s)){const o=F.options(s,c).filter(x=>x.ok),p=o.find(x=>x.k==='ally')||o.find(x=>x.k==='pact')||(end==='網'&&c.rel<75||s.mat>40*F.SC[s.era])&&o.find(x=>x.k==='gift');if(p)F.deal(s,c,p.k)}
    if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);F.choose(s,c[Math.floor(rr()*c.length)][1])}
    if(end==='緑'&&s.era===9){for(let k=0;k<2;k++){const i=s.board.map((c,i)=>[c?N[c.n].fx.env||0:9,i]).sort((a,b)=>a[0]-b[0])[0];const n=s.own.filter(n=>(N[n].fx.env||0)>4&&!s.board.some(c=>c&&c.n===n)&&F.cost(s,n)<=s.mat).sort((a,b)=>N[b].fx.env-N[a].fx.env)[0];if(n&&s.ap>0&&i[0]<=0&&F.rates(s).envT<82){s.board[i[1]]=null;F.place(s,i[1],n)}}}
    if(F.gate(s).ok&&!(end!=='船'&&s.era===9)){if(F.advance(s).win)break;continue}
    F.endTurn(s);
  }
  s.put=put;return s;
}
const av=a=>a.reduce((x,y)=>x+y,0)/a.length,jac=(a,b)=>{const A=new Set(a),B=new Set(b),i=[...A].filter(x=>B.has(x)).length;return i/(A.size+B.size-i)},bd=s=>s.board.filter(Boolean).map(c=>c.n);
const only=process.argv[3],G={};
const show=(n,R)=>console.log(n.padEnd(12,'　'),'到達',R.filter(F.cleared).length+'/'+R.length,'滅亡',R.filter(s=>s.over).length,'手数',av(R.map(s=>s.turn)).toFixed(1),'専用発明を置いた',Math.round(av(R.map(s=>{const l=Object.keys(s.pathInv||{});return l.length?l.filter(n=>s.put.has(n)).length/l.length:0}))*100)+'%','安定',av(R.map(s=>s.stab)).toFixed(0),'環境',av(R.map(s=>s.env)).toFixed(0),'開拓',av(R.map(s=>s.map.o.length-1)).toFixed(1));
const go=(p,o)=>Array.from({length:RUNS},(_,i)=>play((i+1)*31,p,o));
if(!only||only==='道'){show('道なし',go(null));for(const p of P){G[p]=go([p,p,p]);show(p+'だけ',G[p])}
 const mix=[];P.forEach((a,i)=>mix.push(...go([a,P[(i+1)%5],P[(i+2)%5]]).slice(0,Math.ceil(RUNS/2))));show('毎回変える',mix);show('候補から選ぶ',go('候補'));
 const W=s=>s.filter(F.cleared).map(bd),same=[],diff=[];for(const p of P){const l=W(G[p]),x=[];l.forEach((a,i)=>l.forEach((b,j)=>j>i&&x.push(jac(a,b))));same.push(...x);const u={};l.flat().forEach(n=>u[n]=(u[n]||0)+1);console.log(p,'同じ道の重なり',Math.round(av(x)*100)+'%','よく置く',Object.entries(u).sort((a,b)=>b[1]-a[1]).slice(0,9).map(e=>e[0]).join('、'))}
 P.forEach((a,i)=>P.forEach((b,j)=>j>i&&W(G[a]).forEach(x=>W(G[b]).forEach(y=>diff.push(jac(x,y))))));console.log('盤面の重なり 同じ道',Math.round(av(same)*100)+'%','違う道',Math.round(av(diff)*100)+'%');const t=P.map(p=>av(G[p].map(s=>s.turn)));console.log('道ごとの手数の差',Math.round((Math.max(...t)/Math.min(...t)-1)*100)+'%')}
if(!only||only==='地図'){show('開拓しない',go('候補',{settle:false}));show('開拓する',go('候補'));for(const d of ['穏やか','過酷'])show(d,go('候補',{diff:d}));for(const w in F.WORLD)show(w,go('候補',{world:w}).slice(0,RUNS))}
if(!only||only==='結末')for(const e of ['網','緑'])for(const p of ['候補',...P.map(p=>[p,p,p])]){const R=go(p,{end:e});show(e+(p==='候補'?'':p[0]),R);console.log('   ',JSON.stringify(R.reduce((o,s)=>{const k=s.ends?.[0]||(s.over?'滅亡':'まだ');o[k]=(o[k]||0)+1;return o},{})))}
