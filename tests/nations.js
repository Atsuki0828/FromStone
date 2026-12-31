/* 生きている世界の検査。 node tests/nations.js 回数 [部分] */
for(const f of ['data','data2','notes','data3','data4','data5','data6','data7','engine','world','events2','events3','events4','worlds','land','early','trial','path','atlas','nations','talk','make','arms','voice','fray','army','fields','bonds','drill'])require('../src/'+f+'.js');
const F=FS,{N,E}=F,V=F.w2,assert=require('assert'),RUNS=+process.argv[2]||20,only=process.argv[3];
const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,pct=(a,f)=>Math.round(a.filter(f).length/a.length*100)+'%';
/* style: 鎖国=世界に何もしない 籠城=鎖国しつつ〈兵〉で備える 開拓 友好 威圧 征服 気まま */
function play(seed,style,{diff='標準',world,wise=.6,plan='候補',max=170,hook}={}){
  const W0=Object.keys(F.WORLD),s=F.fresh(seed*7919+13,null,{diff,world:world||W0[seed%7]}),w=s.w2;let r=seed*13+5;const rr=()=>(r=r*48271%2147483647)/2147483647;s.st={vassal:0,freed:0,lost:0,war:0,req:{},acts:0};
  const best=(k,f)=>F.talkCards(s,k).map(n=>[n,F.talkFx(s,k,n)]).sort((a,b)=>f(b[1])-f(a[1]))[0]?.[0];
  while(!s.over&&!F.cleared(s)&&s.turn<max){
    if(F.canRelief?.(s))F.rebuild(s);
    const e=F.pathDue(s);if(e!=null){const o=F.pathOptions(s);F.takePath(s,style==='征服'&&o.includes('城塞')?'城塞':o[Math.floor(rr()*3)])}
    for(let k=0;k<8&&F.trials(s)>0;k++){const f=F.focus(s);if(!f.length)break;const a=f.find(n=>s.tr.c[n]?.x.length)||f[Math.floor(rr()*f.length)],c=F.partners(s,a),l=c.l.filter(b=>!c.x.includes(b)),h=l.filter(b=>{const n=F.R[F.key(a,b)];return n&&!s.own.includes(n)&&!F.X.locked(s,n)&&!(s.sealed[n]&&N[n].era>s.era)});F.attempt(s,a,rr()<wise+c.x.length*.15&&h[0]?h[0]:l[Math.floor(rr()*l.length)])}
    if(['征服','威圧','籠城'].includes(style)&&s.ap>1){const used=new Set(s.board.filter(Boolean).map(c=>c.n)),n=s.own.filter(n=>N[n].tags.includes('兵')&&!used.has(n)&&F.cost(s,n)<=s.mat*.6).sort((a,b)=>N[b].era-N[a].era)[0],have=s.board.filter(c=>c&&N[c.n].tags.includes('兵')).length;if(n&&have<s.board.length*.35){let i=s.board.indexOf(null);if(i<0)i=s.board.findIndex(c=>!N[c.n].tags.includes('兵')&&!E[s.era].keys.includes(c.n)&&!(N[c.n].fx.food>0));if(i>=0){s.board[i]=null;F.place(s,i,n)}}}
    for(let a=0;a<3&&s.ap>0;a++){const x=F.swapIdea(s);if(!x)break;if(s.board[x.i])s.board[x.i]=null;F.place(s,x.i,x.n)}
    const p=F.canWork(s).find(p=>F.workCost(s,p)<s.mat*.6);if(p)F.work(s,p);
    require('./hands.js')(s,({征服:'城塞',威圧:'城塞',籠城:'城塞',友好:'商業'})[style]);if(s.event!=null){const c=F.choices(s).map((x,i)=>[x,i]).filter(x=>x[0].ok);F.choose(s,c[Math.floor(rr()*c.length)][1])}
    {const x=V.warOf(w,0);if(x&&s.f3&&['征服','威圧','籠城'].includes(style))F.staffMove(s,x.a||x.d)}const L=V.alive(w).filter(k=>w.na[k].met),can=k=>F.deeds(s,k).filter(d=>d.ok).map(d=>d.k),foe=L.find(k=>V.warOf(w,0,k));
    if(w.req){const q=w.req,inf=F.reqInfo(s);s.st.req[q.k]=(s.st.req[q.k]||0)+1;let id;const o=inf.o.filter(x=>!x[3]).map(x=>x[0]);
      if(q.k==='plea')id=['鎖国','籠城'].includes(style)?'no':best(q.i,x=>style==='威圧'||style==='征服'?x.f*1.2+x.t:x.t+x.tr*6);
      else if(q.k==='cong')id=F.bills(s).filter(b=>!b.why).sort((a,b)=>(b.k==='union')*(b.yes>=Math.ceil(b.all*.75))-(a.k==='union')*(a.yes>=Math.ceil(a.all*.75))||b.yes-a.yes)[0].k;
      else if(q.k==='bow'){id=['鎖国','籠城'].includes(style)||style==='征服'?'no':best(q.i,x=>x.t+x.f)?'show':'no';if(id==='show')id=best(q.i,x=>x.t+x.f)}
      else if(q.k==='raid'&&['鎖国','籠城'].includes(style))id='fight';
      else id=['鎖国','籠城'].includes(style)?'no':style==='友好'?({raid:'parley',aid:q.al?'send':'med',claim:'share',pact:'yes',flee:'yes',feat:'learn',beg:'yes'})[q.k]:style==='征服'||style==='威圧'?({raid:'fight',aid:'no',claim:'no',pact:'no',flee:'yes',feat:'self',beg:'no'})[q.k]:o[Math.floor(rr()*o.length)];
      if(!o.includes(id)&&!N[id])id=o.at(-1);const a=F.answer(s,id)||F.answer(s,o.at(-1));assert(a,'返事 '+q.k+id)}
    const settle=()=>{if(s.mat>F.settle2Cost(s)*1.5&&F.w2Act(s)){const l=F.settleable(s).filter(x=>!x.block&&x.own===-1&&x.seen).sort((a,b)=>{const g=x=>{const q=F.cellGain(s,x.i);return q.food+q.mat+(F.atlas(s).C[x.i].res?3:0)};return g(b)-g(a)})[0];if(l&&F.settle2(s,l.i)==='ok')return true}};
    if(F.w2Act(s)&&!['鎖国','籠城'].includes(style)){s.st.acts++;let done=false;const go=(k,id,arg)=>{const x=F.deed(s,k,id,arg);if(x)done=true;return x};
      if(foe){const c=can(foe),x=V.warOf(w,0,foe),me=x.a===0?x.p:-x.p;if(c.includes('subdue')&&(style!=='征服'||V.cellsOf(w,foe).length>5&&me<6))go(foe,'subdue');else if(me<=-3&&c.includes('peace'))go(foe,'peace');else if(style==='友好'&&me>=3)go(foe,'peace');}
      else if(w.lord!=null){if(can(w.lord).includes('free')&&go(w.lord,'free'))s.st.freed++;else if(w.na[w.lord].cd<=s.turn&&rr()<.4){const n=best(w.lord,x=>x.t);if(n&&F.show(s,w.lord,n))done=true}else done=settle()}
      else{const t=(f)=>L.find(k=>can(k).includes(f));if(style==='友好'||style==='気まま'&&rr()<.4){for(const f of ['ally','joint'])if(!done&&t(f))go(t(f),f)}
        if(!done&&(style==='威圧'||style==='征服')&&t('vassal'))go(t('vassal'),'vassal');
        if(!done&&style==='征服'&&s.era>=2){const k=L.filter(k=>can(k).includes('war')&&V.power(s,0)>V.power(s,k)*1.35).sort((a,b)=>V.power(s,a)-V.power(s,b))[0];if(k){go(k,'war');s.st.war++}}
        const talk=()=>{const c=L.filter(k=>w.na[k].cd<=s.turn&&w.na[k].lord!==0).sort((a,b)=>style==='威圧'?w.na[b].f-w.na[a].f:w.na[a].ally-w.na[b].ally||w.na[b].t-w.na[a].t)[0];if(c==null)return;const n=best(c,style==='威圧'?x=>x.f*1.5+x.t*.4:x=>x.t+x.tr*8+x.c*.3);if(n&&F.show(s,c,n))done=true};
        if(!done&&(style==='友好'||style==='威圧')&&rr()<.6)talk();if(!done)done=settle();if(!done&&style!=='開拓'&&rr()<.6)talk()}}
    const g=F.gate(s).ok&&!((style==='友好'||style==='征服')&&s.era===9&&s.turn-s.eraTurn<(style==='友好'?16:10));if(g){if(F.advance(s).win)break;continue}
    const l0=V.cellsOf(w,0).length,v0=w.lord;F.endTurn(s);if(v0==null&&w.lord!=null)s.st.vassal++;if(V.cellsOf(w,0).length<l0)s.st.lost++;{const x=w.wars.find(x=>x.d===0);if(x&&x!==s.st.x){s.st.hit=(s.st.hit||0)+1;Object.defineProperty(s.st,'x',{value:x,enumerable:false,configurable:true})}}hook?.(s);
  }
  return s}
if(require.main===module){
if(!only||only==='規則'){
 const s=F.fresh(77),w=s.w2;assert.equal(V.alive(w).length,5);assert.deepEqual(JSON.parse(JSON.stringify(F.atlas(s).L)),F.atlas(JSON.parse(JSON.stringify(s))).L);
 const old=F.fresh(5);delete old.w2;F.X.migrate(old);assert(!old.w2);F.rates(old);F.mapCells(old);assert.deepEqual(F.endList(old).sort(),['世界をつなぐ交易網','緑の星'],'前の版の周はそのまま');
 for(let i=1;i<200;i++){const s=F.fresh(i*77);s.era=4;s.own=Object.keys(N).filter(n=>N[n].era<4&&!N[n].path&&!N[n].dip);const c=F.talkCards(s,1);assert(c.length===6&&new Set(c).size===6);const f=c.map(n=>F.talkFx(s,1,n));assert(new Set(f.map(x=>JSON.stringify(x))).size>=4,'6枚の結果が違う');assert(f.filter(x=>x.t>3).length>=2,'正解が1つだけにならない')}
 console.log('規則 OK')}
if(!only||only==='遊び方')for(const d of ['標準','過酷'])for(const st of ['鎖国','籠城','開拓','友好','威圧','征服','気まま']){const R=Array.from({length:RUNS},(_,i)=>play(i+1,st,{diff:d}));const en={};R.forEach(s=>{const k=s.won?'船':s.ends?.[0]?.slice(0,5)||(s.over?'滅亡':'未到達');en[k]=(en[k]||0)+1});
 console.log(d,st.padEnd(3,'　'),'手数',av(R.map(s=>s.turn)).toFixed(0).padStart(3),'結末',JSON.stringify(en).replaceAll('"',''),'土地',av(R.map(s=>V.cellsOf(s.w2,0).length)).toFixed(1),'攻められた/土地を失った/属国になった/独立した',pct(R,s=>s.st.hit)+'/'+pct(R,s=>s.st.lost)+'/'+pct(R,s=>s.st.vassal)+'/'+pct(R.filter(s=>s.st.vassal).length?R.filter(s=>s.st.vassal):[{w2:{lord:1}}],s=>s.w2.lord==null),'盟友',av(R.map(s=>V.alive(s.w2).filter(k=>s.w2.na[k].ally).length)).toFixed(1),'属国',av(R.map(s=>V.alive(s.w2).filter(k=>s.w2.na[k].lord===0).length)).toFixed(1),'世界初',av(R.map(s=>F.milesOf(s).filter(m=>m.by===0).length)).toFixed(1)+'/'+F.MILE.length)}
if(!only||only==='歴史'){const R=Array.from({length:RUNS},(_,i)=>play(i+1,'開拓')),req={};R.forEach(s=>{for(const k in s.st.req)req[k]=(req[k]||0)+s.st.req[k]});const big=k=>av(R.map(s=>s.w2.news.filter(x=>x.k===k).length)).toFixed(1);
 console.log('1周あたり 戦',big('war'),'滅亡',big('fall'),'分裂',big('split'),'独立や再興',big('free'),'統合',big('merge'),'最後の国の数',av(R.map(s=>V.alive(s.w2).length)).toFixed(1),'最大国の土地',av(R.map(s=>Math.max(...V.alive(s.w2).map(k=>V.cellsOf(s.w2,k).length)))).toFixed(1));console.log('持ち込まれた話/周',Object.entries(req).map(([k,v])=>k+(v/RUNS).toFixed(1)).join(' '));
 const top=R.map(s=>{const l=V.alive(s.w2).sort((a,b)=>V.power(s,b)-V.power(s,a));return s.w2.na[l[0]].ty});console.log('最強の国の気質',JSON.stringify(top.reduce((o,t)=>(o[t]=(o[t]||0)+1,o),{})),'最初の国がすべて残った周',pct(R,s=>s.w2.na.slice(1,6).every(c=>!c.dead)));console.log('保存の大きさKB',(av(R.map(s=>JSON.stringify(s).length))/1024).toFixed(1))}
if(!only||only==='検証'){
 const n=RUNS,tag=s=>{const o={};s.board.forEach(c=>c&&N[c.n].tags.forEach(t=>o[t]=(o[t]||0)+1));return o};
 {const by={};for(let i=1;i<=n*2;i++){const s=play(i,'開拓'),h=F.homeGift(s).tag;(by[h]??=[]).push(s)}console.log('1 地図の多様性：都の土地ごとの、盤面に占める得手の印の割合（ほかの土地の周での割合）');for(const h in by){const r=l=>av(l.map(s=>(tag(s)[h]||0)/s.board.filter(Boolean).length)),o=Object.keys(by).filter(k=>k!==h).flatMap(k=>by[k]);console.log('  ',h,by[h].length+'周',Math.round(r(by[h])*100)+'%（'+Math.round(r(o)*100)+'%）','手数',av(by[h].map(s=>s.turn)).toFixed(0))}}
 {const own=s=>s.w2.hist.at(-1)[1],d=(a,b)=>[...a].filter((c,i)=>c!==b[i]).length/[...a].filter(c=>c!=='.').length,A=[],B=[];for(let i=1;i<=n;i++){const a=play(i,'鎖国',{max:45}),b=play(i,'友好',{max:45});const f=s=>own(s).replace(/0/g,'.');A.push(a.w2.news.length);B.push(d(f(a),f(b)))}console.log('2 自律：何もしない周で起きた出来事',av(A).toFixed(0)+'件  3 影響：同じ世界で鎖国と友好を比べ、他国の勢力図が違う割合',Math.round(av(B)*100)+'%')}
 {const o=[];for(let i=1;i<=n;i++){const s=play(i,'気まま',{world:'大河のほとり'});o.push(s.log.filter(l=>l.k==='inv').slice(0,40).map(l=>l.t.slice(1,l.t.indexOf('」'))))}const c=[];o.forEach((a,i)=>o.forEach((b,j)=>j>i&&c.push(a.filter((x,k)=>Math.abs(b.indexOf(x)-k)<=3&&b.includes(x)).length/a.length)));const g={};for(let i=1;i<=n*2;i++){const s=play(i,'開拓',{max:16});g[s.w2.origin]=(g[s.w2.origin]||0)+1}console.log('4 発明順の多様性：最初の40個で、ほぼ同じ順番に出た割合',Math.round(av(c)*100)+'%  気風の分かれ方',JSON.stringify(g))}
 {const c=[];for(let i=1;i<=n*2;i++){let low=null;const s=play(i,'気まま',{diff:'過酷',wise:.25,hook:s=>{if(s.turn===20)low=V.alive(s.w2).filter(k=>V.power(s,k)>V.power(s,0)).length}});if(low>=3)c.push(V.alive(s.w2).filter(k=>V.power(s,k)>V.power(s,0)).length<=1)}console.log('5 逆転：20手目に4位以下だった周',c.length,'のうち、最後に2位以内',pct(c,x=>x))}
 {const T={};for(let i=1;i<=n*2;i++){const s=play(i,'開拓',{max:50}),w=s.w2,A=F.atlas(s);w.na.slice(1,6).forEach((c,j)=>{const k=j+1,L=V.cellsOf(w,k),o=T[c.ty]??={n:0,war:0,coast:[],first:0,L:0,tag:[]};o.n++;o.L+=L.length;o.war+=w.news.filter(x=>x.k==='war'&&x.t.startsWith(c.n+'が')&&x.t.includes('攻め込んだ')).length;if(L.length)o.coast.push(L.filter(i=>A.C[i].coast).length/L.length);o.first+=F.milesOf(s).filter(m=>m.by===k).length;const H=[...V.has(c)];o.tag.push(H.filter(x=>N[x].tags.includes(F.TY[c.ty].tag[0])).length/H.length)})}console.log('6 個性');for(const t in T){const o=T[t];console.log('  ',t,'起こした戦',(o.war/o.n).toFixed(1),'海沿い',Math.round(av(o.coast)*100)+'%','世界初',(o.first/o.n).toFixed(1),'土地',(o.L/o.n).toFixed(1),'得手の発明',Math.round(av(o.tag)*100)+'%')}}
 {const c=[];for(let i=1;i<=n;i++){const s=play(i,'友好');c.push(V.alive(s.w2).filter(k=>F.recall(s,k)).length)}console.log('7 記憶：終わりに、昔のことを語る国の数',av(c).toFixed(1))}
}
}
module.exports={play,F,V,av,pct};
