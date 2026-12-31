/* 型と連携（v3.1）。
   型：盤面や軍で、決まった組み合わせがそろうと名前がつき、力が出る。s.f3.kt={型:見つけた手}
   増築：施設と内政の駒を、資材で2段まで大きくできる（1手に1つ）。盤面の駒 c.l=段  s.f3.up=最後に増築した手
   連携：産業の重点と重点研究は、ほかの分野も助ける
   もう一度：試作を使い切ったあと、知識で1回増やせる。s.tr.x=この手に増やした回数 */
(()=>{
const F=globalThis.FS,{N,E,SC,nb}=F,X=F.X,G=F.GEAR;
/* ---- 内政の型 ---- 名前|ひとこと|数|そろえる発明|効き目（食資知は時代の倍率つき、安環はそのまま、分野は割合） */
const KATA={};
for(const l of `
里山|田の奥に、いつも手入れされた森がある。|3|森 川 稲作 千枚田 果樹園 採集 灌漑 山|食3 環6
かまどの朝|村じゅうの煙が、同じころに上がる。|3|焚き火 パン 石臼 窯 麦 倉 備蓄庫 塩|食4 安2
門前町|祈りに来た人は、帰りに必ず何かを買う。|3|神殿 大聖堂 巨石 墳墓 市場 宿屋 定期市 鐘 酒|資3 安4
学びの街|門限を過ぎても、窓の灯りが消えない。|3|大学 図書館 学堂 学校 研究所 博物館 天文台 植物園 暦|知5
湯と薬|病み上がりの人が、長椅子で日を浴びている。|3|湯治場 施療院 薬草園 公衆浴場 病院 薬局 井戸 水道橋 石鹸 薬草 茶 下水道 種痘 麻酔 抗生物質|安6 疫病25
港の一日|朝いちばんの船が、昨日の嵐の話を運んでくる。|3|造船所 運河 市場 宿屋 商館 漁労 塩 定期市 銀行 街道|資5
粉と水車|水音と石の音が、一日じゅう混じっている。|2|水車 石臼 風車 麦 パン|食3 資2
畑の輪|休ませる畑にも、名前がある。|3|堆肥 二毛作 三圃制 輪作 農耕 牧畜 犂 鉄の農具 農業試験場 新しい芋 農園 稲作 灌漑|食6
職人横丁|槌の音で、誰の店か分かる。|3|ギルド 窯 高炉 工場 市場 水車 商館 発電所|資5 産業6
煙突の並木|交代の笛が、町の時計になった。|3|工場 発電所 高炉 鉄道 地下鉄 水力発電 摩天楼 証券取引所|資7 産業8
眠らない街|終電のあとも、誰かが歩いている。|3|大都市 地下鉄 百貨店 摩天楼 珈琲店 遊園地 高速道路 都市 郵便|資4 社会8
やさしい国|困ったときに行く場所を、みんなが知っている。|3|介護の仕組み 衛生局 検疫 団地 社会保障 病院 消防 学校 郵便 心理学 抗生物質 遠隔医療 再生医療|安9
風と光の丘|羽根の影が、麦畑をゆっくり横切る。|3|都市農園 風力発電 太陽光発電 再資源化 環境保護 国立公園 森 水力発電 野生の帰還 海の保護区|環10 資3
星をのぞむ岬|打ち上げの朝だけ、道が混む。|3|宇宙基地 天文台 研究所 宇宙農場 博物館 大学 軌道工場 宇宙昇降機|知6 学術8
未来の食卓|皿の上に、空と土と試験管がある。|3|代替肉 栄養学 垂直農場 遺伝子工学 緑の革命 温室 種子銀行 宇宙農場 冷蔵庫 即席食品 化学肥料|食7
水の番人|夜の雨音で、いちばん先に起きる人がいる。|3|堤 灌漑 水道橋 井戸 下水道 浄水場 養魚池 地下水路 運河|食4 安4
乳と蜜|丘の上から、鈴の音が下りてくる。|3|酪農場 牧畜 乳 養蜂 蜂蜜 果樹園 農園|食5 環4
備えの倉|鍵を持つ人は三人。三人そろわないと開かない。|3|倉 備蓄庫 常平倉 塩 干物 油搾り 缶詰 冷凍船 冷蔵庫|食4 安4
団地の午後|ベランダの布団が、いっせいに叩かれる。|3|団地 学校 都市農園 遊園地 百貨店 地下鉄 消防 浄水場 介護の仕組み|安6 社会7
古い時計台|新しい街が、古い石を避けて建つ。|3|世界遺産 博物館 神殿 大聖堂 巨石 円形劇場 墳墓 鐘 遊園地|安5 社会8`.trim().split('\n')){const [n,d,k,p,x]=l.split('|'),fx={},K={食:'food',資:'mat',知:'know',安:'stab',環:'env'};for(const m of x.matchAll(/(産業|学術|社会|疫病|[食資知安環])(\d+)/g))fx[K[m[1]]||m[1]]=+m[2];const pool=p.split(' ').filter(q=>N[q]&&X.sited(q));KATA[n]={n,d,k:+k,p:new Set(pool),l:pool,fx,f:'内政'}}
/* ---- 軍の型 ---- 名前|ひとこと|前列|中列|後列（空欄は問わない）|列の強さ */
const WAZA={};
for(const l of `
槍ぶすま|三列目の槍まで、同じ高さで前を向く。|槍 重装歩兵|盾の陣 皮の盾 鎖かたびら||.3
高みの矢|登ってくる者に、空を見る暇はない。|弓 弩 長弓|城壁 城 山城 見張り塔 柵||.24
早駆け|蹄の音より先に、知らせが着いている。|騎馬 合成弓 騎士 戦闘馬車 竜騎兵||斥候 犬 駅伝 のろし台 伝書鳩|.26
城攻めの列|一日に、石ひとつぶんだけ近づく。|破城槌 投石機 火薬 大砲||倉 荷車 街道 軍隊 備蓄庫|.26
鉄の壁|重い鎧の男たちが、歩いて押す。|鉄の剣 青銅の剣 石斧|鎖かたびら 青銅の兜 盾の陣||.24
三段撃ち|撃つ、下がる、込める。それだけを千回。|火縄銃 弩|柵 塹壕 国境要塞||.3
見える砲兵|空の籠から、旗が二度振られる。|大砲 火薬||気球 望遠鏡 電信 航空偵察|.28
電光の突破|無線の声が、地図より速く進む。|戦車||航空偵察 ラジオ 軍用電信 人工衛星|.28
空の傘|見張りの画面で、点がひとつ消える。|飛行機 ジェット戦闘機|電波探知 高射砲 早期警戒網||.28
待ち伏せの土手|草の中から、低い声で「まだだ」。|対戦車砲 機関銃|塹壕 防空壕||.28
夜明けの落下傘|朝もやの中で、合図の笛が三度鳴る。|落下傘部隊||無人偵察機 航空偵察 救難ヘリ 配達機|.28
静かな海|水平線の向こうで、もう勝負はついている。|三段櫂船 装甲艦 航空母艦||羅針盤 護送船団 望遠鏡|.35`.trim().split('\n')){const [n,d,w,g,s,v]=l.split('|'),q=t=>t?t.split(' ').filter(x=>N[x]):null;WAZA[n]={n,d,w:q(w),g:q(g),s:q(s),v:+v,f:'軍事'}}
F.KATA=KATA;F.WAZA=WAZA;
/* 盤面で隣り合ってつながった、型の材料の集まり。いちばん大きいものが数に届けば成り立つ */
const joined=(s,P)=>{const L=s.board.length,see=new Set();let best=[];for(let i=0;i<L;i++){if(see.has(i)||!s.board[i]||!P.has(s.board[i].n))continue;const q=[i],m=[];see.add(i);while(q.length){const a=q.pop();m.push(a);for(const j of nb(a,L))if(!see.has(j)&&s.board[j]&&P.has(s.board[j].n)){see.add(j);q.push(j)}}if(m.length>best.length)best=m}return best};
const memo=new WeakMap();
/* いま成り立っている型 [{n,cells}] */
F.katas=s=>{const k=s.board.map(c=>c?c.n:'').join();let m=memo.get(s);if(m?.k===k)return m.l;const l=[];for(const n in KATA){const c=joined(s,KATA[n].p);if(c.length>=KATA[n].k)l.push({n,cells:c})}memo.set(s,{k,l});return l};
/* n を枠 i に置いたとき、新しく成り立つ型 */
F.kataAt=(s,n,i)=>{const b=s.board,on=new Set(F.katas(s).map(x=>x.n)),o=[];s.board=[...b];s.board[i]={n};for(const k in KATA)if(!on.has(k)&&KATA[k].p.has(n)&&joined(s,KATA[k].p).length>=KATA[k].k)o.push(k);s.board=b;return o};
/* あと1つで成り立つ型と、置く場所。手持ちの材料だけで考える */
F.kataNear=s=>{const on=new Set(F.katas(s).map(x=>x.n)),used=new Set(s.board.filter(Boolean).map(c=>c.n)),o=[];for(const k in KATA){if(on.has(k))continue;const K=KATA[k],have=K.l.filter(n=>s.own.includes(n)&&!used.has(n));if(!have.length)continue;for(let i=0;i<s.board.length;i++){if(s.board[i]&&K.p.has(s.board[i].n))continue;const b=s.board;s.board=[...b];s.board[i]={n:have[0]};const ok=joined(s,K.p).length>=K.k;s.board=b;if(ok){o.push({k,i,n:have.sort((a,b)=>N[b].era-N[a].era)[0],out:s.board[i]?.n||null});break}}}return o};
const worth=fx=>(fx.food||0)+(fx.mat||0)+(fx.know||0)*.9+(fx.stab||0)*.6+(fx.env||0)*.35+((fx.産業||0)+(fx.学術||0)+(fx.社会||0))*.5;
/* 軍の型：1つの列でそろう */
F.waza=(g,l)=>{const [w,m,b]=[g[l],g[3+l],g[6+l]];for(const n in WAZA){const z=WAZA[n];if(z.w&&!z.w.includes(w)||z.g&&!z.g.includes(m)||z.s&&!z.s.includes(b))continue;return n}return null};
F.wazas=s=>[0,1,2].map(l=>F.waza(F.army(s).g,l));

/* ---- 連携 ---- 産業の重点と重点研究の、もうひとつの働き */
const PERK={動力:'大事業の資材−15%',金属:'軍の強さ+6%',工芸:'交易する国ごとに資材が増える',造り:'盤面に置く資材−20%',船:'毎手、国々の信頼が少し上がる',陸路:'兵站+2',
 自然:'環境+6',医学:'戦で失う人−20%、疫病への備え+20%',技術:'産業+8%',軍学:'相手の軍がすべて見える',人文:'安定+4'};
F.PERK=PERK;
F.perk=(s,l)=>{const q=s.f3;if(!q)return false;return q.i?.includes(l)&&s.turn-(q.it??-9)>=2||q.a===l&&s.turn-(q.at??-9)>=2};
const old={rates:X.rates,turn:X.turn,help:X.help,need:X.need,siteWorth:X.siteWorth},sum=F.lawSum,aid=F.siteAid;
F.lawSum=(s,k)=>sum(s,k)+(k==='army'&&F.perk(s,'金属')?.06:0)+(k==='eye'&&F.perk(s,'軍学')?1:0)+(k==='trust'&&F.perk(s,'船')?.15:0)+(k==='work'&&F.perk(s,'動力')?.15:0);
F.haulUp=s=>F.perk(s,'陸路')?2:0;F.saveUp=s=>F.perk(s,'医学')?.8:1;
/* 施設の助け：増築と型で増える */
F.siteAid=(s,f)=>{let v=aid(s,f);for(const c of s.board)if(c?.l&&F.isSite(c.n)&&F.kind(c.n)===f)v+=.065*c.l;for(const k of F.katas(s))v+=(KATA[k.n].fx[f]||0)/100;if(f==='産業'&&F.perk(s,'技術'))v+=.08;return v};
X.rates=(s,t)=>{const l={...old.rates(s,t)};if(!s.f3)return l;const k=SC[s.era],late=Math.max(0,s.era-2);
  /* 時代が進むほど、国を保つための出費が増える */
  t.mat/=1+.1*late;t.know/=1+.1*late;
  for(const q of F.katas(s)){const x=KATA[q.n].fx;for(const g of ['food','mat','know'])if(x[g])t[g]+=x[g]*k;l.stab=(l.stab||0)+(x.stab||0);l.env=(l.env||0)+(x.env||0)}
  if(F.perk(s,'工芸')&&s.w2)t.mat+=F.w2.alive(s.w2).filter(a=>s.w2.na[a].tr).length*.9*k;
  if(F.perk(s,'自然'))l.env=(l.env||0)+6;if(F.perk(s,'人文'))l.stab=(l.stab||0)+4;return l};
X.help=(s,c)=>(old.help(s,c)||0)+(s.f3?F.katas(s).reduce((a,q)=>a+(KATA[q.n].fx[c]||0)/100,0)+(c==='疫病'&&F.perk(s,'医学')?.2:0):0);
/* おすすめの置き場所も、型を後押しする */
X.kataWorth=(s,n,i)=>s.f3?F.kataAt(s,n,i).reduce((a,k)=>a+2+worth(KATA[k].fx)*.4,0):0;

/* ---- 増築 ---- */
const MAXL=2;
F.raiseMax=MAXL;F.raiseCost=(s,i)=>{const c=s.board[i];return Math.round(F.cost({...s,relic:null},c.n)*(1.5+1.1*(c.l||0)))};
F.canRaise=(s,i)=>{const c=s.board[i];return !!c&&!s.over&&s.f3&&s.era>=1&&(c.l||0)<MAXL&&s.f3.up!==s.turn&&c.t!==s.turn};
F.raise=(s,i)=>{if(!F.canRaise(s,i))return 'no';const c=F.raiseCost(s,i);if(s.mat<c)return 'mat';s.mat-=c;s.board[i].l=(s.board[i].l||0)+1;s.f3.up=s.turn;return 'ok'};
/* 増築のおすすめ：時代に合い、型や隣と結ばれているもの */
F.raiseIdea=s=>{let b=null;const on=new Set(F.katas(s).flatMap(q=>q.cells));s.board.forEach((c,i)=>{if(!F.canRaise(s,i)||N[c.n].era<s.era-2)return;const m=F.raiseCost(s,i);if(m>s.mat*.8)return;const f=F.nodeFx(c.n);let v=0;for(const k in f)v+=k==='stab'||k==='env'?f[k]*.5:f[k]/SC[s.era];v=v*F.mult(s,i)+(F.isSite(c.n)?3:0)+(on.has(i)?2:0)-m/SC[s.era]*.05;if(!b||v>b.v)b={i,v,c:m}});return b};

const wc=F.workCost;F.workCost=(s,p)=>Math.round(wc(s,p)*(s.f3?1+.14*Math.max(0,s.era-2):1));

/* ---- もう一度 ---- */
F.retryCost=s=>Math.round(16*SC[s.era]*(1+s.era*.18)*2**(s.tr?.x&&s.tr.xt===s.turn?s.tr.x:0));
F.canRetry=s=>!s.over&&s.era>0&&F.trials(s)===0&&!(s.tr.xt===s.turn&&s.tr.x>=3);
F.retry=s=>{if(!F.canRetry(s))return false;const c=F.retryCost(s);if(s.know<c)return false;s.know-=c;s.tr.x=s.tr.xt===s.turn?s.tr.x+1:1;s.tr.xt=s.turn;s.tr.left=1;return true};

/* 見つけた型を記録する */
X.turn=(s,ev)=>{old.turn(s,ev);if(!s.f3)return;const k=(s.f3.kt??={});for(const q of F.katas(s))if(!k[q.n]){k[q.n]=s.turn;F.note(s,`盤面に「${q.n}」の型ができる。`,'inv')}for(const n of F.wazas(s))if(n&&!k[n])k[n]=s.turn};
F.kataFound=s=>{const k=(s.f3.kt??={}),o=[];for(const q of F.katas(s))if(!k[q.n]){k[q.n]=s.turn;o.push(q.n);F.note(s,`盤面に「${q.n}」の型ができる。`,'inv')}return o};
F.ACH.push(['最初の型','盤面で型を1つ作る',s=>s.f3&&F.katas(s).length>0],['五つの型','1つの文明で、型を5つ見つける',s=>Object.keys(s.f3?.kt||{}).length>=5],['二重の型','盤面で3つの型を同時に働かせる',s=>s.f3&&F.katas(s).length>=3]);
})();
