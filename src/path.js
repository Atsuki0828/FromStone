/* 文明の道・世界地図・星の船のほかの結末。trial.js の後に重ねる。
   s.paths=[{e:選んだ時代,p:道}]  s.pathInv={専用発明:1}  s.map={o:[自国のマス],c:[[他文明のマス]],t:最後に開拓した手}  s.ends=[結末]  s.greenT=緑が続いた手数 */
(()=>{
const F=globalThis.FS,{N,E,SC,R,key}=F,X=F.X;
/* tag=[主の印,副の印] inv=時代ごとの専用発明 feat=相性のよい土地 */
const PATH={
 海洋:{k:'海',pop:1.6,tag:['水','動'],inv:['三段櫂船','造船所','定期航路'],feat:'港',word:'海',d:'波の向こうに、いつも次の岸がある。',good:'交易協定の収入が5割増し',bad:'寒波が重くなる',weak:{寒波:.35}},
 商業:{k:'商',pop:1,tag:['商','工'],inv:['隊商宿','商館','証券取引所'],feat:'鉱山',word:'市',d:'値段をつけられないものだけが、足りない。',good:'他文明との友好が上がりやすい',bad:'恐慌と反乱が重くなる',weak:{恐慌:.35,反乱:.25}},
 学問:{k:'学',pop:.5,tag:['学','医'],inv:['学堂','天文台','研究所'],feat:'遺跡',word:'学び',d:'わからない、と言える者がいちばん敬われる。',good:'次の時代に要る知識の蓄えが1割少ない',bad:'食料の収入が4%減る',weak:{}},
 農業:{k:'農',pop:1.8,tag:['食','信'],inv:['千枚田','輪作','農業試験場'],feat:'沃土',word:'大地',d:'急がない。種は、急がせても芽を出さない。',good:'環境が上がる',bad:'知識が25%、資材が12%減る',weak:{}},
 城塞:{k:'城',pop:.92,tag:['兵','火'],inv:['見張り塔','山城','要塞鉄道'],feat:'薬草の森',word:'砦',d:'門は重く、門の内側は静かだ。',good:'安定が上がり、襲来に強い',bad:'他文明との友好が下がりやすい',weak:{}}};
const STAGE=[3,5,7],PN=Object.keys(PATH);
for(const p of PN)for(const n of PATH[p].inv)N[n].path=p;
const cur=s=>s.paths?.at(-1)?.p||null;
/* 道の強さ。今の道は15%、続けるごとに+5%。前の道は5%ずつ残る */
const level=(s,p)=>{const l=s.paths||[];if(!l.length)return 0;const c=cur(s);let k=0;for(let i=l.length-1;i>=0&&l[i].p===c;i--)k++;return p===c?.15+.05*(k-1):.05*l.filter(x=>x.p===p).length};
F.PATH=PATH;F.path=cur;F.pathLv=level;
/* まだ選んでいない分かれ道 */
F.pathDue=s=>STAGE.find(e=>s.era>=e&&!(s.paths||[]).some(x=>x.e===e))??null;
const hash=(s,...k)=>{let h=(s.seed0||1)>>>0;for(const c of k.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)/4294967296};
const CNT={};for(const n in N)for(const t of N[n].tags)CNT[t]=(CNT[t]||0)+1;
const suit=(s,p)=>{const t=PATH[p].tag,own=s.own.filter(n=>N[n].era<=s.era),c=x=>own.filter(n=>N[n].tags.includes(x)).length/CNT[x],b=x=>(F.active?.(s)||s.board).filter(q=>q&&N[q.n].tags.includes(x)).reduce((a,q)=>a+Math.min(1,(q.w??1)*2),0);return c(t[0])*8+c(t[1])*3+b(t[0])*1.2+b(t[1])*.5};
/* 3つの候補：行いに合う道2つ（続けている道は必ず入る）と、普段と違う道1つ。seen=これまでの周で選んだ回数 */
F.pathOptions=(s,seen={})=>{
  const e=F.pathDue(s);if(e==null)return null;if(s.pathOpt?.e===e)return s.pathOpt.l;
  const l=PN.filter(p=>p!=='海洋'||s.world!=='群雄の平原').sort((a,b)=>suit(s,b)-suit(s,a)),c=cur(s),two=c?[c,...l.filter(p=>p!==c)].slice(0,2):l.slice(0,2);
  const odd=l.filter(p=>!two.includes(p)).sort((a,b)=>(seen[a]||0)-(seen[b]||0)||suit(s,a)-suit(s,b)||hash(s,e,a)-hash(s,e,b))[0];
  s.pathOpt={e,l:[...two,odd]};return s.pathOpt.l;
};
F.takePath=(s,p)=>{
  const e=F.pathDue(s);if(e==null||!F.pathOptions(s).includes(p))return null;const was=cur(s),n=PATH[p].inv[STAGE.indexOf(e)];
  (s.paths??=[]).push({e,p});(s.pathInv??={})[n]=1;delete s.pathOpt;if(s.tr)s.tr.c={};
  F.note(s,was===p?`${PATH[p].word}の道を、さらに進む。`:`${PATH[p].word}の道を選ぶ。`,'path');return n;
};
F.pathName=s=>{const l=(s.paths||[]).map(x=>PATH[x.p].word).filter((x,i,a)=>x!==a[i-1]);return !l.length?null:l.length===1?`${l[0]}に生きた文明`:`${l.slice(0,-1).join('から')}から${l.at(-1)}へ歩んだ文明`};

/* ---- 世界地図 ---- 5×4。種から決まり、災いや出来事の乱数には触れない */
const W=5,H=4,HOME=11,CIV=[3,9,15],TER={川:['川','川辺'],山:['山','山地'],森:['森','森'],野:['野','平野'],海:['海','入江'],丘:['丘','丘陵'],道:['野','平野']};
const FEAT={
 港:{k:'港',tag:'商',d:'潮の引かない、深い入江。',inc:{mat:1,food:.6}},
 沃土:{k:'沃',tag:'食',d:'黒く湿った、よい匂いのする土。',inc:{food:1.5}},
 鉱山:{k:'鉱',tag:'工',d:'岩肌に、光る筋が走っている。',inc:{mat:1.5}},
 薬草の森:{k:'薬',tag:'医',d:'名前のない草が、足もとに茂っている。',lvl:{stab:2,env:2}},
 遺跡:{k:'跡',tag:'学',d:'誰が建てたのか、もう誰も知らない。',inc:{know:1.4}}};
F.FEAT=FEAT;F.MAP={W,H,HOME,CIV};
const near=i=>{const r=[];if(i%W)r.push(i-1);if(i%W<W-1)r.push(i+1);if(i>=W)r.push(i-W);if(i<W*(H-1))r.push(i+W);return r};
const memo=new WeakMap();
/* 地形と特色。特色は8か所で、港は海のない大地には出ない */
F.mapCells=s=>{
  let m=memo.get(s);if(m&&m.k===s.seed0+s.world)return m.l;
  const bag={大河のほとり:'川川野野森山海丘道',絶海の島々:'海海海海森山丘川道',鉄なき大地:'野野丘丘森川海道道',獣なき大地:'川川野森森山丘海道',凍てつく大地:'森森山山丘海川野道',火の山の島:'山山山海海森丘川道',群雄の平原:'野野野道道丘川森山'}[s.world]||'川川野野森山海丘道';
  const l=Array.from({length:W*H},(_,i)=>({i,t:TER[bag[Math.floor(hash(s,'地',i)*bag.length)]][0],f:null}));l[HOME].t='野';
  const free=l.filter(c=>c.i!==HOME&&!CIV.includes(c.i)).sort((a,b)=>hash(s,'特',a.i)-hash(s,'特',b.i)),sea=s.world!=='群雄の平原';
  const fs=[...(sea?['港','港']:['鉱山','沃土']),'沃土','沃土','鉱山','薬草の森','遺跡','遺跡'];
  fs.forEach((f,j)=>{free[j].f=f;if(f==='港')free[j].t='海';if(f==='鉱山')free[j].t='山';if(f==='薬草の森')free[j].t='森';if(f==='沃土'&&free[j].t!=='川')free[j].t='野';if(f==='遺跡'&&free[j].t==='海')free[j].t='丘'});
  memo.set(s,{k:s.seed0+s.world,l});return l;
};
const land0=()=>({o:[HOME],c:CIV.map(x=>[x]),t:0});
F.mapOwner=(s,i)=>s.map.o.includes(i)?'me':s.map.c.findIndex(l=>l.includes(i));
F.canSettle=(s,i)=>s.era>=1&&F.mapOwner(s,i)===-1&&near(i).some(j=>s.map.o.includes(j));
F.settleCost=s=>Math.round(5*SC[s.era]*(1+s.era*.16)*(1+.12*(s.map.o.length-1)));
F.settle=(s,i)=>{
  if(s.over||!F.canSettle(s,i))return 'no';if(s.map.t===s.turn)return 'ap';const c=F.settleCost(s);if(s.mat<c)return 'mat';
  s.mat-=c;s.map.t=s.turn;s.map.o.push(i);const x=F.mapCells(s)[i];F.note(s,x.f?`${x.f}のある地を拓く。`:'新しい地を拓く。','map');return 'ok';
};
const good=(s,f)=>{const p=cur(s);return p&&PATH[p].feat===f?1.5:1};
/* 自国のマスから毎手入るもの */
F.mapGain=s=>{const g={food:0,mat:0,know:0,stab:0,env:0},k=SC[s.era];for(const i of s.map?.o||[]){if(i===HOME)continue;const f=FEAT[F.mapCells(s)[i].f];if(!f){g.food+=.25*k;continue}const m=good(s,F.mapCells(s)[i].f);for(const a in f.inc||{})g[a]+=f.inc[a]*k*m;for(const a in f.lvl||{})g[a]+=f.lvl[a]*m}return g};
/* 他文明も少しずつ広がる。港と自国のとなりの最後の1マスは奪わない */
function spread(s){
  const C=F.mapCells(s);s.civs?.slice(0,3).forEach((c,j)=>{const l=s.map.c[j],max=Math.min(4,1+Math.floor((c.era+.5)/2));if(!c.met||l.length>=max||(s.turn+j*3)%6)return;
    const o=[...new Set(l.flatMap(near))].filter(i=>F.mapOwner(s,i)===-1&&C[i].f!=='港'&&i!==HOME).sort((a,b)=>hash(s,'広',j,a)-hash(s,'広',j,b));
    const mine=[...new Set(s.map.o.flatMap(near))].filter(i=>F.mapOwner(s,i)===-1);const i=o.find(i=>!(mine.length<=1&&mine.includes(i)));if(i!=null)l.push(i)});
}

/* ---- 結末 ---- */
const ports=s=>(s.map?.o||[]).filter(i=>F.mapCells(s)[i].f==='港').length;
const END={
 世界をつなぐ交易網:{k:'交易網',d:'現代で、3つの文明すべてと交易協定を結び、友好を70以上にし、港を1つ以上持つ。',
  need:s=>{const c=s.civs||[];return [['交易協定',`${c.filter(x=>x.pact).length}/3`,c.every(x=>x.pact)],['友好70以上の文明',`${c.filter(x=>x.rel>=70).length}/3`,c.every(x=>x.rel>=70)],s.world==='群雄の平原'?['拓いた地',`${s.map.o.length-1}/5`,s.map.o.length>5]:['拓いた港',`${Math.min(1,ports(s))}/1`,ports(s)>=1]]}},
 緑の星:{k:'緑の星',d:'現代で、環境80以上を10手つづける。',need:s=>[['環境80以上が続いた手',`${s.greenT||0}/10`,(s.greenT||0)>=10]]}};
F.END=END;F.cleared=s=>!!(s.won||s.ends?.length);
F.checkEnd=s=>{if(s.era<9)return null;for(const n in END)if(!(s.ends||[]).includes(n)&&END[n].need(s).every(x=>x[2])){(s.ends??=[]).push(n);s.endTurn??=s.turn;F.note(s,`結末「${n}」にたどり着く。`,'era');return n}return null};

/* ---- 計算への割り込み ---- */
const old={init:X.init,migrate:X.migrate,mult:X.mult,rates:X.rates,locked:X.locked,need:X.need,help:X.help,turn:X.turn};
const fill=s=>{s.paths??=[];s.pathInv??={};s.map??=land0();s.ends??=[]};
X.init=s=>{old.init(s);fill(s)};X.migrate=s=>{old.migrate(s);fill(s)};
X.locked=(s,n)=>N[n].path&&!s.pathInv?.[n]?'path':old.locked(s,n);
X.goals=s=>Object.keys(s.pathInv||{});
X.mult=(s,n,i)=>{let m=old.mult(s,n,i);if(s.paths?.length)for(const p of PN){const v=level(s,p);if(v){const t=PATH[p].tag,x=N[n].tags;if(x.includes(t[0]))m+=v;else if(x.includes(t[1]))m+=v/2}}return m};
/* 今の道の印を分け合う隣どうしは、結びつきが2倍になる */
X.bond=(s,a,b)=>{const p=cur(s);return p&&PATH[p].tag.some(t=>F.tagsOf(s,a).includes(t)&&F.tagsOf(s,b).includes(t))?2:1};
X.rates=(s,t)=>{
  const l={...old.rates(s,t)},p=cur(s),k=SC[s.era],g=F.mapGain(s);
  if(p==='海洋')for(const c of s.civs||[])if(c.met&&c.pact){t.mat+=1.1*k;t.food+=.6*k}
  if(p==='学問')t.food*=.96;if(p==='農業'){t.know*=.75;t.mat*=.88;l.env=(l.env||0)+6}if(p==='城塞')l.stab=(l.stab||0)+5;
  t.food+=g.food;t.mat+=g.mat;t.know+=g.know;l.stab=(l.stab||0)+g.stab;l.env=(l.env||0)+g.env;return l};
X.need=(s,c)=>old.need(s)*(1+(PATH[cur(s)]?.weak[c]||0));
X.help=(s,c)=>old.help(s,c)+(c==='襲来'&&cur(s)==='城塞'?.25:0);
/* 多く要る道の上乗せは、はじめは軽く、時代とともに重くなる。8手より長く足踏みすると、1手ごとに1割ずつ軽くなる（行き止まりを作らない） */
F.popMul=(p,era)=>{const v=PATH[p]?.pop||1;return v<=1?v:1+(v-1)*(era<5?.55:era<7?.9:1.35)};
X.pop=s=>{const v=F.popMul(cur(s),s.era);return v<=1?v:1+(v-1)*Math.max(0,1-.1*Math.max(0,s.turn-s.eraTurn-8))};
X.lore=s=>cur(s)==='学問'?.9:1;
X.turn=(s,ev)=>{old.turn(s,ev);const p=cur(s);for(const c of s.civs||[])if(c.met){if(p==='商業')c.rel=Math.min(100,c.rel+.4);if(p==='城塞')c.rel=Math.max(-100,c.rel-.35)}
  spread(s);if(s.era>=9)s.greenT=s.env>=80?(s.greenT||0)+1:0;const n=F.checkEnd(s);if(n)ev.push({k:'end',n})};
/* おすすめが道を後押しする強さ。道の印で盤面の6割が埋まったら弱める */
X.lean=s=>{const p=cur(s);if(!p)return null;const [a,b]=PATH[p].tag,is=n=>N[n].tags.includes(a)?1:N[n].tags.includes(b)?.55:0,have=s.board.filter(c=>c&&is(c.n)).length/s.board.length,w=(PATH[p].lean||5)*(have<.6?1:.35);return n=>N[n].path===p?w*1.6:is(n)*w};
F.ACH.push(['分かれ道','文明の道を選ぶ',s=>s.paths?.length>=1],['一筋の道','同じ道を3度つづけて選ぶ',s=>s.paths?.length===3&&new Set(s.paths.map(x=>x.p)).size===1],['寄り道の達人','3つの違う道を歩む',s=>new Set((s.paths||[]).map(x=>x.p)).size===3],['地図の余白','地図で8つの地を拓く',s=>s.map?.o.length>8],['つながる世界','「世界をつなぐ交易網」にたどり着く',s=>(s.ends||[]).includes('世界をつなぐ交易網')],['もうひとつの星','「緑の星」の結末にたどり着く',s=>(s.ends||[]).includes('緑の星')]);
})();
