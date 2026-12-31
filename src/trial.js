/* 試作。どの時代でも、1つ目を選ぶと相手が6つまでに絞られ、外せるのは1手に3回まで。
   s.tr={e:時代, t:手, left:残り, c:{駒:{l:候補, x:外した相手}}}。候補は当たるまで変わらない */
(()=>{
const F=globalThis.FS,{N,E,R,key}=F,X=F.X;
const MAX=3,SIZE=6,FAR=2,CN={自:'自然',技:'技術',生:'生業',社:'社会',文:'文化'};
F.TRIALS=MAX;F.limited=s=>true;
/* 候補の抽選。災いや出来事の乱数には触れない（同じ大地の条件を変えないため） */
const roll=(s,...k)=>{let h=(s.seed0||1)>>>0;for(const c of k.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)/4294967296};
const state=s=>{if(!s.tr||s.tr.e!==s.era)s.tr={e:s.era,t:s.turn,left:MAX,c:{}};if(s.tr.t!==s.turn){s.tr.t=s.turn;s.tr.left=MAX}return s.tr};
F.trials=s=>state(s).left;
/* 駒ごとの、まだ残っている合成。h=今つくれる  p=先の時代の予言 */
F.open=s=>{
  const own=new Set(s.own),o=new Map(),add=(a,k,b,n)=>{if(!o.has(a))o.set(a,{h:[],p:[]});o.get(a)[k].push([b,n])};
  for(const n in N){const x=N[n];if(own.has(n)||s.sealed[n]&&x.era>s.era||x.ai||x.era>s.era+FAR||X.locked(s,n))continue;const k=x.era<=s.era?'h':'p';
    for(const [a,b] of x.rec)if(own.has(a)&&own.has(b)){add(a,k,b,n);if(a!==b)add(b,k,a,n)}}
  return o;
};
function deal(s,a,o){
  const want=new Set(F.ways(s).filter(w=>w.key).map(w=>w.n)),H=F.hue?.(s)||{},aim=n=>(s.aim&&F.fitsAim?.(n,s.aim)?3:0)+(F.wish?.(s,n)||0),near=n=>Math.max(0,...N[n].tags.map(t=>H[t]||0)),order=l=>[...l].sort((x,y)=>(!!s.hints[y[1]]-!!s.hints[x[1]])||(want.has(y[1])-want.has(x[1]))||roll(s,a,...x)-near(x[1])*.8-aim(x[1])-roll(s,a,...y)+near(y[1])*.8+aim(y[1]));
  const pick=[],put=x=>{if(x&&!pick.includes(x[0]))pick.push(x[0])};
  /* 行き先の違う当たりを3つまで。どれを作るかを選べるように */
  {const seen=new Set(),kinds=new Set(o.h.map(x=>x[1])).size;for(const x of order(o.h)){if(pick.length>=(kinds>4?3:kinds>1?2:1))break;if(!seen.has(x[1])){seen.add(x[1]);put(x)}}}
  if(o.p.length&&(!o.h.length||roll(s,a,'予',s.era,o.p.length)<.4))put(order(o.p)[0]);
  /* 外れ役：当たりと同じ分野を2つまぜ、見た目だけでは選べないようにする */
  const cat=N[pick[0]].cat,pool=s.own.filter(b=>b!==a&&!pick.includes(b)&&!N[b].ai&&!R[key(a,b)]).map(b=>[b,roll(s,a,b,s.era)+(s.tried[key(a,b)]?2:0)]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  for(const b of [...pool.filter(b=>N[b].cat===cat).slice(0,2),...pool.filter(b=>N[b].cat!==cat),...pool])if(pick.length<SIZE&&!pick.includes(b))pick.push(b);
  return {l:pick.sort((x,y)=>roll(s,'並',a,x)-roll(s,'並',a,y)),x:[]};
}
const live=(s,a,c,o)=>{const l=c.l.filter(b=>!c.x.includes(b)),f=k=>o[k].find(([b])=>l.includes(b));return f('h')||(o.h.length?null:f('p'))||null};
/* 駒 a の相手の候補。残っている合成が無ければ null */
F.partners=(s,a)=>{const o=F.open(s).get(a),t=state(s);if(!o)return null;let c=t.c[a];if(!c||!live(s,a,c,o))c=t.c[a]=deal(s,a,o);return c};
/* 外れるたびに1つずつ増える手がかり */
F.clue=(s,a)=>{
  const c=state(s).c[a],o=F.open(s).get(a);if(!c||!o)return '';const w=live(s,a,c,o);if(!w)return '';const [b,n]=w,ab=F.knownAbroad?.(s,n),k=c.x.length+(ab?1:0);if(!k)return '';
  return (ab&&!c.x.length?'隣国では、もう使われている。':'')+(k===1?`生まれるものは「${N[n].d}」`:k===2?`「${N[n].d}」\n相手は〈${CN[N[b].cat]}〉`:`「${N[n].d}」\n相手は${E[N[b].era].n}の〈${CN[N[b].cat]}〉`);
};
/* 合成を試す。外れたときだけ回数が減る。free=答えを知っている合成と、AIの答え */
F.attempt=(s,a,b,free)=>{
  if(!F.limited(s))return F.combine(s,a,b);
  const t=state(s);if(t.left<=0&&!free)return {r:'spent'};
  const r=F.combine(s,a,b);
  if(r.r==='miss'){if(!free)t.left--;const c=t.c[a];if(c?.l.includes(b)&&!c.x.includes(b))c.x.push(b);r.clue=F.clue(s,a)}
  else if(r.r==='new'||r.r==='sealed'){delete t.c[a];delete t.c[b]}
  return r;
};
/* 今の手の注目の駒。鍵につながるもの、新しく手にしたもの、ほかから少しずつ */
F.focus=(s,o=F.open(s))=>{
  const l=s.own.filter(n=>o.get(n)?.h.length),by=(...k)=>(a,b)=>roll(s,...k,a)-roll(s,...k,b),out=new Set(),want=new Set(F.ways(s).filter(w=>w.key).map(w=>w.n));
  const add=(x,m)=>{for(const n of x){if(out.size>=m)break;out.add(n)}};
  add(l.filter(n=>o.get(n).h.some(h=>want.has(h[1]))).sort(by('鍵',s.era)),4);add([...l].reverse(),8);add(l.sort(by('注',s.turn)),12);
  return [...out].sort(by('列',s.turn));
};
const bh=F.buyHint,br=F.buyRiddle,forget=(s,n)=>{const r=N[n].rec.find(r=>r.every(x=>s.own.includes(x)));if(r&&s.tr)delete s.tr.c[r[0]]};
F.buyHint=s=>{const h=bh(s);if(h)forget(s,h.n);return h};
F.buyRiddle=(s,n)=>{const r=br(s,n);if(r)forget(s,n);return r};
/* 予言は時代の初めに3つ、残りは1手に1つずつ花開く */
const turn=X.turn;X.turn=(s,ev)=>{turn(s,ev);for(const n of F.bloom(s,1))ev.push({k:'bloom',n,t:`予言「${n}」が花開いた。`})};
})();
