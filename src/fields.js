/* 積み上がる文明（v3.0）。盤面に置くのは「国づくり」（内政と施設）だけ。
   産業・学術・社会は、発明するだけで流れに加わり、過去のものも土台として残る。
   s.f3={i:[力を入れる産業2つ], it:決めた手, a:重点研究, at:決めた手, law:[{n:制度, t:決めた手}], open:{使えるようになった制度:1}, c:{put,calm,talk,peace,green}} */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X,W=s=>s.w2;
/* ---- 流れ ---- 1つの発明は1つの流れにだけ属する */
const LINE={
 産業:{金属:'石 石器 磨製石器 緑の石 銅 錫 青銅 黄金 鉄鉱石 鉄 鍛冶 高炉 鋼鉄 鉱石炉 小惑星採掘',
  動力:'毛皮 木炭 水車 風車 石炭 蒸気機関 電気 石油 内燃機関 発電所 水力発電 電灯 原子力 太陽光発電 風力発電 核融合 反物質 恒星炉',
  工芸:'縄 織物 染物 秤 香料 磁器 機械時計 大量生産 樹脂 テレビ 半導体 ロボット 再資源化 携帯端末 立体印刷 軌道工場',
  造り:'粘土 山 洞窟 土器 窯 煉瓦 コンクリート ガラス 工場 摩天楼 証券取引所 火星の家',
  船:'丸木舟 帆船 羅針盤 運河 造船所 外洋船 新大陸 海上保険 蒸気船 海底電線 光の帆',
  陸路:'車輪 荷車 馬 街道 鉄道 気球 自転車 地下鉄 自動車 飛行機 高速道路 高速鉄道 電気自動車 ロケット 配達機 星の船 宇宙昇降機'},
 学術:{自然:'暦 天文 星の航法 望遠鏡 科学 天文台 進化論 相対性理論 極地観測 人工衛星 月面着陸 宇宙基地 気象予報 宇宙望遠鏡 星図 宇宙の暦',
  医学:'医学 学堂 レンズ 解剖学 顕微鏡 温度計 植物園 化学 薬理学 研究所 X線写真 遺伝学 脳科学',
  技術:'数学 零 地図 振り子時計 電信 写真 電話 計算機 インターネット 量子計算 人工知能 衛星測位 量子通信',
  軍学:'兵法 築城術 戦史 作戦研究',
  人文:'壁画 言葉 文字 アルファベット 哲学 図書館 紙 弁論術 大学 木版印刷 活版印刷 新聞 啓蒙思想 百科事典 人権 学校 蓄音機 博物館 ラジオ 漫画 電子遊戯 仮想現実 通訳機 異星の便り'},
 社会:{信仰:'精霊信仰 埋葬 巨石 神殿 墳墓 鐘 神話 世界宗教 聖歌 大聖堂 巡礼 宗教改革 世界遺産 地球の記憶',
  商い:'村 物々交換 都市 交易路 貨幣 市場 宿屋 隊商宿 絹の道 割符 ギルド 銀行 為替手形 定期市 商館 植民地 株式会社 大都市 資本主義 百貨店 定期航路 共通の物差し 電子貨幣 月の街 星間交易',
  政:'人 家族 部族 王 書記 法律 帝国 民主制 封建制 紋章 絶対王政 革命 国民国家 労働組合 消防 郵便 社会主義 普通選挙 国立公園 不戦の誓い 国際連合 環境保護 野生の帰還 世代の船 星の議会',
  楽しみ:'笛 踊り 太鼓 酒 飾り 葡萄酒 競技会 彫刻 円形劇場 錬金術 騎士物語 楽譜 珈琲店 絵画 歌劇 映画 軽音楽 遊園地 友好の祭典 配信 海に浮かぶ街'}};
const AT={},NOTE={金属:'掘り、溶かし、鍛える',動力:'燃やし、回し、灯す',工芸:'編み、刻み、組み上げる',造り:'積み、固め、建てる',船:'水の上へ運ぶ',陸路:'地の上と空へ運ぶ',
 自然:'空と生きものを読む',医学:'体を知り、癒やす',技術:'数え、測り、伝える',軍学:'戦いの理を知る',人文:'言葉を残し、教える',信仰:'祈りと弔い',商い:'分け合い、取り引きする',政:'ともに決める',楽しみ:'歌い、踊り、笑う'};
for(const f in LINE)for(const l in LINE[f])for(const n of LINE[f][l].split(' '))if(N[n])AT[n]=[f,l];
/* 軍事の発明でも〈学〉の印があるものは、軍学の流れに入る */
const WISE=Object.keys(N).filter(n=>F.kind(n)==='軍事'&&N[n].tags.includes('学'));for(const n of WISE)AT[n]=['学術','軍学'];
const RULE={産業:t=>t[0]==='水'?'船':t[0]==='動'?'陸路':t[0]==='火'?'動力':'工芸',学術:t=>t.includes('医')?'医学':t.includes('兵')?'軍学':t.includes('動')||t.includes('工')||t.includes('商')?'技術':'人文',社会:t=>t.includes('商')?'商い':t.includes('兵')?'政':t.includes('信')?'信仰':'楽しみ'};
F.lineOf=n=>{if(AT[n])return AT[n];const f=F.kind(n);return RULE[f]?[f,RULE[f](N[n].tags)]:null};
F.LINES=LINE;F.LNOTE=NOTE;
/* 産業のつながり：上流が1つ前の時代まで育っていれば、下流が勢いづく */
const UP={金属:'動力',工芸:'金属',造り:'動力',船:'工芸',陸路:'金属'};F.UP=UP;

/* ---- 盤面に置けるもの ---- 内政と、ほかの分野の施設 */
const SITE=new Set('窯 水車 風車 高炉 造船所 運河 街道 工場 鉄道 地下鉄 摩天楼 高速道路 発電所 水力発電 太陽光発電 風力発電 再資源化 証券取引所 火星の家 軌道工場 恒星炉 宇宙昇降機 暦 図書館 大学 学堂 天文台 植物園 学校 博物館 研究所 宇宙基地 村 都市 巨石 神殿 墳墓 鐘 市場 宿屋 隊商宿 円形劇場 大聖堂 ギルド 銀行 定期市 商館 珈琲店 大都市 百貨店 消防 郵便 国立公園 遊園地 国際連合 環境保護 世界遺産 野生の帰還 月の街 海に浮かぶ街 星の議会 地球の記憶 団地'.split(' '));
F.isSite=n=>SITE.has(n);X.sited=n=>!!N[n]&&(SITE.has(n)||F.kind(n)==='内政'||!F.kind(n)&&N[n].cat==='自');
const AID=.13;                       /* 施設1つが、その分野を助ける割合 */
F.siteAid=(s,f)=>AID*s.board.filter(c=>c&&SITE.has(c.n)&&F.kind(c.n)===f).length;

/* ---- 流れの強さ ---- */
const DEPTH=[1,.55,.3,.15],PUSH=1.5,REST=.88,WARM=2;
const SCALE={産業:.36,学術:.36,社会:.34};
const st=s=>s.f3;
const warm=(s,t)=>s.turn-(t??-9)<WARM;          /* 決めたばかりの間は、まだ力が出ない */
const memo=new WeakMap();
/* 流れごとの、効いている発明。[{n,w}] 新しいものほど強く、古いものも土台として残る */
F.flow=(s,f)=>{
  const k=s.own.length+':'+s.own.at(-1)+':'+s.era;let m=memo.get(s);if(!m||m.k!==k){m={k,o:{}};
    for(const g in LINE){m.o[g]={};for(const l in LINE[g])m.o[g][l]=[]}
    for(const n of s.own){const a=N[n]&&F.lineOf(n);if(a)m.o[a[0]][a[1]].push(n)}
    for(const g in m.o)for(const l in m.o[g])m.o[g][l].sort((a,b)=>N[b].era-N[a].era||worth(b)-worth(a));memo.set(s,m)}
  return m.o[f]};
const worth=n=>{let v=0;for(const k in N[n].fx)v+=N[n].fx[k];return v};
F.stage=(s,l,f='産業')=>{const x=F.flow(s,f)[l][0];return x?N[x].era:-1};
/* 産業のつながりの具合：1=よい 0=ふつう -1=上流が足りない */
F.upstream=(s,l)=>{const u=UP[l],a=F.stage(s,l);if(!u||a<1)return 0;const b=F.stage(s,u);return b>=a-1?1:b<a-2?-1:0};
F.push=(s,f,l)=>{const q=st(s);if(!q)return 1;if(f==='産業'){if(!q.i?.length)return 1;return q.i.includes(l)?warm(s,q.it)?1:PUSH:REST}if(f==='学術'){if(!q.a)return 1;return q.a===l?warm(s,q.at)?1:PUSH+.15:REST+.05}return 1};
/* いま効いている発明の一覧 {n,w,f,l} */
F.streams=s=>{const out=[];for(const f in LINE){const L=F.flow(s,f),aid=1+F.siteAid(s,f);for(const l in L){const k=SCALE[f]*aid*F.push(s,f,l)*(f==='産業'?1+.2*F.upstream(s,l):1);L[l].slice(0,4).forEach((n,i)=>out.push({n,w:k*DEPTH[i],f,l}))}}return out};
/* 文明の色や組などが見る、盤面とほかの分野を合わせた一覧 */
F.active=s=>[...s.board.filter(Boolean).map(c=>({n:c.n,w:1,f:'内政'})),...F.streams(s),...(F.troops?.(s)||[]).map(n=>({n,w:.4,f:'軍事'}))];
X.fields=(s,t,tag)=>{if(!s.f3)return;
  for(const x of F.streams(s)){const f=F.nodeFx(x.n),m=1+(X.mult(s,x.n)||0);for(const k in f)t[k]+=f[k]*x.w*(f[k]>0?m:x.f==='産業'?2.4:1.5);for(const g of F.tagsOf(s,x.n))tag[g]=(tag[g]||0)+(1+N[x.n].era)*x.w*m*.8}
  for(const n of F.troops?.(s)||[]){const f=F.nodeFx(n);for(const k in f)t[k]+=f[k]*.22;for(const g of N[n].tags)tag[g]=(tag[g]||0)+(1+N[n].era)*.55}
};

/* ---- 分野の育ち ---- 時代の目安に対する割合 */
const GOAL={内政:[6,6.8,6,3.8,3.4,3.8,4,4.4,5.8,9.2,8.5],軍事:[99,1,2.2,2.4,2.8,4.6,4.4,4.6,4.6,5.6,5],
 産業:[1.54,2.74,2.66,2.14,2.14,2.74,2.57,3.51,4.11,4.2,3.43],学術:[0.51,1.03,1.2,0.9,1.2,1.46,2.06,2.57,2.4,2.91,2.57],社会:[0.89,2.1,2.1,1.86,1.86,2.19,2.43,2.43,1.94,2.1,2.02]};

F.grown=(s,f)=>{const e=s.era,per=n=>Math.max(0,1-.3*Math.max(0,e-N[n].era));let v=0;
  if(f==='内政'){for(const c of s.board)if(c)v+=per(c.n)+.3*(c.l||0)}
  else if(f==='軍事'){for(const n of F.troops?.(s)||[])v+=per(n)}
  else for(const x of F.streams(s))if(x.f===f)v+=per(x.n)*x.w;
  return v};
F.goalOf=(s,f)=>{/* 8手より長く同じ時代にいると、目安が少しずつ下がる（行き止まりを作らない） */
  return F.GOAL[f][s.era]*Math.max(.55,1-.04*Math.max(0,s.turn-s.eraTurn-8))*RISE[s.era]*(f==='内政'&&s.era>2?1.12:1)};
const RISE=[1,1.05,1.15,1.28,1.36,1.38,1.38,1.36,1.32,1.28,1.2];
F.GOAL=GOAL;
/* 文明の姿：5分野の育ちを、その時代の目安と比べたもの（足踏みでゆるむ前の目安で測る） */
F.shape=s=>F.KINDS.map(f=>s.era<1&&f==='軍事'?0:+(F.grown(s,f)/(F.GOAL[f][s.era]*RISE[s.era])).toFixed(2));
F.fieldRate=(s,f)=>F.grown(s,f)/F.goalOf(s,f);
const NEEDF=s=>s.era>=9?3:2;
X.fieldGate=s=>{if(!s.f3)return null;const l=F.KINDS.map(f=>({f,v:F.fieldRate(s,f)})),k=l.filter(x=>x.v>=1).length,need=NEEDF(s);return {t:'時代の目安に届いた分野',v:`${Math.min(k,need)}/${need}`,ok:k>=need,fields:l}};

/* ---- 力を入れる産業・重点研究 ---- */
F.setPush=(s,l)=>{const q=st(s);if(!q||s.over||!LINE.産業[l])return false;const now=q.i||[];q.i=now.includes(l)?now.filter(x=>x!==l):[...now,l].slice(-2);q.it=s.turn;return true};
F.setStudy=(s,l)=>{const q=st(s);if(!q||s.over||l&&LINE.学術[l]==null)return false;q.a=q.a===l?null:l;q.at=s.turn;return true};
/* おすすめ：いま一番よく出る2つ */
F.pushIdea=s=>Object.keys(LINE.産業).map(l=>[l,F.streams(s).filter(x=>x.f==='産業'&&x.l===l).reduce((a,x)=>{const f=F.nodeFx(x.n);return a+x.w/F.push(s,'産業',l)*((f.mat||0)+(f.food||0)*1.2+(f.know||0)*.8+(f.env||0)*(s.env<50?2:.6)*SC[s.era]*.3)},0)]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);
/* 重点研究は、合成の候補にも表れる */
F.wish=(s,n)=>st(s)?.a&&F.lineOf(n)?.[1]===s.f3.a?1.5:0;

/* ---- 制度 ---- need=[数え方, 今, 目安]。どれも恩恵と代償が1つずつ */
const has=(s,f,m)=>{let k=0;for(const n of s.own)if(F.kind(n)===f&&++k>=m)break;return k},tg=(s,t)=>s.own.filter(n=>N[n].tags.includes(t)).length;
const LAW={
 検地:{d:'縄を張り、田の広さを数える。隠し畑は、なくなった。',need:s=>['盤面に置いた回数',s.f3.c.put||0,24],stat:{food:.12},lvl:{stab:-4}},
 祭りの暦:{d:'働かない日を、先に決める。',need:s=>['社会の発明',has(s,'社会',13),13],lvl:{stab:7},stat:{mat:-.06}},
 兵役:{d:'どの家からも、ひとり。',need:s=>['軍事の発明',has(s,'軍事',9),9],army:.12,stat:{food:-.07}},
 同業組合:{d:'技は、門の内側で受け継がれる。',need:s=>['産業の発明',has(s,'産業',20),20],stat:{mat:.14,know:-.07}},
 学びの義務:{d:'朝、畑から子どもの姿が消えた。',need:s=>['学術の発明',has(s,'学術',13),13],stat:{know:.15,mat:-.07}},
 共同備蓄:{d:'屋根の下に、だれのものでもない袋が積まれる。',need:s=>['乗り越えた危機',s.f3.c.calm||0,3],crisis:.18,stat:{food:-.05}},
 公衆衛生:{d:'井戸に蓋をし、手を洗う歌を教える。',need:s=>['〈医〉の発明',tg(s,'医'),13],help:{疫病:.35,蝗害:.15},lvl:{stab:2},stat:{mat:-.05}},
 森の掟:{d:'一本伐ったら、二本植える。',need:s=>['環境75以上で過ごした手',s.f3.c.green||0,14],lvl:{env:11},stat:{mat:-.08}},
 開かれた港:{d:'どこの船でも、嵐の夜は入れてやる。',need:s=>['ほかの国に発明を見せた回数',s.f3.c.talk||0,4],trust:.25,stat:{mat:.05},lvl:{stab:-4}},
 閉ざした門:{d:'鍵は内側にだけある。',need:s=>['戦のない手',s.f3.c.peace||0,24],lvl:{stab:5},ward:.12,trust:-.3,stat:{know:-.04}},
 普請奉行:{d:'図面の右下に、同じ判子が並ぶ。',need:s=>['築いた大事業',(s.works||[]).length,2],work:.25,stat:{food:-.04}},
 発明の褒美:{d:'思いついた者の名を、板に彫る。',need:s=>['手にした発明',s.own.length,90],hint:.3,lvl:{stab:-3}},
 物見の役所:{d:'誰が書いたのか分からない手紙が、毎朝届く。',need:s=>['〈情報〉の装備',s.own.filter(n=>F.GEAR[n]?.s?.k==='情報').length,4],eye:1,stat:{know:-.05}}};
F.LAW=LAW;F.LAWF={社会:['祭りの暦','開かれた港'],産業:['同業組合','普請奉行'],学術:['学びの義務','発明の褒美']};
const SEATS=[0,1,1,2,2,3,3,3,3,3,3];
F.lawSeats=s=>SEATS[s.era];
F.laws=s=>(st(s)?.law||[]).map(x=>x.n);
F.lawOpen=s=>Object.keys(LAW).filter(n=>st(s)?.open[n]);
const live=s=>(st(s)?.law||[]).filter(x=>!warm(s,x.t)).map(x=>LAW[x.n]),all=s=>(st(s)?.law||[]).map(x=>LAW[x.n]);
/* 決める・やめる。at を指定するとその席を入れ替える */
F.setLaw=(s,n,out)=>{const q=st(s);if(!q||s.over||!LAW[n]||!q.open[n]||F.laws(s).includes(n)||q.lawAt===s.turn)return false;if(out)q.law=q.law.filter(x=>x.n!==out);if(q.law.length>=F.lawSeats(s))return false;q.law.push({n,t:s.turn});q.lawAt=s.turn;if(out)s.stab=Math.max(5,s.stab-4);F.note(s,`制度「${n}」を定める。`,'gov');return true};
F.dropLaw=(s,n)=>{const q=st(s);if(!q||!F.laws(s).includes(n))return false;q.law=q.law.filter(x=>x.n!==n);return true};
F.lawSum=(s,k)=>live(s).reduce((a,x)=>a+(x[k]||0),0);
/* おすすめ：いま足りないものを助ける制度 */
F.lawIdea=s=>{const q=F.rates(s),k=SC[s.era],w={food:q.food-q.eat<4?90:35,mat:s.mat<40*k?70:35,know:s.know<F.lore(s)?80:30,stab:q.stabT<50?1.6:.5,env:q.envT<50?1.2:.25};
  const v=n=>{const x=LAW[n];let a=0;for(const g in x.stat||{})a+=x.stat[g]*w[g];for(const g in x.lvl||{})a+=x.lvl[g]*w[g];return a+(x.army||0)*(V0(s)?90:20)+(x.crisis||0)*28+(x.help?5:0)+(x.work||0)*12+(x.hint||0)*10+(x.eye?V0(s)?8:2:0)+(x.trust||0)*4+(x.ward||0)*20};
  return F.lawOpen(s).filter(n=>!F.laws(s).includes(n)).map(n=>({n,v:v(n)})).sort((a,b)=>b.v-a.v)};
const V0=s=>!!(W(s)&&F.w2.warOf(W(s),0));

/* ---- 割り込み ---- */
const old={init:X.init,migrate:X.migrate,rates:X.rates,turn:X.turn,need:X.need,help:X.help};
const blank=()=>({i:[],a:null,law:[],open:{},c:{}});
/* v3.0 より前の保存：盤面の駒を分野へ移し、置けなくなった駒の資材は返す */
const move=s=>{if(s.f3)return;s.f3=blank();const keep=[],gone=[];for(const c of s.board)if(c)(X.sited(c.n)?keep:gone).push(c);
  const n=E[s.era].slots;keep.sort((a,b)=>N[b.n].era-N[a.n].era);for(const c of keep.splice(n))gone.push(c);
  s.board=Array.from({length:n},(_,i)=>keep[i]||null);s.f3.c.put=keep.length+gone.length;s.f3.c.calm=Math.min(2,Math.floor(s.turn/15));
  if(gone.length){const back=gone.reduce((a,c)=>a+(c.c||F.cost(s,c.n))*.6,0);s.mat=Math.max(s.mat,Math.min(60*SC[s.era]+60,s.mat+back*.5));s.f3.moved=gone.length;
    /* 空いた枠は、手持ちの内政と施設で、おすすめどおりに埋めておく */
    for(let k=0;k<gone.length;k++){const i=s.board.indexOf(null);if(i<0)break;const n=F.recommend(s,i,'')[0];if(!n)break;s.board[i]={n,t:s.turn-1,c:0}}}
  look(s);if(s.era)for(const l of F.pushIdea(s))F.setPush(s,l);if(s.f3.it!=null)s.f3.it-=3};
X.init=s=>{s.f3=blank();old.init(s)};X.migrate=s=>{old.migrate(s);move(s)};
X.rates=(s,t)=>{const l={...old.rates(s,t)};if(!s.f3)return l;l.stab=(l.stab||0)-3-s.era*.8;l.env=(l.env||0)-1-s.era*.5;const on=new Set(live(s));for(const x of all(s)){for(const k in x.stat||{})if(x.stat[k]<0||on.has(x))t[k]*=1+x.stat[k];for(const k in x.lvl||{})if(x.lvl[k]<0||on.has(x))l[k]=(l[k]||0)+x.lvl[k]}return l};
X.need=(s,c)=>old.need(s,c)*(1-(s.f3?F.lawSum(s,'crisis'):0));
X.help=(s,c)=>(old.help(s,c)||0)+(s.f3?live(s).reduce((a,x)=>a+(x.help?.[c]||0),0):0);
X.placed=(s,n)=>{if(s.f3)s.f3.c.put=(s.f3.c.put||0)+1};
/* 施設は、その分野を助けるぶんだけ価値が上がる */
X.siteWorth=(s,n)=>{if(!s.f3||!SITE.has(n))return 0;const f=F.kind(n),v=F.fieldRate(s,f);const q=s.f3,l=F.lineOf(n)?.[1];return 1.6+(v<1&&v>.7?2.5:0)+(q.i.includes(l)||q.a===l?4:q.i.length&&f==='産業'||q.a&&f==='学術'?1:0)+(F.LAWF[f]||[]).filter(n=>F.laws(s).includes(n)).length*2.5};
/* 使えるようになった制度を確かめる */
function look(s){const o=[];for(const n in LAW)if(!s.f3.open[n]){const [,a,b]=LAW[n].need(s);if(a>=b){s.f3.open[n]=1;o.push(n)}}return o}
X.turn=(s,ev)=>{old.turn(s,ev);const q=s.f3;if(!q)return;const c=q.c;if(ev.some(e=>e.k==='good'&&e.c))c.calm=(c.calm||0)+1;if(s.env>=75)c.green=(c.green||0)+1;c.peace=V0(s)?0:(c.peace||0)+1;
  if(s.era>=1)for(const n of look(s))ev.push({k:'law',n,t:`制度「${n}」を定められるようになった。`});
  const tr=F.lawSum(s,'trust');if(tr&&W(s))for(const k of F.w2.alive(W(s))){const c=W(s).na[k];if(c.met)c.t=Math.max(-100,Math.min(100,c.t+tr))}
  /* 重点研究：4手ごとに、その分野の手がかりが1つ届く */
  if(q.a&&(s.turn-q.at)%4===0&&s.turn>q.at){const x=F.ways(s).find(x=>F.lineOf(x.n)?.[1]===q.a&&!(s.hints[x.n]>1));if(x){s.hints[x.n]=2;if(s.tr)for(const r of x.r)delete s.tr.c[r];ev.push({k:'study',n:x.n,t:`${q.a}の研究から、手がかりが届いた。`})}}
};
const show=F.show;if(show)F.show=(s,...a)=>{const r=show(s,...a);if(r&&s.f3)s.f3.c.talk=(s.f3.c.talk||0)+1;return r};
const wc=F.workCost;F.workCost=(s,p)=>Math.round(wc(s,p)*(1-(s.f3?F.lawSum(s,'work'):0)));
const wt=F.wit;F.wit=s=>Math.min(.55,(s.f3?Math.min(.3,.035*F.streams(s).filter(x=>x.f==='学術').length):wt(s))+(s.f3?F.lawSum(s,'hint'):0));
const wd=F.ward;F.ward=s=>s.f3?F.lawSum(s,'ward'):wd?.(s)||0;
F.ACH.push(['三つの制度','制度を3つ定める',s=>F.laws(s).length>=3],['五つの柱','5つの分野すべてが、時代の目安に届く（青銅器時代より後）',s=>s.era>=2&&s.f3&&F.KINDS.every(f=>F.fieldRate(s,f)>=1)]);
})();
