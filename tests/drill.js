/* 机上の戦（v3.3）の検査。 node tests/drill.js 回数 */
const {play,F,V,av}=require('./nations.js');const {N,E}=F,assert=require('assert'),RUNS=+process.argv[2]||30;const K={},T={};let n=0,none=0,ms=0,mx=0;
for(let i=1;i<=RUNS;i++)for(const m of [14,22,30,40]){const s=play(i,['開拓','友好','鎖国'][i%3],{max:m});if(s.over||s.era<2)continue;delete s.f3.dr;const t=process.hrtime.bigint(),d=F.drill(s),dt=Number(process.hrtime.bigint()-t)/1e6;ms+=dt;mx=Math.max(mx,dt);if(!d){none++;continue}n++;K[d.k]=(K[d.k]||0)+1;T[d.th]=(T[d.th]||0)+1;
 assert(!F.drillWon(d,d.g0),'はじめから解けている');assert.equal(F.drill(s),d,'解くまで変わらない');assert.deepEqual(F.drill(JSON.parse(JSON.stringify(s))),d);
 for(const x of d.g0)assert(!x||s.own.includes(x));assert(d.left===d.k&&d.k>=1&&d.k<=3);
 /* 出した手数で本当に解けることを、手を打って確かめる */
 const H=F.army3.kit(s);let ok=false;const go=(g,k)=>{if(F.drillWon(d,g))return [];if(!k)return null;const L=F.army3.moves(H,g,d.e).filter(m=>m.n!==null).map(m=>[F.army3.chance(F.army3.clash({g:m.g,st:'守る',x:9},{...d.f,x:9},{T:d.T,sea:false,def:false,era:d.e})),m]).sort((a,b)=>b[0]-a[0]).slice(0,k===1?999:40);for(const [,m] of L){const r=go(m.g,k-1);if(r)return [m,...r]}return null};
 const P=go(d.g0,d.k);assert(P,'解けない');const k0=s.know;let r;for(const m of P){r=m.j!=null&&!d.g[m.j]?F.drillMove(s,m.j,d.g[m.i]):F.drillMove(s,m.i,m.j!=null?d.g[m.j]:m.n);assert(r,'打てない手')}assert(r.ok&&s.know>k0&&s.f3.sk>=1);assert(!F.drillMove(s,0,s.own.find(x=>F.GEAR[x]?.w)));s.turn+=3;const q=F.drill(s);assert(q!==d||!q)}
console.log('問題',n,'出せなかった',none,'手数の内訳',JSON.stringify(K),'題',JSON.stringify(T),'作る時間 平均',(ms/n).toFixed(1)+'ms 最大',mx.toFixed(0)+'ms');
