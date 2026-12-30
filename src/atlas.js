/* 大陸の生成。seed0 と大地の名前だけから決まり、保存には入れない。
   マスは不規則な地域（点を散らし、いちばん近い点で分ける）。海岸線と境は、同じ辺なら同じ形に崩す */
(()=>{
const F=globalThis.FS,W=360,H=440,CX=9,CY=11,NUM=CX*CY;
const TERR={平原:{k:'平',food:1.5,mat:.7,d:'どこまでも見渡せる。実りは多く、守るものは何もない。',def:.9},流域:{k:'川',food:2.3,mat:.6,d:'大河が運ぶ黒い土。文明は、こういう場所から始まる。',def:1},森林:{k:'森',food:.9,mat:1.3,d:'深い森。木は船になり、炭になり、隠れ家になる。',def:1.15},丘陵:{k:'丘',food:.8,mat:1.6,d:'うねる丘。掘れば何かが出る。',def:1.25},砂漠:{k:'砂',food:.2,mat:.5,d:'昼は焼け、夜は凍る。水のありかを知る者だけが渡れる。',def:1.2},雪原:{k:'雪',food:.3,mat:.7,d:'一年の半分は白い。火を絶やさない者だけが住める。',def:1.3},山脈:{k:'山',food:.1,mat:1.8,d:'空を区切る岩の壁。こちらとあちらで、言葉まで違う。',def:1.7}};
/* 地形を越えるのに要る発明（どれか1つ） */
const PASS={山脈:['車輪','街道','火薬','鉄道'],砂漠:['井戸','灌漑','馬','水道橋'],雪原:['毛皮','木炭','織物','住居']};
const SHIP=[['蒸気船',99],['外洋船',5],['羅針盤',3],['三段櫂船',3],['帆船',2],['丸木舟',1]];
const RES={馬:{k:'馬',era:3,tag:['兵','動'],sub:'鉄道',d:'風のように走る群れ。'},鉄:{k:'鉄',era:3,tag:['工','兵'],sub:'樹脂',d:'赤い石を焼くと、青銅より強い刃になる。'},香料:{k:'香',era:5,tag:['商','医'],sub:'冷蔵庫',d:'ひと握りが、金と同じ重さで売れる。'},石炭:{k:'炭',era:7,tag:['火','工'],sub:'水力発電',d:'燃える黒い石。'},石油:{k:'油',era:8,tag:['動','工'],sub:'太陽光発電',d:'地の底の黒い水。'}};
const h32=(...k)=>{let h=2166136261;for(const c of k.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;h=Math.imul(h,3266489917)>>>0;return ((h^h>>>16)>>>0)/4294967296};
const smooth=t=>t*t*(3-2*t);
function noise(z,x,y){const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b),g=(i,j)=>h32(z,i,j);return (g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v}
const fbm=(z,x,y)=>noise(z,x,y)*.55+noise(z+'b',x*2.1,y*2.1)*.3+noise(z+'c',x*4.3,y*4.3)*.15;
/* 辺を不規則に崩す。両側の地域で同じ形になるよう、端点の並びをそろえてから作る */
function rough(z,a,b,amp){const f=a[0]<b[0]||a[0]===b[0]&&a[1]<b[1],p=f?a:b,q=f?b:a;
  const go=(p,q,d,k)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d===0||L<4)return [q];const o=(h32(z,p[0].toFixed(1),p[1].toFixed(1),q[0].toFixed(1),k)-.5)*L*amp,m=[(p[0]+q[0])/2-(q[1]-p[1])/L*o,(p[1]+q[1])/2+(q[0]-p[0])/L*o];return [...go(p,m,d-1,k+'l'),...go(m,q,d-1,k+'r')]};
  const l=[p,...go(p,q,3,'')];return f?l:l.reverse()}
const SY=['ア','ル','カ','ヴェ','ナ','タ','オ','ラ','ミ','ス','ト','エ','リ','ノ','サ','ム','ガ','イ','ロ','ネ','キ','ド','マ','シ','ウ','ハ','レ','ベ'];
const word=(z,n)=>{let w='';for(let i=0;i<n;i++){let c;let k=0;do c=SY[Math.floor(h32(z,i,k++)*SY.length)];while(w.endsWith(c));w+=c}return w};
const SET={大河のほとり:{land:.55,blob:3},絶海の島々:{land:.42,blob:8},鉄なき大地:{land:.55,blob:3},獣なき大地:{land:.55,blob:3},凍てつく大地:{land:.56,blob:3,cold:.2},火の山の島:{land:.48,blob:4,mt:.08},群雄の平原:{land:.66,blob:2,mt:-.07}};
function make(z,world){
  const o=SET[world]||SET.大河のほとり,cw=W/CX,ch=H/CY,P=[];
  for(let i=0;i<NUM;i++)P.push([(i%CX+.5+(h32(z,'x',i)-.5)*.78)*cw,(Math.floor(i/CX)+.5+(h32(z,'y',i)-.5)*.78)*ch]);
  const C=P.map((p,i)=>{ /* いちばん近い点で分ける */
    let poly=[[0,0,-1],[W,0,-1],[W,H,-1],[0,H,-1]];
    for(let j=0;j<NUM;j++){if(j===i)continue;const q=P[j];if(Math.hypot(q[0]-p[0],q[1]-p[1])>cw*4)continue;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=q[0]-p[0],ny=q[1]-p[1],s=v=>(v[0]-mx)*nx+(v[1]-my)*ny,out=[];
      for(let k=0;k<poly.length;k++){const a=poly[k],b=poly[(k+1)%poly.length],sa=s(a),sb=s(b);if(sa<=0)out.push(a);if(sa<=0!==sb<=0){const t=sa/(sa-sb),c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];out.push(sa<=0?[...c,j]:[...c,a[2]])}}
      poly=out}
    return {i,x:p[0],y:p[1],poly,nb:[...new Set(poly.map(v=>v[2]).filter(j=>j>=0))]}});
  /* 陸と海：いくつかの塊に雑音を重ね、高い順に決まった割合を陸にする */
  const B=[];for(let b=0;b<o.blob;b++)B.push([.17+.66*h32(z,'bx',b),(b+.5+(h32(z,'by',b)-.5)*.7)/o.blob*.9+.05,(o.blob>5?.16:.3)+h32(z,'br',b)*.14]);
  if(o.blob<5)for(let i=0;i<B.length;i++)B[i][0]=i%2?.3+.12*h32(z,'q',i):.58+.14*h32(z,'q',i);
  const edge=c=>Math.min(c.x/W,1-c.x/W,c.y/H,1-c.y/H);
  C.forEach(c=>{const u=c.x/W,v=c.y/H;c.el=Math.max(...B.map(b=>1-Math.hypot((u-b[0])*1.05,(v-b[1])*1.15)/b[2]))*.42+fbm(z+'e',u*4.2,v*5)*1.15-(edge(c)<.07?.55:0)});
  const lim=[...C].sort((a,b)=>b.el-a.el)[Math.round(NUM*o.land)].el;C.forEach(c=>c.land=c.el>lim);
  C.forEach(c=>{if(c.land&&!c.nb.some(j=>C[j].land)&&h32(z,'lone',c.i)<.35)c.land=false});
  /* 続きの陸ごとに番号 */
  let g=0;const G=[];C.forEach(c=>{if(!c.land||c.g!=null)return;const q=[c],m=[];c.g=g;while(q.length){const a=q.pop();m.push(a.i);for(const j of a.nb)if(C[j].land&&C[j].g==null){C[j].g=g;q.push(C[j])}}G.push(m);g++});
  const L=C.filter(c=>c.land);
  /* 山脈：尾根の形をした雑音の高いところ */
  L.forEach(c=>{const n=fbm(z+'r',c.x/W*2.6,c.y/H*3.1);c.rg=1-Math.abs(2*n-1)*2.4+(c.nb.every(j=>C[j].land)?.12:0)});
  const rs=[...L].sort((a,b)=>b.rg-a.rg),mt=Math.round(L.length*(.15+(o.mt||0)));rs.forEach((c,i)=>c.t=i<mt&&G[c.g].length>4?'山脈':i<mt*2.1?'丘陵':null);
  L.forEach(c=>{if(c.t)return;const lat=c.y/H,m=fbm(z+'m',c.x/W*3,c.y/H*3.4),cold=(o.cold||0)+(lat<.2?1:lat>.92?.8:lat<.28?.4:0);c.t=cold>.75||cold>.3&&m>.52||(o.cold&&lat<.45)?'雪原':m<.4&&lat>.42&&lat<.82?'砂漠':m>.56?'森林':'平原'});
  /* 川：山から海へ。海までの遠さが減るほうへ流れる */
  const ds=C.map(c=>c.land?1e9:0),qq=C.filter(c=>!c.land).map(c=>c.i);while(qq.length){const a=qq.shift();for(const j of C[a].nb)if(ds[j]>ds[a]+1){ds[j]=ds[a]+1;qq.push(j)}}
  const src=L.filter(c=>c.t==='山脈'||c.t==='丘陵').sort((a,b)=>ds[b.i]-ds[a.i]||h32(z,'s',a.i)-h32(z,'s',b.i)),riv=[],wet=new Set();
  for(const s0 of src){if(riv.length>=4)break;if(ds[s0.i]<2||wet.has(s0.i)||s0.nb.some(j=>wet.has(j)))continue;const p=[s0.i];let c=s0;while(ds[c.i]>0){const n=c.nb.filter(j=>ds[j]<ds[c.i]).sort((a,b)=>(C[a].t==='山脈')-(C[b].t==='山脈')||h32(z,'f',a)-h32(z,'f',b))[0];if(n==null)break;p.push(n);c=C[n];if(wet.has(n))break}
    if(p.length<3)continue;riv.push(p);p.forEach(i=>{if(C[i].land){wet.add(i);C[i].riv=true;if(C[i].t!=='山脈'&&i!==s0.i)C[i].t='流域'}})}
  L.forEach(c=>{const sea=c.nb.filter(j=>!C[j].land).length;c.coast=sea>0;const r=c.poly.map(v=>v[2]).filter(j=>j>=0).map(j=>C[j].land);let ch=0;r.forEach((x,k)=>{if(x!==r[(k+1)%r.length])ch++});c.gate=ch>=4&&sea>=2;c.oas=c.t==='砂漠'&&h32(z,'oa',c.i)<.34});
  /* 資源 */
  const like={馬:c=>c.t==='平原'||c.t==='流域'?1:0,鉄:c=>c.t==='丘陵'||c.t==='山脈'?1:0,香料:c=>(c.t==='森林'||c.oas)&&c.y/H>.3?1:c.t==='森林'?.4:0,石炭:c=>c.t==='丘陵'||c.t==='森林'?1:c.t==='雪原'?.5:0,石油:c=>c.t==='砂漠'||c.t==='雪原'?1:c.coast?.35:0};
  for(const r in RES){const l=L.filter(c=>!c.res&&like[r](c)>0).sort((a,b)=>like[r](b)+h32(z,r,b.i)*.8-like[r](a)-h32(z,r,a.i)*.8),k=world==='鉄なき大地'&&r==='鉄'?1:world==='獣なき大地'&&r==='馬'?1:4,p=[];for(const c of l){if(p.length>=k)break;if(p.some(q=>q.nb.includes(c.i)))continue;c.res=r;p.push(c)}}
  L.forEach(c=>{const s=word(z+'n'+c.i,2+(h32(z,'l',c.i)>.6)),i=G[c.g].length;c.nm=s+(c.gate?'地峡':i<=2?'島':c.t==='山脈'?'山':c.oas?'の泉':c.riv?'川':c.coast&&c.nb.filter(j=>!C[j].land).length>=c.nb.length*.6?'岬':{平原:'平野',森林:'の森',丘陵:'の丘',砂漠:'砂漠',雪原:'雪原'}[c.t]||'')});
  /* 出発地：自国は広い陸で、行き止まりでない所。ほかは互いに離す */
  const ok=c=>c.t!=='山脈'&&c.t!=='砂漠'&&c.t!=='雪原'&&c.nb.filter(j=>C[j].land&&C[j].t!=='山脈').length>=2,big=Math.max(...G.map(m=>m.length)),st=[];
  const cand=L.filter(ok),free=c=>c.nb.filter(j=>C[j].land&&!PASS[C[j].t]).length,me=[3,2,1].reduce((r,k)=>r.length?r:cand.filter(c=>G[c.g].length>=Math.min(9,big)&&free(c)>=k),[]).sort((a,b)=>h32(z,'me',a.i)+(a.t==='流域'?-.25:0)-h32(z,'me',b.i)-(b.t==='流域'?-.25:0))[0]||cand[0]||L[0];st.push(me);
  while(st.length<6){const n=L.filter(c=>!st.includes(c)&&c.t!=='山脈'&&(ok(c)||st.length>4)).map(c=>[c,Math.min(...st.map(q=>Math.hypot(q.x-c.x,q.y-c.y)))*(.85+h32(z,'st',c.i)*.3)]).sort((a,b)=>b[1]-a[1])[0];if(!n||n[1]<cw*1.3)break;st.push(n[0])}
  /* 描く形 */
  C.forEach(c=>{const pts=[];c.edge={};c.poly.forEach((v,k)=>{const n=c.poly[(k+1)%c.poly.length],j=v[2],sea=j>=0&&c.land!==C[j].land,l=j<0?[v,n]:rough(z,v,n,sea?.85:.5);if(j>=0)c.edge[j]=l.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');pts.push(...l.slice(0,-1))});c.path='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z'});
  return {W,H,C,G,L:L.map(c=>c.i),riv,st:st.map(c=>c.i)};
}
const memo=new Map();
F.atlas=s=>{const k=s.seed0+'|'+s.world;let a=memo.get(k);if(!a){a=make(k,s.world);if(memo.size>6)memo.clear();memo.set(k,a)}return a};
/* 舟で渡れる海の広さ */
F.shipRange=(has,plus=0)=>{const x=SHIP.find(([n])=>has(n));return x?x[1]+plus:0};
F.canPass=(has,t)=>!PASS[t]||PASS[t].some(has);
/* 手の届く土地。out=[{i,sea,block}] block は越えられない理由 */
F.frontier=(A,mine,has,plus=0)=>{
  const M=new Set(mine),out=new Map(),R=F.shipRange(has,plus);
  for(const i of M)for(const j of A.C[i].nb)if(A.C[j].land&&!M.has(j)&&!out.has(j))out.set(j,{i:j,block:F.canPass(has,A.C[j].t)?null:A.C[j].t});
  let ring=new Set(),seen=new Set();for(const i of M)for(const j of A.C[i].nb)if(!A.C[j].land)ring.add(j);
  for(let d=1;d<=Math.min(12,R+1)&&ring.size;d++){const nx=new Set();for(const a of ring){seen.add(a);for(const j of A.C[a].nb){if(A.C[j].land){if(!M.has(j)&&!out.has(j))out.set(j,{i:j,sea:d,block:d>R?'海':F.canPass(has,A.C[j].t)?null:A.C[j].t})}else if(!seen.has(j)&&!ring.has(j))nx.add(j)}}ring=nx}
  return [...out.values()];
};
Object.assign(F,{TERR,PASS,RES,SHIP,h32,mkName:word});
})();
