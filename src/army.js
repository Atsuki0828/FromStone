/* 軍事の盤面（v3.0）。左翼・中央・右翼の3列で戦い、2列を取れば勝ち。
   s.f3.ar={g:[前列3,中列3,後列3 の発明名], st:構え, au:おまかせ, at:戦の間に最後に動かした手}  国は c.ar={g,st}
   前列=武器 中列=守り 後列=支え。相性を大きく、新しさは小さく。強い装備ほど兵站を多く使う。相手も前の戦いを見て直してくる */
(()=>{
const F=globalThis.FS,{N,E}=F,V=F.w2,G=F.GEAR,W=s=>s.w2;
const Z=['w','g','s'],LANE=['左翼','中央','右翼'],ROW=['前列','中列','後列'];
const BEAT={白兵:['機動'],機動:['射撃','攻城'],射撃:['白兵','空'],攻城:['装甲'],装甲:['白兵','射撃'],空:['装甲','攻城'],海:[]};
const WT={白兵:1,射撃:1,機動:2,攻城:3,装甲:3,空:3,海:2};
const M={new:.07,match:.5,land:.2,over:.09};
F.LANE=LANE;F.ROW=ROW;F.BEAT=BEAT;
/* 使える枠：新石器は中央の前列だけ、青銅器で前列、鉄器で中列、中世で後列 */
const open=e=>e<1?0:e<2?-1:e<3?3:e<5?6:9;
F.armyOpen=(s,i,e=s.era)=>{const o=open(e);return o<0?i===1:i<o};
F.weigh=n=>{const g=G[n];return !g?0:g.w?WT[g.w.k]:g.g?(g.g.k==='城壁'?2:1):0};
const at=(g,l)=>({w:g[l],g:g[3+l],s:g[6+l]});
const heft=g=>g.reduce((a,n,i)=>a+(!n?0:i<3?WT[G[n].w.k]:i<6?(G[n].g.k==='城壁'?2:1):0),0);
const cap=(g,e,x=0)=>5+Math.floor(e/2)+x+g.slice(6).filter(n=>n&&G[n].s.k==='補給').length*2;
const pen=(g,e,x)=>Math.max(.5,1-M.over*Math.max(0,heft(g)-cap(g,e,x)));
/* 街道と鉄道を盤面に置くと、兵站が1ずつ増える */
const roads=s=>(F.haulUp?.(s)||0)+s.board.filter(c=>c&&['街道','鉄道','高速道路','運河'].includes(c.n)).length;
F.haul=(s,g=F.army(s).g)=>({use:heft(g),max:cap(g,s.era,roads(s))});

/* 構え：列ごとの得手と、戦い方 */
const FORM={
 突破:{n:'中央突破',d:'中央に力を集める。中央を取ると、一気に押し込める',m:[.93,1.16,.93]},
 包む:{n:'両翼から包む',d:'左右に力を集める。中央の厚い相手に強い',m:[1.09,.86,1.09]},
 守る:{n:'守りを固める',d:'失う人が4割減る。土地は取りにくい',m:[1,1,1],pop:.6}};
F.FORM=FORM;
/* ---- 1つの列の強さ ---- */
const q=(n,e)=>Math.max(.45,1+M.new*(N[n].era-e));
const spot=(l,c,T)=>l.includes(T)||c.sea&&l.includes('海');
function lane(a,b,T,c,why){let v=1;const w=a.w&&G[a.w].w,g=a.g&&G[a.g].g,fw=b.w&&G[b.w].w,fg=b.g&&G[b.g].g,e=c.era,say=(d,t)=>why?.push([d,t]);
  if(w){let x=.5*q(a.w,e);const beat=fw&&(BEAT[w.k].includes(fw.k)||w.c.includes(fw.k)),lose=fw&&(BEAT[fw.k].includes(w.k)||fw.c.includes(w.k));
    if(beat){x+=M.match;say(.4,`「${a.w}」が、相手の「${b.w}」に勝った`)}
    if(spot(w.a,c,T)){x+=M.land;say(.2,`「${a.w}」が${c.sea&&w.a.includes('海')?'海を越える戦い':T}で生きた`)}
    if(w.k==='海'&&!c.sea)x*=.35;if(c.sea&&!w.a.includes('海')&&['機動','装甲'].includes(w.k))x*=.7;
    if(fg&&w.b.includes(fg.k)){x+=M.match*.7;say(.28,`「${a.w}」が、相手の「${b.g}」を崩した`)}
    else if(fg&&fg.a.includes(w.k)){x*=.55;say(-.25,`「${a.w}」は、相手の「${b.g}」に抑えられた`)}
    v+=x}else v-=.12;
  if(g){let x=.3*q(a.g,e);if(g.k==='沿岸'&&!c.sea||g.k==='対空'&&!(fw&&g.a.includes(fw.k)))x*=.35;
    if(fw&&g.a.includes(fw.k)&&!fw.b.includes(g.k)){x+=M.match*.5;say(.2,`「${a.g}」が、相手の「${b.w}」を抑えた`)}
    if(spot(g.b,c,T))x+=M.land*.5;if(c.def)x*=1.2;v+=x}
  if(a.s)v+=.15*q(a.s,e)+(spot(G[a.s].s.a,c,T)?.06:0);
  return v}
/* 列ごとの比べ。A,B={g,st,x:兵站の上乗せ,up:強さの上乗せ} c={T:[3],sea,def,era} */
function clash(A,B,c,why){const pa=pen(A.g,c.era,A.x)*(1+(A.up||0)),pb=pen(B.g,c.era,B.x)*(1+(B.up||0)),fa=FORM[A.st]?.m||[1,1,1],fb=FORM[B.st]?.m||[1,1,1];
  const wz=(g,i)=>{const n=F.waza?.(g,i);return n?F.WAZA[n].v:0};return [0,1,2].map(i=>(lane(at(A.g,i),at(B.g,i),c.T[i],c,why?.[i])+wz(A.g,i))*pa*fa[i]/((lane(at(B.g,i),at(A.g,i),c.T[i],{...c,def:!c.def},why?.[3+i])+wz(B.g,i))*pb*fb[i]))}
const med=r=>[...r].sort((a,b)=>a-b)[1];
const chance=(r,pw=1)=>{const p=r.map(x=>(1+Math.tanh(3.2*Math.log(Math.max(.05,x*pw))))/2);return p[0]*p[1]+p[0]*p[2]+p[1]*p[2]-2*p[0]*p[1]*p[2]};
/* 編成ぜんたいの働き */
function agg(A){const o={pop:FORM[A.st]?.pop||1,stab:1,help:1,info:0};A.g.forEach((n,i)=>{if(!n)return;if(i>5){const k=G[n].s.k;if(k==='救護'){o.pop*=.74;o.stab*=.9}else if(k==='士気')o.stab*=.68;else if(k==='援軍')o.help+=.3;else if(k==='情報')o.info=1}else if(i>2){const c=G[n].g.c;if(c.includes('人口'))o.pop*=.8;if(c.includes('安定'))o.stab*=.8}});return o}
/* ---- 並べる ---- */
const pool=(H,z)=>[...H].filter(n=>G[n]?.[z]);
/* おまかせ：相手を考えず、新しい順に。支えきれない分は軽いものへ */
function plain(H,e,x=0,c){const g=Array(9).fill(null);for(let r=0;r<3;r++){const l=pool(H,Z[r]).filter(n=>c?.sea||G[n][Z[r]].k!=='海'&&G[n][Z[r]].k!=='沿岸').sort((a,b)=>N[b].era-N[a].era);[1,0,2].forEach((j,k)=>{if(F.armyOpen(null,r*3+j,e))g[r*3+j]=l[k]||null})}
  for(let k=0;k<6&&heft(g)>cap(g,e,x);k++){const i=g.map((n,i)=>[n&&i<6?F.weigh(n):0,i]).sort((a,b)=>b[0]-a[0])[0][1],z=Z[Math.floor(i/3)],l=pool(H,z).filter(n=>!g.includes(n)&&F.weigh(n)<F.weigh(g[i])).sort((a,b)=>N[b].era-N[a].era);if(!l.length)break;g[i]=l[0]}return g}
/* 1か所の動かし方をすべて試し、いちばんよいもの。入れ替えも1か所と数える */
function moves(H,g,e){const o=[],on=new Set(g);for(let i=0;i<9;i++){if(!F.armyOpen(null,i,e))continue;const r=Math.floor(i/3);for(let j=i+1;j<r*3+3;j++)if(F.armyOpen(null,j,e)&&g[i]!==g[j]){const x=[...g];[x[i],x[j]]=[x[j],x[i]];o.push({g:x,i,j})}
    for(const n of pool(H,Z[r]))if(!on.has(n)){const x=[...g];x[i]=n;o.push({g:x,i,n})}if(g[i]){const x=[...g];x[i]=null;o.push({g:x,i,n:null})}}return o}
function best(H,A,B,c,pw,skip){let b=null;const v0=chance(clash(A,B,c),pw);for(const m of moves(H,A.g,c.era)){if(skip?.(m))continue;const v=chance(clash({...A,g:m.g},B,c),pw);if(v>v0+.012&&(!b||v>b.v))b={...m,v,up:v-v0}}return b}
const tune=(H,A,B,c,pw,n)=>{for(let k=0;k<n;k++){const m=best(H,A,B,c,pw);if(!m)break;A={...A,g:m.g}}return A};

/* ---- 戦場 ---- 国境の土地と、その両隣の地形が、中央・左翼・右翼になる */
F.lanesAt=(s,i)=>{const A=F.atlas(s),C=i!=null&&A.C[i];if(!C)return ['平原','平原','平原'];const l=C.nb.filter(j=>A.C[j].land).sort((a,b)=>A.C[a].x-A.C[b].x);return [A.C[l[0]]?.t||C.t,C.t,A.C[l.at(-1)]?.t||C.t]};
const kit=s=>new Set(s.own.filter(n=>G[n]));
const myUp=s=>s.f3?F.lawSum?.(s,'army')||0:0;
const fix=(s,g)=>g.map((n,i)=>n&&s.own.includes(n)&&G[n]?.[Z[Math.floor(i/3)]]&&F.armyOpen(s,i)?n:null);
const war0=s=>W(s)&&V.warOf(W(s),0);
/* いまの軍。平和なときのおまかせは、発明が増えるたびに自動で並べ直す */
F.army=s=>{const a=s.f3.ar??={g:Array(9).fill(null),st:'守る',au:true,at:-1};
  if(a.re&&!war0(s)){delete a.re;a.au=true;delete a.k}
  if(a.au&&!war0(s)){const k=s.era+':'+s.own.length+':'+roads(s);if(a.k!==k){a.g=plain(kit(s),s.era,roads(s));a.k=k}}else if(a.g.some((n,i)=>n&&!s.own.includes(n)))a.g=fix(s,a.g);return a};
F.troops=s=>s.f3?F.army(s).g.filter(Boolean):[];
const mineOf=(s,g)=>{const a=F.army(s);return {g:g||a.g,st:a.st,x:roads(s),up:myUp(s)}};
/* 相手の軍。戦の前は、その国の時代なりの並び */
const foeForm=(c)=>({草原の民:'包む',戦の民:'突破'})[c.ty]||['守る','突破','包む'][Math.floor(F.h32(c.n,'構')*3)];
F.foeArmy=(s,k)=>{const c=W(s).na[k],e=c.era,x=c.ar;if(!x||x.e!==e&&!war0(s)){arm(s,k);c.ar={g:plain(V.has(c),e),st:foeForm(c),e}}return c.ar};
/* 国々も、近くで使われている装備で軍を整える */
function arm(s,k){const c=W(s).na[k],H=V.has(c),near=new Set([...s.own,...V.alive(W(s)).flatMap(j=>[...V.has(W(s).na[j])])]);for(let r=0;r<3;r++){let need=[0,1,2].filter(l=>F.armyOpen(s,r*3+l,c.era)).length-pool(H,Z[r]).filter(n=>N[n].era>=c.era-3).length;
  for(const n of [...near].filter(n=>G[n]?.[Z[r]]&&!N[n].dip&&!N[n].path&&!H.has(n)&&N[n].era<=c.era&&!['海','沿岸'].includes(G[n][Z[r]].k)).sort((a,b)=>N[b].era-N[a].era||F.h32(c.n,a)-F.h32(c.n,b)))if(need-->0)V.learn(s,k,n,'備')}}
/* 見えている分：前列だけ。情報の支えか「物見の役所」があれば、すべて */
F.canSee=s=>agg(mineOf(s)).info>0||(F.lawSum?.(s,'eye')||0)>0;
const seen=(s,k)=>{const f=F.foeArmy(s,k);return F.canSee(s)?f:{...f,g:f.g.map((n,i)=>i<3?n:null)}};
F.foeSeen=seen;
F.front3=(s,k,att)=>{const c=F.field(s,k,undefined,att),i=c.i;return {...c,T:F.lanesAt(s,i),i}};
/* 国力の差は、並べ方で覆せるくらいに和らげる */
const pwr=(s,k)=>Math.pow(V.power(s,0)/V.power(s,k),.55);
/* 地形、都を守る力、日ごろの備え、盟友の援軍。戦いの計算（nations.js の battle）と同じもの */
const fieldOf=(s,k,c)=>{const w=W(s),h=c.i!=null&&w.na[c.def?0:k].home===c.i,P=v=>V.power(s,v),al=V.alive(w).filter(v=>v!==k&&(w.na[v].ally||w.na[v].lord===0)).reduce((a,v)=>a+P(v)*.35,0)*agg(mineOf(s)).help,
  fo=V.alive(w).filter(v=>v!==k&&(w.na[v].lord===k||V.R(w,k,v)>=60)).reduce((a,v)=>a+P(v)*.25,0),sup=Math.pow(1+al/P(0),.55)/Math.pow(1+fo/P(k),.55);
  return sup*(c.def?F.TERR[c.t].def*(h?1.35:1)*F.guard(s):1/(F.TERR[c.t].def*(h?1.25:1)))};
const defOf=(c,s,k)=>s?fieldOf(s,k,c):c.def?F.TERR[c.t].def:1/F.TERR[c.t].def;
/* 見込み。lanes=列ごとの優劣  p=2列を取れる見込み */
F.outlook3=(s,k,att,g,st)=>{const c=F.front3(s,k,att),A={...mineOf(s,g),...(st?{st}:{})},B=seen(s,k),r=clash(A,B,c),pw=pwr(s,k)*defOf(c,s,k);return {ctx:c,lanes:r.map(x=>x*pw),raw:r,p:chance(r,pw),pw,q:med(r)*pw,me:agg(A),foe:agg(B)}};
/* 本当の並びでの比べ（戦いの計算用） */
F.clash3=(s,k,c)=>{const why=[[],[],[],[],[],[]],A=mineOf(s),B=F.foeArmy(s,k),r=clash(A,B,c,why);const me=agg(A);me.pop*=F.saveUp?.(s)??1;return {r,me,foe:agg(B),why,st:A.st,over:pen(A.g,c.era,A.x)}};
/* ---- 動かす ---- 戦の前は自由、戦の間は1手に1か所 */
F.canMove=s=>!war0(s)||F.army(s).at!==s.turn;
F.move3=(s,i,n)=>{const a=F.army(s);if(s.over||!F.canMove(s)||!F.armyOpen(s,i)||n&&(!s.own.includes(n)||!G[n]?.[Z[Math.floor(i/3)]]))return false;const g=[...a.g],j=n?g.indexOf(n):-1;if(g[i]===(n||null))return false;if(j>=0){if(Math.floor(j/3)!==Math.floor(i/3))return false;[g[i],g[j]]=[g[j],g[i]]}else g[i]=n||null;a.g=g;if(war0(s)){if(a.au)a.re=1;a.at=s.turn}a.au=false;return true};
/* 構えを選ぶ：手持ちで自動的に並ぶ。戦の間は構えだけが変わり、1か所ぶんと数える */
F.formPlan=(s,st,k)=>{const x=roads(s),H=kit(s);if(k==null)return {g:plain(H,s.era,x),st};const c=F.front3(s,k),B=seen(s,k);const A=tune(H,{g:plain(H,s.era,x,c),st,x,up:myUp(s)},B,c,pwr(s,k)*defOf(c,s,k),5);return {g:A.g,st}};
F.setForm=(s,st,k)=>{if(s.over||!FORM[st]||!F.canMove(s))return false;const a=F.army(s);if(war0(s)){if(a.st===st)return false;a.st=st;a.at=s.turn;return true}const p=F.formPlan(s,st,k);a.g=p.g;a.st=st;a.au=k==null;delete a.k;return true};
F.autoArmy=s=>{if(war0(s))return false;const a=F.army(s);a.au=true;delete a.k;F.army(s);return true};
/* 参謀：いちばん苦しい列と、その理由。答えは言わない */
F.advice3=(s,k)=>{const o=F.outlook3(s,k),a=F.army(s),B=seen(s,k),u=F.haul(s);if(u.use>u.max)return {t:`兵站が${u.use-u.max}足りず、全体の力が落ちている`};
  const i=[0,1,2].sort((x,y)=>Math.abs(o.lanes[x]-.97)-Math.abs(o.lanes[y]-.97))[0],m=at(a.g,i),f=at(B.g,i),fw=f.w&&G[f.w].w,mw=m.w&&G[m.w].w;
  if(!m.w&&F.armyOpen(s,i))return {l:i,t:`${LANE[i]}の前列が空いている`};if(o.lanes.filter(x=>x>1.12).length>=2)return null;
  if(fw&&mw&&(BEAT[fw.k].includes(mw.k)||fw.c.includes(mw.k)))return {l:i,t:`${LANE[i]}の「${m.w}」は、相手の「${f.w}」に弱い`};
  if(fw){const b=Object.keys(BEAT).filter(z=>BEAT[z].includes(fw.k)&&Object.keys(G).some(n=>G[n].w?.k===z&&N[n].era<=s.era));if(b.length&&!(mw&&b.includes(mw.k)))return {l:i,t:`${LANE[i]}の相手は${fw.k}。${b.join('か')}なら押せる`}}
  return {l:i,t:`${LANE[i]}が、勝ち負けの分かれ目になりそうだ`}};
/* 参謀に任せる：苦しい列だけを見て、1か所直す（最善とは限らない） */
F.staffMove=(s,k)=>{if(!F.canMove(s))return null;const c=F.front3(s,k),a=F.army(s),A=mineOf(s),B=seen(s,k),r=clash(A,B,c),worst=r.indexOf(med(r)),m=best(kit(s),A,B,c,pwr(s,k)*defOf(c,s,k),m=>m.j!=null||m.i%3!==worst);if(!m)return null;a.g=m.g;if(war0(s)){if(a.au)a.re=1;a.at=s.turn}a.au=false;return m};
/* 進言：今の材料で作れる、この相手に効く装備 */
F.counsel=(s,k)=>{const c=F.front3(s,k),A=mineOf(s),B=seen(s,k),pw=pwr(s,k)*defOf(c,s,k),sc=r=>chance(r,pw)+.12*r.reduce((a,x)=>a+Math.log(x),0),v0=sc(clash(A,B,c));let b=null;for(const x of F.ways(s))for(const z of F.slots(x.n)){const r=Z.indexOf(z);for(let l=0;l<3;l++){const i=r*3+l;if(!F.armyOpen(s,i))continue;const g=[...A.g];g[i]=x.n;const u=sc(clash({...A,g},B,c))-v0;if(u>.04&&(!b||u>b.u))b={u,z,l,n:x.n}}}
  if(!b)return null;const g=G[b.n][b.z],f=at(B.g,b.l),fw=f.w&&G[f.w].w;return {z:b.z,g:b.u,t:`${LANE[b.l]}で${b.z==='w'?fw&&(BEAT[g.k].includes(fw.k)||g.c.includes(fw.k))?`相手の「${f.w}」に勝てる武器`:g.a.includes(c.T[b.l])?`${c.T[b.l]}に合う武器`:'役に立つ武器':b.z==='g'?fw&&g.a.includes(fw.k)?`相手の「${f.w}」を抑える守り`:'役に立つ守り':`${g.k}の支え`}`}};
/* ---- 相手も学ぶ ---- 前の戦いで見たこちらの並びに合わせ、次に1か所だけ直す。穏やかは3手、標準は2手、過酷は毎手 */
const PACE={穏やか:3,標準:2,過酷:1};
F.foeLearn=(s,x,k,c)=>{const n=W(s).na[k],f=F.foeArmy(s,k);if(x.nx3){f.g=x.nx3.g;x.nx3=null}
  return ()=>{const saw=F.army(s);x.saw3={g:[...saw.g],st:saw.st};if((x.t+1)%(PACE[s.diff]||2))return;const m=best(V.has(n),f,x.saw3,{...c,def:!c.def},1/pwr(s,k));if(m)x.nx3={g:m.g,i:m.i,j:m.j??null,n:m.n??null}}};
F.nextFoe=(s,k)=>{const x=W(s)&&V.warOf(W(s),0,k),m=x?.nx3;if(!m||!F.canSee(s))return null;const p=i=>`${LANE[i%3]}の${ROW[Math.floor(i/3)]}`;return m.j!=null?`${LANE[m.i%3]}と${LANE[m.j%3]}の${ROW[Math.floor(m.i/3)]}を入れ替える`:m.n?`${p(m.i)}を「${m.n}」に替える`:`${p(m.i)}を退かせる`};
/* 今までの呼び名。中央の列を、軍の顔とする */
const e0=F.eqNow;F.eqNow=s=>{if(!s.f3)return e0(s);const o={},x=at(F.army(s).g,1);for(const z of Z)if(x[z])o[z]=x[z];return o};
F.army3={clash,agg,lane,plain,best,tune,moves,chance,med,cap,heft,pen,open,mineOf,kit,at};
F.ACH.push(['三つの列','左翼・中央・右翼のすべてを取って、戦いに勝つ',s=>!!s.f3?.sweep]);
})();
