/* 型・増築・連携（v3.1）の検査。 node tests/bonds.js 回数 */
const {play,F,V,av}=require('./nations.js');const {N,E,SC}=F,assert=require('assert'),RUNS=+process.argv[2]||20;
const fresh=e=>{const s=F.fresh(5);s.era=e;s.turn=s.eraTurn=30;s.own=Object.keys(N).filter(n=>N[n].era<=e);s.board=Array(E[e].slots).fill(null);s.mat=s.know=9e5;s.pop=80;return s};
/* 型：どれも作れて、崩すと消え、効き目が収入に出る */
for(const n in F.KATA){const K=F.KATA[n];assert(K.l.length>=K.k+1,'材料が少ない '+n);assert(Object.keys(K.fx).length,n);const l=[...K.l].sort((a,b)=>N[a].era-N[b].era).slice(0,K.k),e=Math.max(...l.map(x=>N[x].era)),s=fresh(e);
 l.forEach((x,i)=>s.board[i]={n:x,t:0,c:1});assert(F.katas(s).some(q=>q.n===n),'できない '+n);const last=l.at(-1),i=l.length-1;s.board[i]=null;assert(!F.katas(s).some(q=>q.n===n));assert(F.kataAt(s,last,i).includes(n));s.board[i]={n:last,t:0,c:1};s.board[7]=s.board[0];s.board[0]=null;assert(!F.katas(s).some(q=>q.n===n&&q.cells.includes(7)),'離れた駒は数えない')}
for(const n in F.WAZA){const z=F.WAZA[n],p=l=>l?l[0]:null,g=[p(z.w),null,null,p(z.g),null,null,p(z.s),null,null];assert.equal(F.waza(g,0),n,n);for(const l of [z.w,z.g,z.s])for(const x of l||[])assert(F.GEAR[x]?.[l===z.w?'w':l===z.g?'g':'s'],`${n}の${x}は、その列に置けない`)}
/* 増築：費用がかかり、1手に1つ、2段まで。置き換えると元に戻る */
{const s=fresh(5);s.board[0]={n:'大学',t:0,c:1};const k0=F.rates(s).know,c=F.raiseCost(s,0),m=s.mat;assert.equal(F.raise(s,0),'ok');assert.equal(s.mat,m-c);assert(F.rates(s).know>k0);assert.equal(F.raise(s,0),'no');s.turn++;assert.equal(F.raise(s,0),'ok');s.turn++;assert.equal(F.raise(s,0),'no');s.mat=0;s.board[1]={n:'病院',t:0,c:1};assert.equal(F.raise(s,1),'mat')}
/* もう一度：使い切ったときだけ、1手に3回まで、だんだん重く */
{const s=fresh(4);assert(!F.canRetry(s));let p=0;for(let i=0;i<3;i++){F.trials(s);s.tr.left=0;const c=F.retryCost(s);assert(c>p);p=c;assert(F.retry(s)&&F.trials(s)===1)}s.tr.left=0;assert(!F.retry(s))}
/* 連携：重点にして2手で効き始める */
{const s=fresh(5),h=F.haul(s).max;F.setPush(s,'陸路');assert.equal(F.haul(s).max,h);s.turn+=2;assert.equal(F.haul(s).max,h+2);const c=F.cost(s,'大学');F.setPush(s,'造り');s.turn+=2;assert(F.cost(s,'大学')<c);F.setStudy(s,'軍学');s.turn+=2;assert(F.canSee(s))}
for(const l of [...Object.keys(F.LINES.産業),...Object.keys(F.LINES.学術)])assert(F.PERK[l],l);
console.log('規則 OK');
const c={};let t=0,k=0,m=0,mw=0;const et=F.endTurn;F.endTurn=s=>{t++;k+=F.katas(s).length;if(s.era>3){const q=F.rates(s),cap=85*SC[s.era]+60;m+=q.mat;mw+=Math.max(0,s.mat+q.mat-cap)}return et(s)};
const L=[];for(let i=1;i<=RUNS;i++){const s=play(i,['開拓','友好','征服','鎖国'][i%4]);L.push(Object.keys(s.f3.kt||{}).length);for(const q in s.f3.kt||{})c[q]=(c[q]||0)+1}
console.log('毎手の型',(k/t).toFixed(2),'1周で見つかる型',av(L).toFixed(1),'一度も出なかった型',[...Object.keys(F.KATA),...Object.keys(F.WAZA)].filter(n=>!c[n]).join('・')||'なし','捨てた資材（中世から）',Math.round(mw/m*100)+'%');
