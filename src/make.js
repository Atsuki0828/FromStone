/* 作り方が文明になる（v2.1）。
   印の受け継ぎ：合わせた相手の印が1つ、生まれた発明に移る  s.mk={発明:[受け継いだ印（2つまで）]}
   組：盤面で隣り合う2つから生まれる発明を知っていれば、その発明の力が働く（1つの駒は1組だけ）
   仕立て：時代ごとに2回だけ、別の作り方で印を足すか替える  s.tl=残り回数
   縁遠い発明：文明の色に合わない発明の一部は、この文明では思いつかない  s.far={発明:1} */
(()=>{
const F=globalThis.FS,{N,E,R,SC,key,nb}=F,X=F.X;
const PAIR=.45,DEEP=1.6,TAILOR=2,HOLD=4,FAR=.3,WAIT=6,TOP=1;
const marks=(s,n)=>s.mk?.[n]||[],tagsOf=(s,n)=>marks(s,n).length?[...N[n].tags,...marks(s,n)]:N[n].tags,cnt=(l,t)=>{let k=0;for(const x of l)if(x===t)k++;return k};
F.marks=marks;F.tagsOf=tagsOf;F.deep=(s,n)=>{const l=tagsOf(s,n);return [...new Set(l)].filter(t=>cnt(l,t)>1)};
/* 隣どうしの結びつきの強さ。同じ印を重ねた駒（濃い印）は、その印の結びつきが強い */
X.link=(s,a,b)=>{const A=tagsOf(s,a),B=tagsOf(s,b);let v=0;for(const t of new Set(A))if(B.includes(t)){const w=(cnt(A,t)>1||cnt(B,t)>1?DEEP:1);if(w>v)v=w}return v};

/* ---- 文明の色：盤面の印の割合。道とはじまりの気風も少し足す ---- */
F.hue=s=>{const o={};let z=0;const add=(t,v)=>{o[t]=(o[t]||0)+v;z+=v};
  for(const c of F.active?F.active(s):s.board.filter(Boolean))for(const t of tagsOf(s,c.n))add(t,c.w??1);
  const p=F.path?.(s);if(p)F.PATH[p].tag.forEach((t,i)=>add(t,i?1:2.5));const g=F.ORIGIN?.[s.w2?.origin]?.tag;if(g)for(const t in g)add(t,1.5);
  for(const t in o)o[t]/=z;return o};
F.hues=s=>Object.entries(F.hue(s)).sort((a,b)=>b[1]-a[1]);

/* ---- 印の受け継ぎ ---- 合わせた相手 b の印のうち、b に濃いもの、文明の色に近いものが移る。無印なら a から */
F.passes=(s,a,b,h=F.hue(s))=>{for(const x of [b,a]){if(!N[x])continue;const l=tagsOf(s,x);if(!l.length)continue;
  return [...new Set(l)].sort((p,q)=>(cnt(l,q)*.5+(h[q]||0))-(cnt(l,p)*.5+(h[p]||0))||l.indexOf(p)-l.indexOf(q))[0]}return null};
X.gained=(s,n)=>{if(!s.mk||s.mk[n]||!s.how?.[n])return;const t=F.passes(s,...s.how[n]);if(t)s.mk[n]=[t]};

/* ---- 組 ---- */
const worth=n=>{const f=N[n].fx;let v=0;for(const k in f)v+=k==='stab'||k==='env'?f[k]*.6:f[k];return v*(1+N[n].era*.12)};
F.pairOf=(s,a,b)=>{const n=R[key(a,b)];return n&&N[n]&&n!==a&&n!==b&&(s.own.includes(n))?n:null};
F.pairs=s=>{if(!s.mk)return [];const on=new Set(),L=[];for(const c of s.board)if(c)on.add(c.n);
  s.board.forEach((c,i)=>{if(!c)return;for(const j of nb(i,s.board.length))if(j>i&&s.board[j]){const n=F.pairOf(s,c.n,s.board[j].n);if(n&&!on.has(n)){const v=worth(n);if(v>0)L.push({i,j,n,v})}}});
  L.sort((a,b)=>b.v-a.v||a.i-b.i);const used=new Set(),got=new Set();return L.filter(x=>!used.has(x.i)&&!used.has(x.j)&&!got.has(x.n)&&(used.add(x.i),used.add(x.j),got.add(x.n)))};
F.pairFx=n=>{const f=F.nodeFx(n),o={};for(const k in f)o[k]=f[k]*PAIR;return o};
X.pairs=(s,t,tag)=>{for(const p of F.pairs(s)){const f=F.pairFx(p.n);for(const k in f)t[k]+=f[k];for(const g of N[p.n].tags)tag[g]=(tag[g]||0)+(1+N[p.n].era)*PAIR}};
/* おすすめ用：n を枠 i に置いたときに組める、いちばんよい発明 */
X.pairAt=(s,n,i)=>{if(!s.mk)return null;let b=null;const busy=new Set();for(const j of nb(i,s.board.length)){const c=s.board[j];if(!c)continue;const m=F.pairOf(s,n,c.n);if(m&&!s.board.some(q=>q&&q.n===m)){const v=worth(m);if(v>0&&(!b||v>b.v))b={n:m,v,j}}}return b};

/* ---- 事前の計算 ---- 今の盤面と比べた、毎手の増減 */
const net=q=>({food:q.food-q.eat,mat:q.mat,know:q.know,stab:q.stabT,env:q.envT});
F.net=s=>net(F.rates(s));
F.diff=(s,f,base=F.net(s))=>{const board=s.board,mk=s.mk,own=s.own;s.board=[...board];s.mk={...mk};let r;try{f(s);r=net(F.rates(s))}finally{s.board=board;s.mk=mk;s.own=own}const o={};for(const k in r){const v=r[k]-base[k];if(Math.abs(v)>=.5)o[k]=v}return o};
F.putDiff=(s,i,n,base)=>F.diff(s,s=>{s.board[i]={n,t:s.turn,c:0}},base);

/* ---- 仕立て ---- */
F.tailorAdd=(s,n,t)=>{const m=marks(s,n);return m.length<2?[...m,t]:[m[1],t]};
/* 手持ちの材料でできる別の作り方と、それで付く印。印ごとに1つ */
F.routes=(s,n)=>{if(!s.mk||!N[n])return [];const own=new Set(s.own),h=F.hue(s),o=new Map(),used=s.how?.[n]&&key(...s.how[n]);
  for(const [a,b] of N[n].rec)if(own.has(a)&&own.has(b))for(const [x,y] of a===b?[[a,b]]:[[a,b],[b,a]]){const t=F.passes(s,x,y,h);if(t&&(!o.has(t)||key(...o.get(t))===used))o.set(t,[x,y])}
  const now=tagsOf(s,n).slice().sort().join('');return [...o].map(([t,r])=>({t,r,to:F.tailorAdd(s,n,t)})).filter(x=>[...N[n].tags,...x.to].sort().join('')!==now&&cnt([...N[n].tags,...x.to],x.t)<3)};
F.tailor=(s,n,t)=>{if(s.over||!(s.tl>0)||!s.own.includes(n))return false;const x=F.routes(s,n).find(x=>x.t===t);if(!x)return false;s.mk[n]=x.to;s.tl--;s.tried[key(...x.r)]=1;F.note(s,`「${n}」を仕立て直す。`,'inv');return true};
const gainOf=(s,d)=>{const k=SC[s.era];return (d.food||0)/k+(d.mat||0)/k*.8+(d.know||0)/k*.6+(d.stab||0)*.5+(d.env||0)*.4};
F.tailorIdeas=(s,m=5)=>{if(!(s.tl>0))return [];const base=F.net(s),l=[];for(const c of s.board)if(c)for(const x of F.routes(s,c.n)){const d=F.diff(s,s=>{s.mk[c.n]=x.to},base),v=gainOf(s,d);if(v>.05)l.push({n:c.n,...x,d,v})}
  l.sort((a,b)=>b.v-a.v);const seen=new Set();return l.filter(x=>!seen.has(x.n)&&seen.add(x.n)).slice(0,m)};

/* ---- 縁遠い発明 ---- どの時代の鍵にも、道・政治・大事業・資源の代わりにも、必ずたどり着けるように選ぶ */
const NEED=new Set([...E.flatMap(e=>e.keys),...Object.values(F.GOV).map(g=>g.need),...Object.values(F.WORK).map(w=>w.need),...Object.values(F.RES||{}).map(r=>r.sub),...(F.INFO||[])].filter(n=>N[n]));
const SPECIAL=Object.keys(N).filter(n=>N[n].path||N[n].dip),MUST=[...new Set([...NEED,...SPECIAL])],SPEC=new Set(SPECIAL);
const NAMES=Object.keys(N);
/* 暮らしの柱：その時代で食料・安定・環境をよく生む発明は、縁遠くしない */
const PILLAR=new Set(E.flatMap((_,e)=>['food','stab','env'].flatMap((k,i)=>NAMES.filter(n=>N[n].era===e&&!SPEC.has(n)&&N[n].fx[k]>0).sort((a,b)=>N[b].fx[k]-N[a].fx[k]).slice(0,i?1:3))));
/* 縁遠いものを除いて、時代ごとに、その時代までの発明だけで作れるものをたどる。発明が属する時代のうちに届くものを返す */
const BY=E.map((_,e)=>NAMES.filter(n=>N[n].era===e));
function reach(s,far){const own=new Set(s.own),ok=new Set();for(let e=s.era;e<E.length;e++){
  const l=[];for(let i=0;i<=e;i++)for(const n of BY[i])if(!own.has(n)&&!far[n])l.push(n);
  for(let go=true;go;){go=false;for(const n of l)if(!own.has(n)&&!SPEC.has(n)&&N[n].rec.some(([a,b])=>own.has(a)&&own.has(b))){own.add(n);go=true}}
  for(const n of MUST)if(!ok.has(n)&&N[n].era===e&&(own.has(n)||N[n].rec.some(([a,b])=>own.has(a)&&own.has(b))))ok.add(n);
  }return ok}
const like=(h,n)=>{const t=N[n].tags;return t.length?Math.max(...t.map(x=>h[x]||0)):.12};
F.drift=s=>{ /* 時代の初めに、色に合うものは思いつくようになり、合わないものが離れる */
  s.far??={};const h=F.hue(s),top=F.hues(s).slice(0,TOP).map(x=>x[0]),back=[];
  for(const n in s.far)if(N[n].tags.some(t=>top.includes(t))){delete s.far[n];back.push(n)}
  const l=NAMES.filter(n=>N[n].era===s.era&&!N[n].ai&&!MUST.includes(n)&&!PILLAR.has(n)&&!s.own.includes(n)&&!s.sealed[n]&&!s.far[n]&&!N[n].tags.some(t=>top.includes(t)));
  const v=n=>like(h,n)+F.h32(s.seed0||1,'縁',n)*.8,max=Math.round(NAMES.filter(n=>N[n].era===s.era).length*FAR),ok=reach(s,s.far),want=[...ok],got=[];
  for(const n of l.sort((a,b)=>v(a)-v(b))){if(got.length>=max)break;s.far[n]=1;const r=reach(s,s.far);if(want.every(x=>r.has(x)))got.push(n);else delete s.far[n]}
  return {got,back}};
/* 足踏みが続くと、必要に迫られて、縁遠かったものを1手に1つ思いつけるようになる。困っている数値を助けるものから */
F.urge=s=>{if(!s.far||s.turn-s.eraTurn<=WAIT||F.ways(s).length>5)return null;const own=new Set(s.own),l=Object.keys(s.far).filter(n=>N[n]&&N[n].era<=s.era&&N[n].rec.some(([a,b])=>own.has(a)&&own.has(b)));if(!l.length)return null;
  const g=F.gate(s),q=F.rates(s),w={food:s.pop<F.popNeed(s)?3:.4,stab:q.stabT<50?.8:.1,know:s.know<F.lore(s)?1.5:.3,mat:.5,env:q.envT<45?.6:.1},v=n=>{let x=N[n].era*.8;for(const k in N[n].fx)x+=N[n].fx[k]*(w[k]||0);return x};
  const n=l.sort((a,b)=>v(b)-v(a))[0];delete s.far[n];return n};
F.isFar=(s,n)=>!!s.far?.[n]&&!s.own.includes(n);

/* ---- 割り込み ---- */
const old={init:X.init,migrate:X.migrate,locked:X.locked,turn:X.turn},adv=F.advance,bey=F.beyond;
const fill=s=>{s.mk??={};s.far??={};s.tl??=s.era>0?TAILOR:0};
X.init=s=>{old.init(s);fill(s)};X.migrate=s=>{old.migrate(s);fill(s)};
X.locked=(s,n)=>F.isFar(s,n)?'far':old.locked(s,n);
X.turn=(s,ev)=>{old.turn(s,ev);const n=F.urge(s);if(n)ev.push({k:'urge',n,t:`必要に迫られ、縁遠かった「${N[n].d}」に手が届きそうだ。`})};
/* 外から伝わるものは、縁遠くても受け取れる */
F.shut=(s,n)=>old.locked(s,n);
F.advance=s=>{const x=adv(s);if(x&&!x.win){fill(s);s.tl=Math.min(HOLD,s.tl+TAILOR);x.drift=F.drift(s)}return x};
F.beyond=s=>{const x=bey(s);if(x){fill(s);s.tl=Math.min(HOLD,s.tl+TAILOR)}return x};
F.TAILOR=TAILOR;F.PAIR=PAIR;
})();
