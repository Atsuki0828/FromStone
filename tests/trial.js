/* 試作（相手6つ・外せるのは1手3回）の検査。 node tests/trial.js 回数 */
for(const f of ['data','data2','notes','data3','data4','data5','data6','data7','engine','world','events2','events3','events4','worlds','land','early','trial','path','atlas','nations','talk','make','arms','voice','fray','army','fields','bonds','drill'])require('../src/'+f+'.js');
const F=FS,{N,E}=F,assert=require('assert'),RUNS=+process.argv[2]||30;
/* --- 規則 --- */
{for(const e of [1,2,3,4,5,6,7,8,9,10]){const s=F.fresh(e*7);s.era=e;s.own=Object.keys(N).filter(n=>N[n].era<e);const own0=s.own.length,o=F.open(s);let c1=0;
  for(const [a,x] of o){const c=F.partners(s,a);assert(c.l.length===6&&new Set(c.l).size===6,'候補は6つ');const h=c.l.filter(b=>{const n=F.R[F.key(a,b)];return n&&!s.own.includes(n)}),p=h.filter(b=>N[F.R[F.key(a,b)]].era>e);
    assert(h.length>=1&&h.length-p.length<=3&&p.length<=1,'当たりは1つ以上、予言は1つまで');if(x.h.length)assert(h.length>p.length,'今つくれるものが必ず入る');assert.deepEqual(F.partners(s,a).l,c.l,'候補は変わらない');if(h.length===1)c1++}
  const f=F.focus(s);assert(f.length<=12&&f.length>0);console.log(E[e].n,'持ち物',own0,'一覧',[...o.values()].filter(x=>x.h.length).length,'注目',f.length,'当たりが1つだけの駒',Math.round(c1/o.size*100)+'%')}
 const s=F.fresh(3);s.era=4;s.own=Object.keys(N).filter(n=>N[n].era<4);const a=F.focus(s)[0],c=F.partners(s,a),bad=c.l.filter(b=>!F.R[F.key(a,b)]);
 for(let i=0;i<3;i++){const r=F.attempt(s,a,bad[i]);assert(r.r==='miss'&&r.clue.includes('「'));assert.equal(F.trials(s),2-i)}
 assert.equal(F.attempt(s,a,bad[3]).r,'spent');s.turn++;assert.equal(F.trials(s),3);assert.deepEqual(F.partners(s,a).x,bad.slice(0,3),'外した相手は手番をまたいで消えたまま');
 const good=c.l.find(b=>F.R[F.key(a,b)]);assert(['new','sealed'].includes(F.attempt(s,a,good).r));assert.equal(F.trials(s),3,'当たれば減らない');
 const t=JSON.parse(JSON.stringify(s));assert.deepEqual(F.partners(t,F.focus(s)[0]),F.partners(s,F.focus(s)[0]),'保存しても同じ候補');
 {const g=F.fresh(1);assert(F.limited(g),'旧石器から同じ合成');for(const a of g.own){const c=F.partners(g,a);assert(c.l.length>=1&&c.l.length<=6)}assert(F.partners(g,'木').l.length>=2)}
 s.sealed={};const nx=Object.keys(N).filter(n=>N[n].era===5).slice(0,6);nx.forEach(n=>s.sealed[n]=1);s.era=5;assert.equal(F.bloom(s,3).length,3);assert(F.E[5].keys.filter(k=>nx.includes(k)).every(k=>s.own.includes(k)),'鍵から先に花開く');const ev=F.endTurn(s);assert.equal(ev.filter(e=>e.k==='bloom').length,1);console.log('規則 OK')}
/* --- 難しさ。wise=当たりを一目で見抜く割合、tries=1手に使う気力（押す回数） --- */
function play(seed,diff,wise,o={}){
  const s=F.fresh(seed,null,{diff});let r2=seed*13+5,hits=0,miss=0,taps=0,dry=0,ts=[];const rr=()=>(r2=(r2*48271)%2147483647)/2147483647;
  while(!s.over&&!s.won&&s.turn<220){
    if(!F.limited(s))for(let c=0;c<3;c++){const w=F.ways(s);if(!w.length)break;F.combine(s,...w[Math.floor(rr()*Math.min(w.length,8))].r)}
    else{let got=0,a=null;
      for(let k=0;k<(o.tries||8)&&F.trials(s)>0;k++){
        if(!a||!F.partners(s,a)){const f=F.focus(s);if(!f.length)break;a=f.find(n=>s.tr.c[n]?.x.length)||f[Math.floor(rr()*f.length)]}
        const c=F.partners(s,a),l=c.l.filter(b=>!c.x.includes(b)),h=l.filter(b=>{const n=F.R[F.key(a,b)];return n&&!s.own.includes(n)&&!(s.sealed[n]&&N[n].era>s.era)});
        const b=rr()<wise+c.x.length*(wise?.15:0)?h[0]:l[Math.floor(rr()*l.length)],r=F.attempt(s,a,b);taps++;
        if(r.r==='new'){hits++;got++;a=null}else if(r.r==='sealed'){a=null}else miss++}
      if(!got)dry++;
      const keys=E[s.era].keys;if(keys.filter(n=>s.own.includes(n)).length<2&&s.turn-s.eraTurn>3){const h=F.hint(s);if(h&&h.key&&s.know>h.c*1.5){const g=F.buyHint(s);if(g.lv===3)F.attempt(s,...g.r,true)}}}
    if(o.ahead)for(const n of F.ready(s)){const e=F.earlyCheck(s,n);if(s.know-e.know>F.lore(s)*.5&&F.ahead(s).length<2&&s.stab>50)F.realize(s,n)}
    for(let a=0;a<3&&s.ap>0;a++){const w=F.swapIdea(s);if(!w)break;if(s.board[w.i])s.board[w.i]=null;F.place(s,w.i,w.n)}
    const p=F.canWork(s).find(p=>F.workCost(s,p)<s.mat*.6);if(p)F.work(s,p);
    require('./hands.js')(s);if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);F.choose(s,c[Math.floor(rr()*c.length)][1])}
    if(F.gate(s).ok){ts.push(s.turn);if(F.advance(s).win)break;continue}
    F.endTurn(s);
  }
  s.m={hits,miss,taps,dry,n:s.turn};return s;
}
const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
for(const diff in F.DIFF)for(const [nm,w,o] of [['当てずっぽう',0],['ときどき分かる',.35],['よく考える',.6],['よく考え先取り',.6,{ahead:1}],['史実に詳しい',.85]]){const R=[];for(let i=1;i<=RUNS;i++)R.push(play(i*31,diff,w,o));
  console.log(diff,nm.padEnd(8,'　'),'到達',R.filter(s=>s.won).length+'/'+RUNS,'滅亡',R.filter(s=>s.over).length,'手数',av(R.map(s=>s.turn)),'発明',av(R.map(s=>s.own.length)),'1手の発明',av(R.map(s=>s.m.hits/s.m.n)),'押す回数/手',av(R.map(s=>s.m.taps/s.m.n)),'当たる率',av(R.map(s=>s.m.hits/Math.max(1,s.m.taps)*100))+'%','発明なしの手',av(R.map(s=>s.m.dry/s.m.n*100))+'%','止まり',JSON.stringify([...new Set(R.filter(s=>!s.won&&!s.over).map(s=>s.era))]))}
