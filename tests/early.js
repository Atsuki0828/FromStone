/* 時代の先取りの検査。 node tests/early.js 回数 */
for(const f of ['data','data2','notes','data3','data4','data5','data6','data7','engine','world','events2','events3','events4','worlds','land','early','trial','path','atlas','nations','talk','make','arms','voice','fray','army','fields','bonds','drill'])require('../src/'+f+'.js');
const F=FS,{N,E}=F,assert=require('assert'),RUNS=+process.argv[2]||30;
/* --- 規則 --- */
{const s=F.fresh(3);s.era=2;s.turn=s.eraTurn=20;s.board=Array(10).fill(null);s.year=-3000;s.f3.ar={g:Array(9).fill(null),st:'守る',au:false};const FA=F.active;F.active=s=>s.board.filter(Boolean).map(c=>({n:c.n,w:1}));s.own=Object.keys(N).filter(n=>N[n].era<=2);s.pop=10;s.know=0;
 let r=F.combine(s,'川','車輪');assert.equal(r.r,'sealed');assert.equal(r.n,'水車');let e=F.earlyCheck(s,'水車');
 assert(!e.ok&&e.gap===2&&e.L.filter(l=>!l.ok).length===3,'足りない基盤は3つ');assert.equal(F.realize(s,'水車'),null);
 ['井戸','帆船','灌漑','荷車'].forEach((n,i)=>s.board[i]={n,t:0,c:1});s.pop=30;s.know=e.know;const st=F.rates(s).stabT,c0=6.5*F.SC[4]*(1+4*.22)*1.48;
 r=F.realize(s,'水車');assert(r&&r.y===2500&&s.know===0&&s.own.includes('水車')&&!s.sealed.水車);assert(F.rates(s).stabT<=st-2.9,'安定が下がる');assert.equal(F.cost(s,'水車'),Math.round(c0*1.5));
 assert.equal(F.realize(s,'水車'),null,'二重に実現しない');
 s.era=3;assert.deepEqual(F.catchUp(s),[]);s.era=4;const b=s.stab;assert.deepEqual(F.catchUp(s),['水車']);assert(s.stab>b&&F.cost(s,'水車')===Math.round(c0));
 s.era=2;s.know=9999;s.pop=99;s.sealed.城=1;assert(F.earlyCheck(s,'城').why,'3時代先は不可');s.era=8;s.sealed.星の船=1;assert(F.earlyCheck(s,'星の船').why);F.active=FA;
 s.era=2;s.early={哲学:1,街道:1,鉄:1};s.sealed.水道橋=1;assert(!F.earlyCheck(s,'水道橋').L.find(l=>l.t==='先取りの余地').ok,'同時に3つまで');
 s.early={};s.board.fill(null);s.know=0;s.sealed.鉄鉱石=1;assert(F.earlyCheck(s,'鉄鉱石').ok&&F.earlyCheck(s,'鉄鉱石').find,'自然のものは発見');F.realize(s,'鉄鉱石');assert(!s.early.鉄鉱石);
 const w=F.fresh(5,null,{world:'鉄なき大地'});w.era=2;w.sealed.鉄鉱石=1;assert(F.earlyCheck(w,'鉄鉱石').why,'鉄なき大地では不可');console.log('規則 OK')}
/* --- 難しさ --- */
function play(seed,diff,mode){
  const s=F.fresh(seed,null,{diff});let r2=seed*13+5;const rr=()=>(r2=(r2*48271)%2147483647)/2147483647;let far=0;
  const tryAhead=()=>{const own=new Set(s.own);for(const n in N)if(N[n].era>s.era&&N[n].era<=s.era+2&&!own.has(n)&&!s.sealed[n]){const r=N[n].rec.find(r=>r.every(x=>own.has(x)));if(r)F.combine(s,...r)}
    if(mode==='seal')return;
    for(const n of F.ready(s).sort((a,b)=>E[s.era+1]?.keys.includes(b)-E[s.era+1]?.keys.includes(a))){const e=F.earlyCheck(s,n);if(!e.ok)continue;
      if(mode==='choosy'&&!e.find){ /* 手に入れたらすぐ置きたいものだけ */
        if(s.know-e.know<F.lore(s)*.5||F.ahead(s).length>=2||s.stab<50)continue;s.own.push(n);const w=F.swapIdea(s);s.own.pop();if(w?.n!==n)continue}
if(mode==='careful'&&s.know-e.know<F.lore(s)&&s.turn-s.eraTurn>3)continue;F.realize(s,n);far=Math.max(far,N[n].era-s.era)}};
  while(!s.over&&!s.won&&s.turn<200){
    for(let c=0;c<3;c++){const w=F.ways(s);if(!w.length)break;F.combine(s,...w[Math.floor(rr()*Math.min(w.length,8))].r)}
    if(mode)tryAhead();
    for(let a=0;a<3&&s.ap>0;a++){const w=F.swapIdea(s);if(!w)break;if(s.board[w.i])s.board[w.i]=null;F.place(s,w.i,w.n)}
    const p=F.canWork(s).find(p=>F.workCost(s,p)<s.mat*.6);if(p)F.work(s,p);
    require('./hands.js')(s);if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);F.choose(s,c[Math.floor(rr()*c.length)][1])}
    if(F.gate(s).ok){if(F.advance(s).win)break;continue}
    F.endTurn(s);
  }
  s.far=far;return s;
}
const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
for(const diff in F.DIFF)for(const [nm,m] of [['予言も集めない',''],['予言を集めるだけ','seal'],['選んで先取り','choosy'],['手当たり次第','greedy']]){const R=[];for(let i=1;i<=RUNS;i++)R.push(play(i*31,diff,m));
  console.log(diff,nm.padEnd(8,'　'),'到達',R.filter(s=>s.won).length+'/'+RUNS,'滅亡',R.filter(s=>s.over).length,'手数',av(R.map(s=>s.turn)),'先取り',av(R.map(s=>s.earlyN||0)),'最も早い',Math.max(...R.map(s=>s.earlyY||0))+'年')}
