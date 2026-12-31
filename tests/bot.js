/* 自動プレイで難しさと詰みを測る。 node tests/bot.js 回数 */
require('../src/data.js');require('../src/data2.js');require('../src/notes.js');require('../src/data3.js');require('../src/data4.js');require('../src/data5.js');require('../src/data6.js');require('../src/data7.js');require('../src/engine.js');require('../src/world.js');require('../src/events2.js');require('../src/events3.js');require('../src/events4.js');require('../src/worlds.js');require('../src/land.js');require('../src/early.js');require('../src/trial.js');require('../src/path.js');for(const f of ['atlas','nations','talk','make','arms','voice','fray','army','fields','bonds','drill'])if(require('fs').existsSync(__dirname+'/../src/'+f+'.js'))require('../src/'+f+'.js');
const hands=require('./hands.js');const RUNS=process.argv[2]==='0'?0:+process.argv[2]||4;
const F=FS,{N,E}=F;
// skill: 1 時代の全合成を知る上手い人 / 0.4 1ターンに数個だけ見つける普通の人
function run(seed,perTurn,smart,noise,opt={},maxT=260){
  const s=F.fresh(seed,null,opt);const eraT=[];let evc=0,gc=0,dc=0;let cr={hit:0,ok:0},r2=seed*7+1;const rr=()=>(r2=(r2*48271)%2147483647)/2147483647;
  while(!s.over&&!s.won&&s.turn<maxT){
    let w=F.ways(s),c=0;while(w.length&&c<perTurn){const pick=smart?w[0]:w[Math.floor(rr()*w.length)];F.combine(s,...pick.r);c++;w=F.ways(s)}
    for(let a=0;a<3&&s.ap>0;a++){
      // 候補を総当たりで評価
      let best=null;const base=score(s);
      const cand=s.own.filter(n=>!s.board.some(c=>c&&c.n===n)&&F.cost(s,n)<=s.mat);
      for(const n of cand)for(let i=0;i<s.board.length;i++){if(s.board[i]&&!smart&&rr()<.5)continue;const o=s.board[i];s.board[i]={n,t:s.turn,c:0};const v=score(s)-base-(rr()*(noise));s.board[i]=o;if(!best||v>best.v)best={v,n,i}}
      if(best&&best.v>(noise>20?-8:.8)){if(s.board[best.i])s.board[best.i]=null;F.place(s,best.i,best.n)}else break;
    }
    if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);if(!c.length)throw Error('選べない出来事 '+s.event);F.choose(s,c[Math.floor(rr()*c.length)][1]);evc++}
    hands(s);const gs=F.govs(s);if(rr()<.25&&s.stab>45){const g=gs[gs.length-1-Math.floor(rr()*Math.min(3,gs.length))];if(F.setGov(s,g))gc++}
    for(const c of F.met(s)){const o=F.options(s,c).filter(x=>x.ok);if(o.length&&rr()<(noise>20?.25:.5)){const p=smart?o.find(x=>x.k==='ally')||o.find(x=>x.k==='pact')||o.find(x=>x.k==='learn')||(s.mat>40*F.SC[s.era]&&o.find(x=>x.k==='gift')):o[Math.floor(rr()*o.length)];if(p){F.deal(s,c,p.k);dc++}}}
    if(F.gate(s).ok){eraT.push(s.turn);const x=F.advance(s);if(x.win)break;continue}
    for(const e of F.endTurn(s)){if(e.k==='good')cr.ok++;if(e.k==='bad'&&e.c)cr.hit++}
  }
  return {evc,gc,dc,civ:s.civs.map(c=>+c.era.toFixed(1)),t:s.turn,era:s.era,won:s.won,over:s.over,eraT,cr,y:Math.round(s.year),pop:Math.round(s.pop),env:Math.round(s.env),stab:Math.round(s.stab)};
}
function score(s){
  const q=F.rates(s),g=E[s.era],k=F.SC[s.era];let v=0;
  const f=q.food-q.eat, tgt=g.pop*1.08;
  v+=-Math.max(0,tgt-q.food)/tgt*60;v+=Math.min(q.food,tgt*1.2)/tgt*4;
  v+=Math.min(q.mat,14*k)/k*.9+Math.min(q.know,14*k)/k*.35;
  v+=-Math.max(0,55-q.stabT)*.8-Math.max(0,50-q.envT)*.7;
  const on=g.keys.filter(n=>s.board.some(c=>c&&c.n===n)).length;v+=Math.min(on,s.era===9?1:2)*14;
  if(s.crisis)v-=F.defence(s,s.crisis.n,q).r*18;
  return v;
}
if(process.argv[3]!=='worlds'&&RUNS>0)for(const [nm,p,sm,nz] of [['上手',99,1,0],['普通',4,0,8],['配置が下手',3,0,22],['でたらめ',3,0,60]]){
  const rs=[];for(let i=1;i<=RUNS;i++)rs.push(run(i*99,p,sm,nz));
  const w=rs.filter(r=>r.won);const avg=f=>(rs.reduce((a,r)=>a+f(r),0)/rs.length).toFixed(1);
  console.log(nm,'勝利',w.length,'/'+RUNS+' 滅亡',rs.filter(r=>r.over).length,'平均ターン',avg(r=>r.t),'到達時代',avg(r=>r.era),'危機 突破',avg(r=>r.cr.ok),'被害',avg(r=>r.cr.hit),'環境',avg(r=>r.env),'安定',avg(r=>r.stab),'年',avg(r=>r.y));
  console.log('  出来事',avg(r=>r.evc),'政変',avg(r=>r.gc),'外交',avg(r=>r.dc),'他文明の時代',JSON.stringify(rs[0].civ),'時代突破ターン',JSON.stringify(rs[0].eraT));
  const o=rs.filter(r=>r.over).slice(0,4);if(o.length)console.log('  滅亡例',JSON.stringify(o));
}

if(process.argv[3]==='worlds')for(const world in F.WORLD)for(const diff of ['標準','過酷']){const rs=[1,2].map(i=>run(i*77,4,0,14,{world,diff}));console.log(world,diff,'勝利',rs.filter(r=>r.won).length+'/2','手数',rs.map(r=>r.t).join(','),'滅亡',rs.filter(r=>r.over).length,'被害',rs.map(r=>r.cr.hit).join(','))}

/* 画面のおすすめに従うだけの人（置く枠は空きか、いちばん古い枠）と、何も考えない人 */
function lazy(seed,opt,mode){
  const s=F.fresh(seed,null,opt);let r2=seed*13+5;const rr=()=>(r2=(r2*48271)%2147483647)/2147483647;
  while(!s.over&&(!s.won||s.era===10&&!s.won2)&&s.turn<200){
    for(let c=0;c<3;c++){const w=F.ways(s);if(!w.length)break;F.combine(s,...w[Math.floor(rr()*Math.min(w.length,8))].r)}
    for(let a=0;a<3&&s.ap>0;a++){
      let i=s.board.indexOf(null);
      if(mode!=='random'&&F.canRelief?.(s))F.rebuild(s); /* 画面でも勧める立て直し */
      if(i<0){if(mode==='random')i=Math.floor(rr()*s.board.length);else{const w=F.swapIdea(s);if(!w)break;i=w.i}}
      const o=s.board[i],l=mode==='random'?s.own.filter(n=>!s.board.some(c=>c&&c.n===n)).sort(()=>rr()-.5):F.recommend(s,i,'');
      const n=l.find(n=>F.cost(s,n)<=s.mat);if(!n)break;if(o)s.board[i]=null;F.place(s,i,n)}
    if(mode==='rec')hands(s);if(mode==='rec'){const w=F.canWork(s).find(p=>F.workCost(s,p)<s.mat*.6);if(w)F.work(s,w)}
    if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);F.choose(s,c[Math.floor(rr()*c.length)][1])}
    if(F.gate(s).ok&&!s.won2){if(F.advance(s).win){if(!process.argv.includes('beyond')||s.won2)break;s.t1=s.turn;F.beyond(s)}continue}
    F.endTurn(s);
  }
  return s;
}
if(process.argv[3]!=='worlds')for(const [nm,m] of [['おすすめ任せ','rec'],['何も考えない','random']])for(const diff in F.DIFF){if(process.argv[3]&&process.argv[3]!=='beyond'&&diff!==process.argv[3])continue;const rs=[];for(let i=1;i<=30;i++)rs.push(lazy(i*31,{diff},m));
  const a=f=>(rs.reduce((x,r)=>x+f(r),0)/30).toFixed(1);console.log(nm,diff,'到達',rs.filter(r=>r.won).length,'滅亡',rs.filter(r=>r.over).length,'時間切れ',rs.filter(r=>!r.won&&!r.over).length,'平均手数',a(r=>r.turn),'平均時代',a(r=>r.era),'星間時代',rs.filter(r=>r.won2).length+'回/'+a(r=>r.won2?r.turn-r.t1:0)+'手','大事業',a(r=>(r.works||[]).length),'止まった所',JSON.stringify(rs.filter(r=>!r.won&&!r.over).slice(0,30).reduce((o,r)=>{const k=r.era+':'+F.gate(r).L.filter(l=>!l.ok).map(l=>l.t.slice(0,2)+l.v).join('/');o[k]=(o[k]||0)+1;return o},{})).slice(0,400),'滅亡理由',JSON.stringify(rs.filter(r=>r.over).reduce((o,r)=>(o[r.over.slice(0,6)]=(o[r.over.slice(0,6)]||0)+1,o),{})))}
