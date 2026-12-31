/* 政治体制・他文明・選択のある出来事。engine.js の計算に FS.X として割り込む */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,own=(s,n)=>s.own.includes(n);
const rnd=s=>{s.seed=(s.seed*1664525+1013904223)>>>0;return s.seed/4294967296};
const pick=(s,a)=>a[Math.floor(rnd(s)*a.length)];

/* ---- 政治体制 ---- need=採用に要る発明  tag=印の強化  stat=収入の倍率  lvl=水準の増減 */
const GOV={
 寄り合い:{need:null,tag:{},stat:{},lvl:{stab:4},d:'火のまわりで、みんなで決める。'},
 神権政治:{need:'神殿',tag:{信:.39},stat:{know:-.12},lvl:{stab:4},d:'神の言葉が、そのまま掟になる。'},
 王政:{need:'王',tag:{兵:.33},stat:{mat:.12},lvl:{stab:-2},d:'ひとりの決断は速い。正しいとは限らない。'},
 共和政:{need:'民主制',tag:{学:.2,商:.13},stat:{},lvl:{stab:4},d:'決まるまでが長く、決まれば強い。'},
 帝政:{need:'帝国',tag:{兵:.26,商:.13},stat:{mat:.18},lvl:{stab:-6},d:'広い国土と、終わらない国境。'},
 封建制度:{need:'封建制',tag:{食:.33,兵:.13},stat:{know:-.1},lvl:{},d:'土地と忠誠の、鎖のような約束。'},
 商人共和国:{need:'銀行',tag:{商:.45},stat:{},lvl:{stab:-3},d:'議場の椅子は、船を持つ者のもの。'},
 専制君主制:{need:'絶対王政',tag:{兵:.26,工:.13},stat:{mat:.15,know:.08},lvl:{stab:-5},d:'まばゆい宮殿と、静かな不満。'},
 立憲政治:{need:'人権',tag:{学:.26},stat:{},lvl:{stab:6},d:'王も大臣も、法の下に立つ。'},
 国民政府:{need:'国民国家',tag:{兵:.26,学:.2},stat:{mat:.08},lvl:{stab:2},d:'同じ旗の下の、同じ権利と同じ義務。'},
 計画経済:{need:'社会主義',tag:{工:.39,食:.2},stat:{know:-.08},lvl:{env:-6},d:'すべての工場が、一枚の計画で動く。'},
 福祉国家:{need:'社会保障',tag:{医:.45},stat:{mat:-.08},lvl:{stab:10},d:'税は重く、老後は軽い。'},
 技術者政府:{need:'計算機',tag:{学:.39,動:.26},stat:{},lvl:{stab:-5},d:'答えは、数字が知っているはずだ。'},
 地球連邦:{need:'国際連合',tag:{商:.2,信:.2},stat:{},lvl:{stab:4,env:8},d:'国境は、地図の上の古い線になった。'}};
const govs=s=>Object.keys(GOV).filter(g=>!GOV[g].need||own(s,GOV[g].need));
const govCost=s=>s.gov==='寄り合い'?5:14;
function setGov(s,g){
  if(g===s.gov||!govs(s).includes(g)||s.turn<(s.govAt||0))return false;
  s.stab=Math.max(5,s.stab-govCost(s));s.gov=g;s.govAt=s.turn+5;if(!(s.govSeen??=['寄り合い']).includes(g))s.govSeen.push(g);F.note(s,`政治のかたちが「${g}」に変わる。`,'gov');return true;
}

/* ---- 他文明 ---- */
const NAMES=['アシュカ','ヴェルナ','タオラン','オルメク川の民','ケムリス','ノルダ','サヴァル','イリオナ','ムワリ','カジャール','ハルシオ','ユルガ'];
const TR={商人気質:{base:14,rate:1,d:'取引が得意で、値切りにも笑って応じる。'},好戦的:{base:-14,rate:1,d:'力のない相手を、対等とは見なさない。'},学究肌:{base:6,rate:1.12,d:'知識を尊び、進んだ技術を持つ。'},遊牧の民:{base:-4,rate:.9,d:'土地に縛られず、贈り物を忘れない。'},島の民:{base:4,rate:.95,d:'海を庭とし、よそ者をよく観察する。'}};
const MEET=[1,2,4];
function newCivs(s){
  const nm=[...NAMES],tr=Object.keys(TR);s.civs=MEET.map(m=>{const n=nm.splice(Math.floor(rnd(s)*nm.length),1)[0],t=tr.splice(Math.floor(rnd(s)*tr.length),1)[0];
    return {n,t,era:Math.max(0,rnd(s)*.6),spd:.11+rnd(s)*.05,rel:TR[t].base,met:false,meet:m,pact:false,ally:false,cd:0}});
}
const met=s=>(s.civs||[]).filter(c=>c.met);
const relT=r=>r>=60?'親密':r>=25?'友好的':r>=-10?'中立':r>=-40?'冷淡':'敵対的';
const price=(s,c,b)=>Math.round(b*SC[s.era]*(c.t==='商人気質'?.8:1)*(1-Math.max(-.3,Math.min(.35,c.rel/200))));
/* 相手が知っていて、こちらに無い発明を1つ */
function lesson(s,c){
  const e=Math.floor(c.era),l=Object.keys(N).filter(n=>!N[n].ai&&!N[n].path&&!own(s,n)&&!s.sealed[n]&&N[n].era<=e&&N[n].era<=s.era+1&&n!=='星の船'&&n!=='新しい大地'&&N[n].rec.length);
  if(!l.length)return null;l.sort((a,b)=>N[b].era-N[a].era||(a<b?-1:1));const top=l.filter(n=>N[n].era===N[l[0]].era);
  return top[(c.n.charCodeAt(0)+Math.floor(s.turn/4))%top.length];
}
const power=(s,q)=>(q||F.rates(s)).tag.兵||0;
const cpower=c=>(1+c.era)*(c.t==='好戦的'?3.4:2.4);
function options(s,c){
  const k=SC[s.era],cd=c.cd>s.turn,L=lesson(s,c),o=[];
  const g=price(s,c,14);o.push({k:'gift',t:'贈り物をする',v:`資材${g}`,ok:s.mat>=g});
  const a=price(s,c,12);
  o.push({k:'food',t:`食料を買う（+${Math.round(16*k)}）`,v:`資材${a}`,ok:c.rel>=-10&&s.mat>=a});
  o.push({k:'know',t:`書物と話を買う（知識+${Math.round(10*k)}）`,v:`資材${a}`,ok:c.rel>=-10&&s.mat>=a});
  if(L){const p=price(s,c,26);o.push({k:'learn',n:L,t:`技術「${N[L].era>s.era?'？？？':L}」を学ぶ`,v:`資材${p}`,ok:c.rel>=15&&s.mat>=p,why:'友好15以上'})}
  if(!c.pact)o.push({k:'pact',t:'交易協定を結ぶ',v:'毎手の収入',ok:c.rel>=25,why:'友好25以上'});
  if(!c.ally)o.push({k:'ally',t:'同盟を結ぶ',v:'襲来への備え',ok:c.rel>=60,why:'友好60以上'});
  const w=power(s)>=cpower(c);o.push({k:'demand',t:'貢ぎ物を要求する',v:`資材+${Math.round(22*k)}`,ok:w&&!c.ally,why:'兵の印で相手を上回ること'});
  return o.map(x=>({...x,cd,ok:x.ok&&!cd}));
}
function deal(s,c,k){
  const o=options(s,c).find(x=>x.k===k);if(!o||!o.ok)return null;const m=SC[s.era];let r;
  if(k==='gift'){s.mat-=price(s,c,14);c.rel+=c.t==='遊牧の民'?22:15;r=`${c.n}は贈り物を喜んだ。`}
  if(k==='food'){s.mat-=price(s,c,12);s.food+=16*m;c.rel+=3;r='穀物を積んだ荷が届いた。'}
  if(k==='know'){s.mat-=price(s,c,12);s.know+=10*m;c.rel+=3;r='異国の知恵が、語り継がれていく。'}
  if(k==='learn'){s.mat-=price(s,c,26);c.rel+=2;const n=o.n;if(N[n].era>s.era){s.sealed[n]=1;r=`見たこともない技だ。${E[N[n].era].n}に花開く予言として封じた。基盤が整えば、先取りもできる。`}else{F.gain(s,n);r=`${c.n}から「${n}」を学んだ。`}F.note(s,`${c.n}から技を学ぶ。`,'dip')}
  if(k==='pact'){c.pact=true;c.rel+=6;r=`${c.n}と交易協定を結んだ。`;F.note(s,r,'dip')}
  if(k==='ally'){c.ally=true;c.rel+=8;r=`${c.n}と同盟を結んだ。`;F.note(s,r,'dip')}
  if(k==='demand'){s.mat+=22*m;c.rel-=38;c.pact=false;for(const d of met(s))if(d!==c)d.rel-=8;r=`${c.n}は黙って差し出した。目だけが笑っていない。`;F.note(s,`${c.n}に貢ぎ物を出させる。`,'dip')}
  c.rel=Math.max(-100,Math.min(100,c.rel));c.cd=s.turn+2;return {r,learn:k==='learn'?o.n:null};
}

/* ---- 出来事 ---- [題, 時代の下限, 上限, 要る発明(任意), 文, [選択肢,効果,結果]...]
   効果: 食 資 知 は時代の倍率つき、安 環 はそのまま、人 は割合%、友 は全文明との関係 */
const EV=[
['迷い込んだ子',0,2,'','群れからはぐれた、言葉の違う子どもが震えている。',['火のそばに入れる','食-5 安6','その子は、遠くの川の話をしてくれた。'],['食べ物を渡して見送る','食-2 知3','何度も振り返りながら、森へ消えた。']],
['落雷の木',0,1,'','雷に打たれた大木が、三日も燃え続けている。',['近づいて火を持ち帰る','資8 人-3','やけどと引き換えに、よい炭が手に入った。'],['神のしわざとして祈る','安7','畏れは、人をひとつにした。']],
['大きな獣の群れ',0,1,'','谷を埋めるほどの群れが通り過ぎていく。',['総出で狩る','食18 環-6 人-2','しばらくは、腹いっぱいだ。'],['必要な分だけ狩る','食8','来年も、群れは戻ってくるだろう。']],
['冬の洞穴',0,1,'','よい洞穴を見つけた。だが、先に熊がいる。',['火で追い払う','安8 資-3','あたたかい冬になった。'],['別の場所を探す','知4 食-3','歩いたぶんだけ、地図が頭に増えた。']],
['二つの種',1,2,'農耕','よく実るが病に弱い種と、実りは少ないが丈夫な種がある。',['よく実る種をまく','食14 環-4','今年は豊作だった。'],['丈夫な種をまく','食6 安4','派手さはないが、裏切らない。'],['両方まいて比べる','食4 知7','比べることが、いちばんの学びだった。']],
['井戸の争い',1,3,'','同じ井戸をめぐって、二つの家がにらみ合っている。',['順番を決める','安6 知2','最初の「決まり」が生まれた。'],['もう一つ掘る','資-10 食4 安5','汗はかいたが、水は増えた。']],
['石を運ぶ夢',1,3,'','長老が、大きな石を並べる夢を見たと言う。',['夢のとおりに並べる','資-14 安12','意味はわからない。それでも胸が熱くなる。'],['夢は夢だと笑う','資4 安-4','長老は、それきり黙ってしまった。']],
['川の氾濫',1,4,'','雨が続き、川が畑をのみこんだ。',['堤を築く','資-12 安5 環-2','次の雨には、耐えた。'],['水が引くのを待つ','食-8 環6','残された泥は、驚くほど肥えていた。']],
['よそ者の職人',2,4,'','赤い髪の職人が、仕事をくれと戸を叩く。',['工房を任せる','資10 安-3','見たことのない形の刃が並んだ。'],['技だけ教わる','資-6 知9','惜しみなく教え、また旅に出た。']],
['重すぎる税',2,5,'都市','倉は満ちているが、民の皿は空に近い。',['税を軽くする','資-14 安11','広場に、久しぶりの歌が響く。'],['今は耐えてもらう','資12 安-10','倉はさらに満ちた。']],
['砂に埋もれた碑',2,6,'文字','誰も読めない文字が刻まれた石碑が見つかった。',['読み解かせる','資-8 知14','それは、忘れられた王の借金の記録だった。'],['神殿に飾る','安7','読めないからこそ、ありがたい。']],
['王の墓づくり',2,4,'王','王が、自分の墓をもっと高くと望む。',['望みどおりに','資-20 安6 知6','積むための知恵が、国じゅうに広まった。'],['ほどほどに','資-6 安-2','王は少しすねている。']],
['日食',2,6,'','真昼に、太陽が欠けていく。',['学者に記録させる','知12 安-3','次にいつ起きるか、わかるかもしれない。'],['太鼓を鳴らして祈る','安8','太陽は戻った。もちろん、太鼓のおかげで。']],
['書物を焼けという声',3,6,'','古い書物が人心を乱すと、有力者が焼却を求めている。',['書物を守る','知14 安-8','地下の書庫に、灯りがともる。'],['求めに応じる','知-14 安6','灰は、何も語らない。']],
['奇妙な病人',3,7,'医学','見たことのない発疹の旅人が、門に立っている。',['離れの家で看病する','資-8 知8 安3','治った旅人は、礼に病の話を残した。'],['門を閉ざす','安2 友-6','門の外の足音は、朝には消えていた。']],
['国境の村',3,8,'','国境の村が、隣国の兵に荷を奪われたと訴えてきた。',['兵を送る','資-12 安7 友-8','村には見張り台が建った。'],['使者を送る','資-5 友10','長い話し合いの末、荷は半分戻った。']],
['祭りの季節',3,9,'','豊作を祝う祭りをどうするか、町が沸いている。',['盛大に祝う','食-10 資-6 安13','三日三晩、誰も眠らなかった。'],['蓄えにまわす','食8 安-3','静かな秋になった。']],
['巨大な図面',4,6,'','若い建築家が、誰も見たことのない大きさの丸屋根を描いてきた。',['任せてみる','資-22 知10 安8','足場が外れた日、誰もが上を見上げた。'],['普通の屋根にする','資-4','雨はしのげる。']],
['修道士の写本',5,6,'','北の修道院が、写本づくりへの援助を求めている。',['紙と灯りを送る','資-12 知13','余白には、小さなカタツムリの絵があった。'],['畑仕事を勧める','食10','よい野菜が届くようになった。']],
['領主の決闘',5,6,'騎士','二人の領主が、名誉のために決闘すると言い張る。',['裁判で決める','知8 安4','名誉より、証拠が勝った。'],['好きにさせる','安-5 資6','観客席の売り上げは悪くなかった。']],
['香辛料の船',6,7,'外洋船','積み荷が三倍の値で売れるという船が、出資者を募っている。',['大きく賭ける','資-20 知6 安4 友5','船は戻った。積み荷の半分は、匂いだけ残して。'],['少しだけ出す','資6','堅実なもうけになった。']],
['天動説の裁き',6,7,'科学','地球が動くと説いた学者が、裁きの場に立たされた。',['学者をかばう','知18 安-9','「それでも」と、学者は小さく笑った。'],['黙って見守る','知-8 安5','望遠鏡は、窓のほうを向いたままだった。']],
['新しい飲み物',6,8,'','黒くて苦い飲み物に、若者が夢中になっている。',['店を許す','知8 安4 資-4','夜更けの議論が増えた。'],['税をかける','資14 安-4','それでも、店は満席だった。']],
['機械を壊す人々',7,8,'工場','仕事を奪われた職人たちが、夜の工場に押し入った。',['話を聞く','資-14 安12','機械のそばに、休憩室ができた。'],['工場を守る','資10 安-12','窓に、鉄格子がはまった。']],
['黒い霧',7,8,'石炭','霧とすすが混じり、昼でも灯りがいる。',['煙突に決まりを作る','資-16 環12','久しぶりに、向こう岸が見えた。'],['景気の証と考える','資14 環-10','洗濯物は、もう外に干せない。']],
['線路の行き先',7,8,'鉄道','あと一本だけ、線路を敷ける予算がある。',['炭鉱へ','資18 環-5','貨車は昼も夜も走る。'],['海辺の町へ','安9 資4','日曜の客車は、帽子の花畑になった。']],
['子どもの働き手',7,8,'','工場で働く子どもの写真が、新聞に載った。',['学校へ通わせる','資-14 知14 安5','鉛筆を握る手に、まだ油が残っていた。'],['家計のためだと認める','資10 安-9','写真家は、撮るのをやめなかった。']],
['万国博覧会',7,9,'','世界じゅうの発明を集めた博覧会を開かないかと誘いがある。',['開く','資-24 知14 友16','最終日、閉門の鐘に誰も動かなかった。'],['出品だけする','資-6 知5 友5','隅の小さな台に、人だかりができた。']],
['砂嵐の農地',8,9,'','耕しすぎた平原で、土が空へ舞い上がっている。',['休ませて木を植える','食-14 環14','十年後のための、苗木の列。'],['肥料で乗り切る','食14 環-10','収穫は増え、川は少し濁った。']],
['月を見上げる少年',8,9,'','ロケットの絵を描いた少年の手紙が、役所に届いた。',['研究所へ招く','資-12 知18','返事は、宛名より先に走り出した。'],['励ましの返事を書く','安6','手紙は、一生の宝物になった。']],
['大停電',8,9,'発電所','街じゅうの灯りが、いっせいに消えた。',['送電網を作り直す','資-22 安8 知6','次の嵐の夜、灯りは消えなかった。'],['自然に直るのを待つ','安-8 環4','その夜、街の空に天の川が見えた。']],
['海を渡る人々',8,9,'','戦火を逃れた船が、港の沖に集まっている。',['受け入れる','食-12 人6 知8 安-3','市場に、新しい香りが増えた。'],['物資だけ渡す','資-10 友6','船は、灯りを点々と残して去った。']],
['考える機械の答え',9,9,'人工知能','人工知能が、政策の「最適解」を差し出した。',['従ってみる','資20 知10 安-10','数字は、すべて正しかった。'],['参考にとどめる','知14 安4','最後の一行は、人が書いた。']],
['溶ける氷',9,9,'','北の氷が、観測史上もっとも小さくなった。',['大きく舵を切る','資-34 環20','痛みのある決断だった。'],['次の会議にまわす','資8 環-12','会議室は、よく冷えていた。']],
['星からの信号',9,9,'人工衛星','衛星が、規則正しい謎の信号を拾った。',['世界に公表する','知16 友14','正体は回転する星だった。それでも、皆が空を見た。'],['ひそかに調べる','知20 友-8','回転する星だった。少し、がっかりした。']],
];
function eff(t){const o={};for(const m of t.matchAll(/([食資知安環人友技])(-?\d+)/g))o[m[1]]=+m[2];return o}
const envoy=(s,k)=>met(s).filter(c=>k==='@+'?c.rel>=20:k==='@-'?c.rel<=-12:true);
const evs=s=>EV.map((e,i)=>i).filter(i=>{const e=EV[i];return !(s.evs||[]).includes(i)&&s.era>=e[1]&&s.era<=e[2]&&(!e[3]||(e[3][0]==='#'?!!F.evNeed?.(s,e[3]):e[3][0]==='@'?envoy(s,e[3]).length:own(s,e[3])))&&(!/友/.test(e.slice(5).map(c=>c[1]).join())||met(s).length)});
function choices(s){const e=EV[s.event];return e.slice(5).map(([t,f,r])=>{const o=eff(f),k=SC[s.era];const c={食:s.food,資:s.mat,知:s.know},ok=['食','資','知'].every(x=>!(o[x]<0)||c[x]>=-o[x]*k);return {t,o,r,ok,k}}).map((c,i,a)=>a.some(x=>x.ok)?c:{...c,ok:i===a.length-1})}
const evName=(s,t)=>t.replaceAll('◯◯',s.civs?.[s.evCiv]?.n||'');
function choose(s,i){
  const e=EV[s.event],c=choices(s)[i];if(!c||!c.ok)return null;const o=c.o,k=c.k;
  s.food=Math.max(0,s.food+(o.食||0)*k);s.mat=Math.max(0,s.mat+(o.資||0)*k);s.know=Math.max(0,s.know+(o.知||0)*k);
  s.stab=Math.max(5,Math.min(100,s.stab+(o.安||0)));s.env=Math.max(0,Math.min(100,s.env+(o.環||0)));s.pop*=1+(o.人||0)/100;
  const who=e[3][0]==='@'?[s.civs[s.evCiv]]:met(s);let learnt=null;
  if(o.技){const L=lesson(s,who[0]);if(L){if(N[L].era>s.era)s.sealed[L]=1;else{F.gain(s,L);learnt=L}}}
  for(const m of who)m.rel=Math.max(-100,Math.min(100,m.rel+(o.友||0)));
  F.note(s,`${e[3][0]==='@'?who[0].n+'との':''}${e[0]}：${c.t}。`,'ev');(s.evs??=[]).push(s.event);s.event=null;s.evNext=s.turn+4+Math.floor(rnd(s)*4);return {r:c.r,o,k,learnt};
}

/* ---- engine への割り込み ---- */
F.X={
 init(s){s.gov='寄り合い';s.govAt=0;newCivs(s);s.event=null;s.evs=[];s.evNext=4},
 migrate(s){if(!s.gov){const l=s.seed;s.eraTurn=s.turn;F.X.init(s);s.seed=l;s.evNext=s.turn+2;for(const c of s.civs)c.era=Math.max(0,s.era-.5+rnd(s)*.8)}},
 mult(s,n){const g=GOV[s.gov];if(!g)return 0;let m=0;for(const t of N[n].tags)m+=g.tag[t]||0;return m},
 rates(s,t){const g=GOV[s.gov];if(g)for(const k in g.stat)t[k]*=1+g.stat[k];const k=SC[s.era];for(const c of met(s))if(c.pact){t.mat+=2.2*k;t.food+=1.2*k}return g?g.lvl:{}},
 raid(s){const a=met(s),h=a.filter(c=>c.rel<-30);return {need:1+.14*h.length,help:a.filter(c=>c.ally).length*.3,by:h.sort((x,y)=>x.rel-y.rel)[0]}},
 turn(s,ev){
   for(const c of s.civs||[]){
     const gap=c.era-s.era;c.era=Math.min(s.era===10?10.4:9.4,c.era+c.spd*TR[c.t].rate*(gap>1?.25:gap>.4?.7:gap<-1?1.9:1));
     if(!c.met){if(s.era>=c.meet&&s.turn>=s.eraTurn+1&&!ev.some(e=>e.k==='meet')){c.met=true;ev.push({k:'meet',t:c.n,c:c.n});F.note(s,`${c.n}と出会う。`,'dip')}continue}
     const b=TR[c.t].base+(c.pact?22:0)+(c.ally?30:0)-(gap>1.2?8:0);c.rel+=Math.sign(b-c.rel)*Math.min(Math.abs(b-c.rel),.7);
     if(c.pact&&c.rel<0){c.pact=false;ev.push({k:'bad',t:`${c.n}が交易協定を破棄した。`})}
     if(c.ally&&c.rel<25){c.ally=false;ev.push({k:'bad',t:`${c.n}との同盟が解けた。`})}
   }
   if(s.event==null&&!s.crisis&&s.turn>=(s.evNext||0)&&!ev.length){const l=evs(s);if(l.length){const en=l.filter(i=>EV[i][3][0]==='@');const me=l.filter(i=>EV[i][3][0]==='#');s.event=pick(s,me.length&&rnd(s)<.5?me:en.length&&rnd(s)<.45?en:l);const q=EV[s.event][3];if(q[0]==='@')s.evCiv=s.civs.indexOf(pick(s,envoy(s,q)));ev.push({k:'event'})}else s.evNext=s.turn+4}
 }};
Object.assign(F,{GOV,govs,govCost,setGov,TR,met,relT,lesson,options,deal,EV,evName,choices,choose,power,cpower});
})();
