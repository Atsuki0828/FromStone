/* 偏りの検査。政体を固定したときの手数と、発明の採用率を測る。 node tests/balance.js 回数 */
for(const f of ['data','data2','notes','data3','engine','world','events2','events3','events4','worlds','land','early'])require('../src/'+f+'.js');
const F=FS,{N,E}=F,RUNS=+process.argv[2]||20;
function play(seed,gov,use){
  const s=F.fresh(seed,null,{});let r2=seed*13+5;const rr=()=>(r2=(r2*48271)%2147483647)/2147483647;
  while(!s.over&&!s.won&&s.turn<200){
    for(let c=0;c<3;c++){const w=F.ways(s);if(!w.length)break;F.combine(s,...w[Math.floor(rr()*Math.min(w.length,8))].r)}
    if(gov&&s.gov!==gov&&s.stab>40)F.setGov(s,gov);
    for(let a=0;a<3&&s.ap>0;a++){const w=F.swapIdea(s);if(!w)break;if(s.board[w.i])s.board[w.i]=null;F.place(s,w.i,w.n)}
    const p=F.canWork(s).find(p=>F.workCost(s,p)<s.mat*.6);if(p)F.work(s,p);
    if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);F.choose(s,c[Math.floor(rr()*c.length)][1])}
    if(use)for(const c of s.board)if(c){(use[c.n]??=0);use[c.n]++}
    if(F.gate(s).ok){if(F.advance(s).win)break;continue}
    F.endTurn(s);
  }
  return s;
}
const base=[];for(let i=1;i<=RUNS;i++)base.push(play(i*31));const av=a=>a.reduce((x,y)=>x+y,0)/a.length;
console.log('政体なし（寄り合いのまま） 平均',av(base.map(s=>s.turn)).toFixed(1));
for(const g in F.GOV){if(g==='寄り合い')continue;const d=[],o=[];for(let i=1;i<=RUNS;i++){const s=play(i*31,g);d.push(s.turn-base[i-1].turn);o.push(s.over?1:0)}console.log(g.padEnd(7,'　'),'差',av(d).toFixed(1).padStart(5),'手  滅亡',o.reduce((a,b)=>a+b))}
const use={};for(let i=1;i<=RUNS;i++)play(i*77,null,use);
for(let e=0;e<10;e++){const l=Object.keys(N).filter(n=>N[n].era===e&&!E[e].keys.includes(n)),t=l.map(n=>[n,use[n]||0]).sort((a,b)=>b[1]-a[1]);console.log(e,'多い',t.slice(0,5).map(x=>x.join('')).join(' '),'／使われない',t.filter(x=>x[1]===0).map(x=>x[0]).join(' '))}
