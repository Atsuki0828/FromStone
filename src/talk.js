/* 国×発明の対話、相手から来る話、盟約・従属・戦、世界会議、結末。nations.js の後に重ねる */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X,V=F.w2,{alive,free,cellsOf,power,warOf,news,R,setR,has,learn,claim,nm,rnd,pick,clamp}=V,TY=F.TY,RES=F.RES;
const W=s=>s.w2,ALLT=['食','水','火','工','商','学','信','兵','医','動'];
/* ---- 相手の今の事情 ---- 実際の状態から決まる */
const SIT={
 戦禍:{n:'戦のさなか',o:['「夜ごと、東の空が赤い。眠れる者がいない」','「兵に出た息子たちの名を、読み上げるだけで日が暮れる」','「槍はある。足りないのは、明日だ」'],up:{兵:1.8,医:1.7,食:1.5}},
 脅威:{n:'隣国におびえる',o:['「国境の鳥が鳴かなくなった。誰かが、いる」','「隣の炉が、昼も夜も燃えている。鍬を作る煙ではない」','「あなた方は、剣を持つ者にどう向き合ってきた？」'],up:{兵:1.8,工:1.3,信:1.2}},
 停滞:{n:'時代に取り残される',o:['「祖父の道具を、まだ使っている。誇りではなく、ほかに無いのだ」','「若者が皆、あなた方の都を目指して出ていく」','「どうすれば、そんなに遠くまで来られた？」'],up:{学:1.8,工:1.6,動:1.4}},
 内乱:{n:'国の中が割れている',o:['「王の命令が、隣の村まで届かない」','「同じ言葉を話すのに、同じ話ができない」','「昨日の友が、今日は柵の向こうにいる」'],up:{信:1.9,学:1.4,食:1.2,火:1.3}},
 飢え:{n:'食べ物が足りない',o:['「種もみまで食べてしまった。来年のことは、誰も言わない」','「子どもが、空の椀をなめている」','「川に魚が戻らない。もう三つの冬になる」'],up:{食:2,水:1.5,動:1.3}},
 疫病:{n:'病が広がっている',o:['「川上の村で、子どもが次々に倒れている」','「朝に看取った者が、夕べには床についた」','「戸口に印をつけた家が、数えきれなくなった」'],up:{医:2.1,信:1.4,学:1.3},risk:['水','動','商']},
 繁栄:{n:'栄えている',o:['「倉が足りぬほど実った。さて、何を見せてくれる？」','「祭りの最中だ。よい客は、よい土産を持ってくる」','「退屈しているのだよ。驚かせてくれないか」'],up:{商:1.5,信:1.4,火:1.3}},
 問い:{n:'知りたがっている',o:['「あの光の筋は何だ？ 毎晩、同じ山へ落ちる」','「あなた方の子は、朝から何を習っている？」','「ひとつ教えれば、ひとつ返そう。古い約束だ」'],up:{学:1.6,水:1.2,動:1.2}}};
F.SIT=SIT;
F.situation=(s,k)=>{const w=W(s),c=w.na[k],z=F.h32(s.seed0,'sit',k,c.mem.length,Math.floor((s.turn+k*2)/6));if(warOf(w,k))return '戦禍';if(z<.6){if(c.era<=s.era-2)return '停滞';if(c.vig<.82)return '内乱';if([...V.adj(s,k).keys()].some(b=>b&&power(s,b)>power(s,k)*1.45||b&&w.na[b].plan?.to===k))return '脅威'}return ['飢え','疫病','繁栄','問い'][Math.floor(z*97)%4]};
/* ---- 印ごとの働き ---- t信頼 f畏れ c心のつながり pop人 sci学び mil軍 tr交易 */
const TAG={食:{t:11,pop:.2},水:{t:6,tr:1,pop:.06},火:{t:4,f:5},工:{t:7,sci:1,mil:1},商:{t:5,tr:1,c:3},学:{t:8,c:5,sci:3},信:{t:5,c:13},兵:{t:-9,f:17,mil:2},医:{t:14,pop:.1,c:3},動:{t:6,tr:1,sci:1}};
F.talkFx=(s,k,n)=>{
  const w=W(s),c=w.na[k],sit=F.situation(s,k),S=SIT[sit],y=TY[c.ty],tg=N[n].tags.length?N[n].tags:['工'],o={t:0,f:0,c:0,pop:0,sci:0,mil:0,tr:0},knows=has(c).has(n),ls=c.mem.filter(m=>m.g).slice(-3).map(m=>m.g);
  tg.forEach((g,i)=>{const b=TAG[g],u=(S.up[g]||1)*(i?.45:1);for(const q in b){let v=b[q]*(q==='tr'?1:u);if(g==='兵'){if(q==='t')v=(sit==='戦禍'||sit==='脅威')&&c.t>-15?13*u/1.3:c.ty==='戦の民'?6:v/u;if(q==='f'&&(sit==='戦禍'||sit==='脅威')&&c.t>-15)v*=.25}o[q]=(o[q]||0)+v}});
  if(tg.some(g=>y.tag.includes(g)))o.t*=1.3;const rep=ls.filter(g=>g===tg[0]).length;o.t*=.62**rep;o.c*=.7**rep;
  if(!knows){o.t+=5;o.teach=1}else{o.t*=.6;o.c*=.8;o.sci=0;o.mil=0}
  if(S.risk&&tg.some(g=>S.risk.includes(g)))o.risk=1;if(o.tr&&(c.tr||warOf(w,k)))o.tr=0;
  if(N[n].era>=c.era+2&&!knows)o.f+=6;if(c.t<-30)o.t*=.75;
  for(const q of ['t','f','c'])o[q]=Math.round(o[q]);return o};
/* 見せられる6枚。印がばらけるように選び、同じ相談の間は変わらない */
F.talkCards=(s,k)=>{const w=W(s),c=w.na[k],sit=F.situation(s,k),z=c.mem.length+'|'+k,own=s.own.filter(n=>N[n].tags.length&&!globalThis.FS_BASE.includes(n)&&N[n].era<=s.era),by={};
  for(const n of own)for(const t of N[n].tags.slice(0,1))(by[t]??=[]).push(n);const best=t=>(by[t]||[]).map(n=>[n,N[n].era*1.2+(has(c).has(n)?0:1.6)+F.h32(s.seed0,z,n)*3]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const ord=ALLT.filter(t=>by[t]).sort((a,b)=>(F.h32(s.seed0,z,a)+(SIT[sit].up[a]?.55:0)+(a==='兵'?.35:0))<(F.h32(s.seed0,z,b)+(SIT[sit].up[b]?.55:0)+(b==='兵'?.35:0))?1:-1),out=[];
  for(let r=0;out.length<6&&r<4;r++)for(const t of ord){const n=best(t)[r];if(n&&!out.includes(n)&&out.length<6)out.push(n)}return out};
const TALE={食:['湯気の向こうで、老人が黙って椀を差し出した。もう一杯、という意味だった。','種を分けた翌年、同じ色の畑が国境の両側に広がった。'],水:['水の引き方を覚えた子どもたちが、一日じゅう溝を掘って遊んでいる。','船着き場に、あなた方の言葉で「ようこそ」と彫られた。'],火:['火の色を見て、長老が目を細めた。「怖いものは、きれいだな」','夜どおし炉を囲み、朝には互いの歌を覚えていた。'],工:['職人たちは三日かけて分解し、四日目に、少し違うものを組み立てた。','「重いな」と笑って、彼らはそれを神殿のとなりに置いた。'],商:['値段の交渉は夜までつづき、最後は両方が損をした顔で握手した。','市場の端に、あなた方の品だけを並べる台ができた。'],学:['説明が終わっても、誰も帰らなかった。質問が、まだ列をつくっていた。','「間違っていたら？」と若者が聞いた。それが、いちばんよい返事だった。'],信:['言葉は通じなかったが、同じところで皆が目を閉じた。','彼らの祭りに、あなた方の節がひとつ混じるようになった。'],兵:['試し撃ちの音が消えたあと、しばらく誰も口を開かなかった。','王は刃先を指でなぞり、「これは、どちらを向くのだ」と聞いた。'],医:['熱の下がった子が最初に言ったのは、「おなかがすいた」だった。','母親は礼を言わず、ただ長いあいだ、手を離さなかった。'],動:['動きだした瞬間、全員が一歩さがり、それから全員が駆け寄った。','「どこまで行ける？」と聞かれ、使者は答えに詰まった。']};
function aidText(n){return `「${n}」を見せた。`}
/* 発明を見せる。知らなければ、相手は本当にそれを身につける */
F.show=(s,k,n,free0)=>{
  const w=W(s),c=w.na[k];if(!free0&&(!F.w2Act(s)||c.cd>s.turn))return null;const sit=F.situation(s,k),o=F.talkFx(s,k,n),g=N[n].tags[0]||'工',lost=[];
  c.t=clamp(c.t+o.t,-100,100);c.f=clamp(c.f+o.f,0,100);c.c=clamp(c.c+o.c,0,100);c.pop*=1+o.pop;c.sci+=o.sci;
  if(o.teach){learn(s,k,n,'教');lost.push(`${c.n}は「${n}」を身につけた。`)}
  if(o.mil&&o.teach)c.vig=Math.min(1.5,c.vig+.04*o.mil);if(c.vig<1&&(g==='信'||g==='食'||g==='医'))c.vig+=.06;
  if(o.risk&&rnd(w)<.45){s.pop*=.95;s.stab-=3;lost.push('行き来が増え、病の一部がこちらへも届いた。')}
  if(o.tr&&c.t>=5){c.tr=true;lost.push(`交易路がひらいた。${supplyText(s,k)}`);F.note(s,`${c.n}との交易が始まる。`,'dip')}
  c.mem.push({k:sit,g,n,s:s.turn,y:Math.round(s.year),e:s.era,v:o.t>=0?1:-1});if(c.mem.length>9)c.mem.splice(1,1);
  if(!free0)w.act=s.turn;c.cd=s.turn+3;w.pres+=o.t>12?1:0;(w.told??={});const T=TALE[g],i=(w.told[g]=(w.told[g]??-1)+1)%T.length;
  if(sit==='飢え'||sit==='疫病'||sit==='戦禍')F.note(s,`${SIT[sit].n}${c.n}に、「${n}」を伝える。`,'dip');
  return {t:aidText(n)+T[i],lost,o}};
function supplyText(s,k){const A=F.atlas(s),r=[...new Set(cellsOf(W(s),k).map(i=>A.C[i].res).filter(r=>r&&s.era>=RES[r].era-1))];return r.length?`${r.join('、')}が届くようになる。`:''}
F.supplyOf=supplyText;
/* 昔のことを覚えている */
F.recall=(s,k)=>{const c=W(s).na[k],l=c.mem.filter(m=>s.turn-m.s>=8);if(!l.length)return '';const m=l[Math.floor(F.h32(s.seed0,k,c.mem.length)*l.length)],y=Math.max(10,Math.round((s.year-m.y)/(s.year-m.y>200?50:10))*(s.year-m.y>200?50:10)),a=`${y}年前`;
  return m.k==='裏切'?`「${a}、あなた方は盟約を破った。孫の代まで語り継いでいる」`:m.k==='戦'?`「${a}の戦の傷は、まだ地面に残っている」`:m.k==='寛'?`「${a}、勝ったあなた方は剣を収めた。あの日の話を、今も子に聞かせる」`:m.v>0?({飢え:`「${a}の冬、「${m.n}」がなければ、この街は無かった」`,疫病:`「${a}、病の村に来てくれたのは、あなた方だけだった」`,戦禍:`「${a}の戦で、「${m.n}」に救われた者の孫が、今の長だ」`}[m.k]||`「${a}に教わった「${m.n}」は、今では私たちの自慢だ」`):`「${a}に見せられた「${m.n}」を、忘れたとは言わせない」`};

/* ---- 決めごと ---- 世界の一手を使う */
const ratio=(s,k)=>power(s,0)/power(s,k);
F.deeds=(s,k)=>{
  const w=W(s),c=w.na[k],o=[],x=warOf(w,0,k),act=F.w2Act(s),q=ratio(s,k),near=V.adj(s,0).has(k),me=x?(x.a===0?x.p:-x.p):0,add=(id,t,d,ok,why)=>o.push({k:id,t,d,ok:ok&&act,why:!act?'世界の一手は、この手では使った':ok?'':why});
  if(x){add('arms','発明で戦う','手持ちの発明を前線に送り、2手のあいだ戦いを有利にする',!x.boost,'もう送っている');if(me>=4)add('subdue','属国として降らせる','戦をやめ、相手を従える。いずれ独立をうかがう',true);add('peace',me>=3?'剣を収める':'和を請う',me>=3?'勝っていながら退く。長く記憶に残る':me<=-2?'国境の土地をひとつ渡して終わらせる':'互いに退く',x.t>=1,'始まったばかりだ');return o}
  if(w.lord===k){add('free','独立を宣言する',c.t>=55?'信頼があれば、戦わずに認められる':'宗主国との戦になる。まわりの助けは期待できる',s.turn-(w.lordT||0)>=4&&(c.t>=55||q>=.7||!!warOf(w,k)),'国力が足りない（宗主国の7割が目安）');return o}
  if(c.lord===0){add('release','独立を認める','信頼が大きく上がり、対等な友になる',true);if(c.c>=45&&s.turn-(c.lordT||0)>=10)add('unite','ひとつの国になる','長い年月と心のつながりが、国境を消す',true);return o}
  if(w.lord!=null)return o;
  if(!c.ally)add('ally','盟約を結ぶ','互いの戦を助け合う。秘伝の発明が伝わり、近代には合作もできる',c.t>=55&&c.lord==null&&alive(w).filter(v=>w.na[v].ally).length<3,c.lord!=null?'ほかの国に従っている':c.t<55?`信頼55以上（いま${Math.round(c.t)}）`:'盟友は3つまで');
  else{add('joint','合作の発明に取り組む',`「${TY[c.ty].joint}」を合成できるようになる`,s.era>=7&&!w.dip[TY[c.ty].joint],s.era<7?'産業革命から':'もう取り組んでいる');add('betray','盟約を破る','ほかの国々も、あなた方を疑うようになる',true)}
  if(!c.ally&&c.lord==null){add('vassal','従属を求める','戦わずに従える。畏れと国力の差が要る',c.f>=45&&q>=1.6&&near,!near?'手が届かない（道や舟が要る）':c.f<45?`畏れ45以上（いま${Math.round(c.f)}）`:'国力の差が足りない');add('war','攻め込む',`国力は相手の${q.toFixed(1)}倍`,near&&s.era>=1&&(c.truce[0]||0)<=s.turn&&!(w.peace>s.turn),!near?'手が届かない（道や舟が要る）':w.peace>s.turn?'世界会議の約束で、今は戦えない':(c.truce[0]||0)>s.turn?'和を結んだばかり':'新石器時代から')}
  return o};
const secret=(s,k)=>{const n=TY[W(s).na[k].ty].secret;if(!W(s).dip[n]){W(s).dip[n]=1;return n}return null};
F.deed=(s,k,id,arg)=>{
  const w=W(s),c=w.na[k],d=F.deeds(s,k).find(x=>x.k===id);if(!d?.ok)return null;const x=warOf(w,0,k);w.act=s.turn;const out=(t,o={})=>({t,...o});
  if(id==='arms'){const g=N[arg].tags,m=1.1+.05*Math.max(0,N[arg].era-c.era+1)+(g.includes('兵')?.16:g.includes('動')||g.includes('火')?.1:g.includes('医')||g.includes('食')?.08:.03);x.boost=Math.min(1.6,m);x.bt=s.turn+2;return out(`「${arg}」が前線に届いた。戦う者たちの顔つきが変わった。`)}
  if(id==='peace'){const me=x.a===0?x.p:-x.p,A=F.atlas(s);w.wars=w.wars.filter(z=>z!==x);c.truce[0]=s.turn+12;w.calm=s.turn+3;
    if(me>=3){c.t+=38;c.mem.push({k:'寛',v:1,s:s.turn,y:Math.round(s.year),n:''});w.pres+=4;for(const v of alive(w))if(v!==k&&w.na[v].met)w.na[v].t+=5;F.note(s,`${c.n}に勝ちながら、剣を収める。`,'dip');return out('勝った側から退いた。相手の将は、しばらく信じられないという顔をしていた。')}
    if(me<=-2){const f=V.reach(s,k).filter(z=>w.own[z.i]===0&&z.i!==w.na[0].home)[0];if(f){w.own[f.i]=k;F.note(s,`${A.C[f.i].nm}を渡し、${c.n}と和を結ぶ。`,'bad');return out(`${A.C[f.i].nm}を渡して、戦を終わらせた。取り戻す日は、来るだろうか。`)}}
    c.t+=8;news(s,`${c.n}と和を結んだ。`,{log:'dip'});return out('互いに一歩ずつ退き、杭が打ち直された。')}
  if(id==='subdue'||id==='vassal'){if(x)w.wars=w.wars.filter(z=>z!==x);for(const v of alive(w))if(w.na[v].lord===k)w.na[v].lord=null;c.lord=0;c.lordT=s.turn;c.plan=null;c.f=Math.max(c.f,55);c.t-=id==='vassal'?6:0;w.wars=w.wars.filter(z=>z.a!==k&&z.d!==k);for(const v of alive(w))if(v!==k&&w.na[v].met){w.na[v].t-=6;w.na[v].f+=6}const n=secret(s,k);news(s,`${c.n}を属国とする。`,{log:'dip'});return out(`${c.n}は膝を折った。その目は、まっすぐこちらを見ている。`,{n})}
  if(id==='release'){c.lord=null;c.t=clamp(c.t+45,-100,100);c.f=10;c.truce[0]=s.turn+15;c.mem.push({k:'寛',v:1,s:s.turn,y:Math.round(s.year),n:''});w.pres+=5;news(s,`${c.n}の独立を認める。`,{log:'dip'});return out('旗が降ろされ、別の旗が上がった。式のあと、二人の長は長いこと並んで座っていた。')}
  if(id==='unite'){for(const i of cellsOf(w,k))w.own[i]=0;const A=c.n;V.perish(s,k,0);w.news.pop();s.log.pop();V.look(s);w.pres+=6;news(s,`${A}と、ひとつの国になる。`,{log:'dip'});return out(`国境の門が外され、柱は両方の広場に一本ずつ立てられた。`)}
  if(id==='ally'){c.ally=true;c.plan=null;c.t=Math.min(100,c.t+8);for(const v of alive(w))if(v!==k&&w.na[v].met&&R(w,k,v)<-25)w.na[v].t-=8;const n=secret(s,k);news(s,`${c.n}と盟約を結ぶ。`,{log:'dip'});return out(`${c.n}と盟約を結んだ。杯は、ふちまで注がれた。`,{n})}
  if(id==='joint'){const n=TY[c.ty].joint;w.dip[n]=1;c.t+=4;F.note(s,`${c.n}と、合作の発明に取り組む。`,'dip');return out('両方の国の若者が、ひとつの机を囲んだ。はじめの一日は、椅子の並べ方で終わった。',{n})}
  if(id==='betray'){c.ally=false;c.tr=false;c.t-=70;c.mem.push({k:'裏切',v:-1,s:s.turn,y:Math.round(s.year),n:''});for(const v of alive(w))if(v!==k)w.na[v].t-=18;w.pres=Math.max(0,w.pres-6);news(s,`${c.n}との盟約を破る。`,{log:'bad'});return out('使者が戻ったとき、門はもう閉じられていた。')}
  if(id==='war'){if(c.tr)c.tr=false;for(const v of alive(w))if(v!==k&&w.na[v].met)w.na[v].t-=w.na[v].ty==='戦の民'?0:7,w.na[v].f+=5;V.war(s,0,k,'');return out(`${c.n}との戦が始まった。鐘が鳴り、鍛冶場の火が増やされた。`)}
  if(id==='free'){if(c.t>=55){w.lord=null;w.pres+=6;c.t+=5;news(s,`${c.n}から独立する。`,{log:'era'});return out(`${c.n}の長は、うなずいて印を押した。「いつか、こうなると思っていた」`,{freed:1})}w.lord=null;V.war(s,0,k,'独立の');const y=warOf(w,0,k);y.boost=1.25;y.bt=s.turn+3;for(const v of alive(w))if(v!==k&&w.na[v].met&&(w.na[v].t>10||R(w,v,k)<-20))w.na[v].t+=6;news(s,'独立の旗を上げる。',{log:'era'});return out('夜明け前、古い旗がもう一度掲げられた。誰が縫い直したのか、名乗り出る者はいなかった。',{freed:1})}
  return null};

/* ---- 相手から来る話 ---- 3手に1回ほど。戦や危機のあとは間を置く */
F.reqInfo=s=>{
  const w=W(s),q=w.req;if(!q)return null;const c=q.i?w.na[q.i]:null,A=F.atlas(s),e=q.e!=null&&q.e!==0?w.na[q.e]:null;
  if(q.k==='plea')return {t:`${c.n}からの使い`,p:SIT[F.situation(s,q.i)].o[q.z%3],talk:q.i,o:[['no','今は力になれない','信頼が下がる']]};
  if(q.k==='aid')return {t:`${c.n}が助けを求めている`,p:`${nm(s,q.e)}に攻められている。使者の靴は、片方しかなかった。`,o:[['send','兵を出す',`${c.n}の信頼が大きく上がる。${e.n}には恨まれる`],['med','仲立ちに入る',`成功の見込み${Math.round(medP(s)*100)}%。うまくいけば両国から感謝される`],['no','見守る',`${c.n}の信頼が下がる`]]};
  if(q.k==='claim')return {t:`${c.n}が土地を求めている`,p:`「${A.C[q.cell].nm}を譲ってほしい」${q.y}ためだと、使者は隠さずに言った。`,o:[['give','譲る','信頼が大きく上がるが、土地を失う'],['share','共に使おうと持ちかける',c.tr?'信頼が上がる':'交易路がひらく',c.t<-10?'信頼−10以上が要る':''],['no','断る','信頼が下がる。相手しだいで戦の火種になる']]};
  if(q.k==='pact')return {t:`${c.n}が盟約を申し出た`,p:'「隣人から、友になる頃合いではないか」',o:[['yes','盟約を結ぶ','秘伝の発明が伝わる。相手の戦に巻き込まれることもある'],['no','今はまだ、と答える','信頼が少し下がる']]};
  if(q.k==='bow')return {t:`${c.n}が従属を迫っている`,p:`「力の差は、数えるまでもない。旗を降ろせば、誰も死なない」`,o:[['yes','従う','戦わずに属国になる。機を見て独立できる'],['show','発明を見せて退かせる','畏れや信頼が生まれれば、相手は引く'],['no','退ける','兵を集め始めるだろう']]};
  if(q.k==='flee')return {t:'国境に、人の列',p:`${e?e.n+'の':''}戦火を逃れた人々が、門の前で朝を待っている。`,o:[['yes','迎え入れる','人口が増え、相手の技がひとつ伝わる。安定が少し下がる'],['no','食べ物だけ渡す','食料を少し使う']]};
  if(q.k==='feat')return {t:`${c.n}の誇り`,p:`${c.n}が世界で初めて作った「${q.n}」を、見に来ないかと言う。`,o:[['learn','学ばせてもらう',`「${q.n}」を身につける。威信が少し下がる`],['self','自分たちの手で作ると答える','威信と安定が上がり、作り方の手がかりがひとつ見える']]};
  if(q.k==='beg')return {t:`${c.n}が独立を願い出た`,p:'「従った日から、孫が三人生まれた。この子らに、旗を見せてやりたい」',o:[['yes','認める','信頼が大きく上がる'],['no','認めない','不満がたまり、反乱が起きやすくなる']]};
  if(q.k==='cong')return {t:`第${w.cong+1}回 世界会議`,p:'長い机に、国の数だけ水差しが置かれた。どの約束を持ち出そうか。',cong:1,o:F.bills(s).map(b=>[b.k,b.t,`${b.d}　賛成の見込み ${b.yes}/${b.all}`,b.why])};
};
const medP=s=>clamp(.32+W(s).pres*.012+(s.own.includes('弁論術')?.12:0)+(s.own.includes('国際連合')?.15:0),.2,.85);
F.answer=(s,id)=>{
  const w=W(s),q=w.req;if(!q)return null;const c=q.i?w.na[q.i]:null,A=F.atlas(s),done=(t,o={})=>{w.req=null;w.reqAt=s.turn+2+Math.floor(rnd(w)*2);return {t,...o}};
  if(q.k==='cong')return cong(s,id,done);
  if(q.k==='plea'){if(id==='no'){c.t-=2;return done('使いは深く礼をして、来た道を戻っていった。')}const r=F.show(s,q.i,id,1);return done(r.t,r)}
  if(q.k==='aid'){const x=warOf(w,q.i,q.e);if(id==='send'){c.t+=26;s.stab-=3;s.food*=.85;w.na[q.e].t-=30;if(x)x.aid=q.i;c.mem.push({k:'戦禍',n:'兵',v:1,s:s.turn,y:Math.round(s.year),g:null});F.note(s,`${c.n}を助けるため、兵を出す。`,'dip');return done('見送りの列は、門の外まで続いた。')}
    if(id==='med'){if(x&&rnd(w)<medP(s)){w.wars=w.wars.filter(z=>z!==x);c.t+=14;w.na[q.e].t+=10;w.na[q.i].truce[q.e]=w.na[q.e].truce[q.i]=s.turn+12;setR(w,q.i,q.e,25);w.pres+=5;news(s,`${c.n}と${nm(s,q.e)}の戦を、仲立ちで終わらせる。`,{log:'dip'});return done('三日目の朝、どちらからともなく椅子が引き寄せられた。戦は終わった。')}c.t+=3;return done('話し合いは、夜明けに決裂した。それでも、席を設けたことは覚えていてくれるだろう。')}
    c.t-=10;return done('返事を持たない使者が、いちばん遠くまで歩くという。')}
  if(q.k==='claim'){if(id==='give'){w.own[q.cell]=q.i;c.t+=30;w.na[q.i].plan=null;F.note(s,`${A.C[q.cell].nm}を、${c.n}に譲る。`,'dip');F.w2.frame(s);return done(`${A.C[q.cell].nm}の境に、新しい石が置かれた。`)}if(id==='share'){c.t+=9;if(!c.tr){c.tr=true;F.note(s,`${c.n}との交易が始まる。`,'dip')}return done(`どちらのものでもある市が立った。${supplyText(s,q.i)}`)}c.t-=9;return done('使者は地図を巻き、無言で席を立った。')}
  if(q.k==='pact'){if(id==='yes'){c.ally=true;c.t+=8;const n=secret(s,q.i);news(s,`${c.n}と盟約を結ぶ。`,{log:'dip'});return done('互いの旗を一枚ずつ交換した。',{n})}c.t-=6;return done('「待つのは得意だ」と、使者は笑った。')}
  if(q.k==='bow'){if(id==='yes'){w.lord=q.i;w.lordT=s.turn;c.t+=20;F.note(s,`${c.n}に従う。`,'bad');return done('旗は降ろされた。畳まれた布は、いちばん古い箱にしまわれた。',{fall:1})}if(id==='no'){c.t-=10;c.plan={to:0,in:4,y:'退けられた屈辱を晴らす',cell:null};return done('「覚えておこう」と、使者は言った。')}const r=F.show(s,q.i,id,1);if(c.t>=5||c.f>=30){c.plan=null;return done(r.t+'　使者は、要求の書状を懐に戻した。',r)}c.plan={to:0,in:5,y:'力の差を示す',cell:null};return done(r.t+'　だが、使者の顔色は変わらなかった。',r)}
  if(q.k==='flee'){if(id==='yes'){s.pop*=1.07;s.stab-=3;w.pres+=2;const c2=q.e?w.na[q.e]:null,l=c2?[...has(c2)].filter(n=>!s.own.includes(n)&&N[n].era<=s.era&&!X.locked(s,n)).sort((a,b)=>N[b].era-N[a].era):[];let n=null;if(l.length){n=l[0];F.gain(s,n)}return done('朝の市に、知らない香りの鍋がひとつ増えた。',{got:n})}s.food*=.9;return done('列は、麦の袋を担いで、次の国へ歩いていった。')}
  if(q.k==='feat'){if(id==='learn'){if(!s.own.includes(q.n))F.gain(s,q.n);w.pres=Math.max(0,w.pres-2);c.t+=6;return done('帰り道、誰もが手の中で同じ形をなぞっていた。',{got:q.n})}w.pres+=2;s.stab+=5;s.hints[q.n]=Math.max(s.hints[q.n]||0,2);return done('「見なくても作れる」と言ってしまった手前、工房の灯りは朝まで消えなかった。')}
  if(q.k==='beg'){if(id==='yes'){c.lord=null;c.t=clamp(c.t+40,-100,100);c.f=8;c.truce[0]=s.turn+15;w.pres+=5;news(s,`${c.n}の独立を認める。`,{log:'dip'});return done('旗が上がる間、二つの国の子どもが同じ柵に登っていた。')}c.t-=18;return done('使者は何も言わなかった。それが、返事だった。')}
};
/* ---- 世界会議 ---- 近代と現代に3回 */
F.bills=s=>{const w=W(s),f=alive(w).filter(k=>w.na[k].met),free0=f.filter(k=>w.na[k].lord==null);
  const vote=(b)=>{let y=1+(w.pres>=25?1:0),n=y;for(const k of f){const c=w.na[k];if(c.lord!=null&&c.lord!==0)continue;n++;if(c.lord===0||c.ally||b(k,c))y++}return {yes:y,all:n}};
  const avg=free0.length?free0.reduce((a,k)=>a+w.na[k].t,0)/free0.length:100;
  const o=[{k:'green',t:'緑の約束',d:'12手のあいだ、環境が8上がる',...vote((k,c)=>c.t+w.pres*.6+(['農','学','祈'].includes(TY[c.ty].k)?22:-6)>20)},{k:'peace',t:'武器を置く約束',d:'12手のあいだ、新しい戦が起こらない',...vote((k,c)=>c.t+w.pres*.6+(c.ty==='戦の民'?-35:12)>20)},{k:'share',t:'知の分かち合い',d:'すべての国の学びが速くなり、未知の発明3つの手がかりを得る',...vote((k,c)=>c.t+w.pres*.6+(['学','商','海'].includes(TY[c.ty].k)?22:0)>20)}];
  if(s.era>=9){const v=vote((k,c)=>c.t+w.pres*.4+c.c*.3>=48);o.push({k:'union',t:'諸国連邦',d:'すべての国が、旗を残したまま、ひとつの議会を持つ',...v,why:f.length<3?'3つ以上の国が要る':w.lord!=null?'独立していることが要る':''})}
  return o};
function cong(s,id,done){const w=W(s),b=F.bills(s).find(x=>x.k===id);w.cong++;w.congAt=s.turn+5;const ok=id==='union'?b.yes>=Math.ceil(b.all*.75):b.yes>b.all/2;
  if(!ok){news(s,`世界会議で「${b.t}」が否決された。`,{log:'dip'});w.pres=Math.max(0,w.pres-1);return done(`賛成${b.yes}、反対${b.all-b.yes}。約束は成らなかった。水差しの水だけが減っていた。`)}
  w.pres+=5;news(s,`世界会議で「${b.t}」が可決された。`,{log:'dip'});for(const k of alive(w))if(w.na[k].met)w.na[k].t+=4;
  if(id==='green')w.env=s.turn+12;if(id==='peace'){w.peace=s.turn+12;for(const k of alive(w))w.na[k].plan=null}if(id==='share'){w.share=1;for(const x of F.ways(s).slice(0,3))s.hints[x.n]=Math.max(s.hints[x.n]||0,2)}
  if(id==='union'){w.union=s.turn;const n=F.checkEnd(s);return done(`賛成${b.yes}、反対${b.all-b.yes}。拍手は、しばらく誰も止められなかった。`,{end:n})}
  return done(`賛成${b.yes}、反対${b.all-b.yes}。約束は成った。`)}

F.talkTurn=(s,ev)=>{
  const w=W(s);for(const x of w.wars)if(x.bt&&x.bt<=s.turn){x.boost=0;x.bt=0}
  if(w.req){const q=w.req,c=q.i&&w.na[q.i];if(q.k!=='cong'&&(q.i&&c.dead||q.k==='aid'&&!warOf(w,q.i,q.e)||q.k==='claim'&&w.own[q.cell]!==0||s.turn-q.s>3)){w.req=null}else return}
  if(s.crisis||s.event!=null||s.over||(w.calm||0)>s.turn||ev.some(e=>e.k==='w2'&&e.a!=='front'))return;
  const L=alive(w).filter(k=>w.na[k].met);
  if(s.era>=8&&w.cong<3&&s.turn>=(w.congAt||s.eraTurn+3)&&L.length>=2&&!warOf(w,0)){w.req={k:'cong',s:s.turn};ev.push({k:'w2',a:'req'});return}
  if(s.turn<w.reqAt||warOf(w,0)||!L.length)return;const A=F.atlas(s),o=[],add=(p,q)=>o.push([p,q]);
  for(const k of L){const c=w.na[k],sit=F.situation(s,k);if(c.cd<=s.turn&&c.t>-45)add(['飢え','疫病','戦禍','内乱','脅威'].includes(sit)?1.6:.9,{k:'plea',i:k,z:Math.floor(rnd(w)*3)});
    if(c.lord===0&&s.turn-(c.lordT||0)>7)add(1,{k:'beg',i:k});if(c.lord!=null)continue;
    const x=w.wars.find(z=>z.d===k&&z.a);if(x&&w.na[x.a].met&&c.t>-10)add(3,{k:'aid',i:k,e:x.a});if(x&&s.era>=2)add(.9,{k:'flee',i:0,e:k});
    if(w.lord==null&&c.t>=52&&!c.ally&&alive(w).filter(v=>w.na[v].ally).length<3)add(2.4,{k:'pact',i:k});
    if(w.lord==null&&s.diff!=='穏やか'&&V.adj(s,k).get(0)===0&&!c.ally&&s.era>=1){const q=power(s,k)/power(s,0)/F.guard(s),T=cellsOf(w,0).filter(i=>i!==w.na[0].home&&A.C[i].nb.some(j=>w.own[j]===k));if(T.length&&c.t<30&&q>.8){const i=T.find(i=>w.org?.[i]===k)??T.find(i=>A.C[i].res)??T[Math.floor(rnd(w)*T.length)];add(1.1,{k:'claim',i:k,cell:i,y:w.org?.[i]===k?'先祖の土地を取り戻す':A.C[i].res&&c.era>=RES[A.C[i].res].era-1?`${A.C[i].res}を得る`:'増えた民を養う'})}if(q>1.9&&c.t<8&&s.turn>15)add(1.5,{k:'bow',i:k})}
    const f=[...has(c)].find(n=>F.MILE.includes(n)&&w.first[V.ID.get(n)]===k&&!s.own.includes(n)&&N[n].era<=s.era&&!X.locked(s,n));if(f&&c.t>5)add(1.5,{k:'feat',i:k,n:f})}
  if(!o.length)return;const last=w.lastReq;let z=o.map(x=>x[0]*(last===x[1].k+x[1].i?.15:last?.startsWith(x[1].k)?.5:1)),t=rnd(w)*z.reduce((a,b)=>a+b,0);for(let i=0;i<o.length;i++){t-=z[i];if(t<=0){w.req={...o[i][1],s:s.turn};w.lastReq=o[i][1].k+o[i][1].i;ev.push({k:'w2',a:'req'});return}}
};
/* ---- 結末 ---- */
const oldEnd={...F.END},realm=s=>{const w=W(s),l=F.atlas(s).L,m=l.filter(i=>w.own[i]===0||w.own[i]>0&&w.na[w.own[i]].lord===0).length;return m/l.length};
Object.assign(F.END,{
 諸国連邦:{k:'諸国連邦',v2:1,d:'世界会議で「諸国連邦」を可決する。',need:s=>[['世界会議で「諸国連邦」を可決',W(s).union?'可決':`会議 ${W(s).cong}/3`,!!W(s).union]]},
 天下統一:{k:'天下統一',v2:1,from:5,d:'中世から後で、陸地の7割を自国と属国にする。',need:s=>[['自国と属国の土地',`${Math.round(realm(s)*100)}/70%`,realm(s)>=.7]]}});
F.netReady=s=>F.END.世界をつなぐ交易網.need(s).slice(0,3).every(x=>x[2]);
F.END.世界をつなぐ交易網={...oldEnd.世界をつなぐ交易網,need:s=>{const w=W(s);if(!w)return oldEnd.世界をつなぐ交易網.need(s);const T=alive(w).filter(k=>w.na[k].tr),m=Math.min(4,alive(w).length),R0=Object.keys(RES),h=F.supply(s);return [['交易路',`${T.length}/${m}`,T.length>=m],['信頼50以上の交易相手',`${T.filter(k=>w.na[k].t>=50).length}/${m}`,T.filter(k=>w.na[k].t>=50).length>=m],['手に入る資源の種類',`${R0.filter(r=>h[r]).length}/5`,R0.filter(r=>h[r]).length>=5],['そのまま続いた手',`${w.netT||0}/6`,(w.netT||0)>=6]]}};
F.endList=s=>Object.keys(F.END).filter(n=>s.w2||!F.END[n].v2);
F.checkEnd=s=>{for(const n of F.endList(s))if(s.era>=(F.END[n].from||9)&&!(s.ends||[]).includes(n)&&F.END[n].need(s).every(x=>x[2])){(s.ends??=[]).push(n);s.endTurn??=s.turn;F.note(s,`結末「${n}」にたどり着く。`,'era');return n}return null};
/* 記録 */
const na=(s,f)=>s.w2?alive(s.w2).filter(k=>f(s.w2.na[k])).length:0;
for(const [n,f] of [['友だち三人',s=>s.w2?na(s,c=>c.ally)>=3:s.civs?.length&&s.civs.every(c=>c.ally)],['孤高',s=>s.era===9&&(s.w2?!na(s,c=>c.ally||c.tr||c.lord===0):!!s.civs?.length&&s.civs.every(c=>!c.ally&&!c.pact))]])F.ACH.find(a=>a[0]===n)[2]=f;
F.ACH.find(a=>a[0]==='友だち三人')[1]='3つの文明と同時に盟約（同盟）を結ぶ';F.ACH.find(a=>a[0]==='孤高')[1]='盟約も交易も属国もなしで現代に着く';F.ACH.find(a=>a[0]==='地図の余白')[1]='地図で8つの地を拓く、または手に入れる';F.ACH.find(a=>a[0]==='地図の余白')[2]=s=>s.w2?cellsOf(s.w2,0).length>8:s.map?.o.length>8;
F.ACH.push(['世界で初めて','世界初の発明を年表に刻む',s=>s.w2&&F.MILE.some(n=>s.w2.first[V.ID.get(n)]===0)],['先駆ける者','1つの文明で世界初を12刻む',s=>s.w2&&F.MILE.filter(n=>s.w2.first[V.ID.get(n)]===0).length>=12],['膝を折った日','属国から独立する',s=>s.log.some(l=>l.t.endsWith('から独立する。')||l.t==='独立の旗を上げる。')],['剣を収める','勝っている戦を、自分から終わらせる',s=>s.log.some(l=>l.t.endsWith('剣を収める。'))],['二つの国の机','合作の発明を生み出す',s=>s.own.some(n=>N[n].dip?.k==='合作')],['すべての旗の下で','「諸国連邦」にたどり着く',s=>(s.ends||[]).includes('諸国連邦')],['ひとつの旗','「天下統一」にたどり着く',s=>(s.ends||[]).includes('天下統一')]);
})();
/* 終わりの物語に足す、世界の歩み */
FS.w2Tale=s=>{const F=FS,w=s.w2,V=F.w2,L=V.alive(w),n=l=>l.map(k=>w.na[k].n).join('、'),P=[],al=L.filter(k=>w.na[k].ally),va=L.filter(k=>w.na[k].lord===0),de=w.na.slice(1).filter(c=>c.dead&&c.met),m=F.milesOf(s).filter(x=>x.by===0),mem=L.map(k=>[k,w.na[k].mem.find(x=>x.v>0&&x.n&&x.g)]).find(x=>x[1]);
  if(w.origin)P.push(F.ORIGIN[w.origin].d.replace('。','だった。').replace('だっただった','だった'));
  if(m.length)P.push(`世界で初めて生み出したものは${m.length}。${m.slice(0,3).map(x=>`「${x.n}」`).join('')}は、どの国の教科書にも載っている。`);
  if(mem)P.push(`${w.na[mem[0]].n}の人々は、「${mem[1].n}」を教わった日のことを、今も祭りにして祝う。`);
  if(al.length)P.push(`${n(al)}とは、最後まで盟友だった。`);if(va.length)P.push(`${n(va)}は、わたしたちの旗の下にある。その下で、別の歌も歌われている。`);
  if(de.length)P.push(`${de.slice(0,3).map(c=>c.n).join('、')}という国が、かつてあった。遺跡の前では、今も誰かが花を替えている。`);
  if(s.log.some(l=>l.t==='独立の旗を上げる。'||l.t.endsWith('から独立する。')))P.push('一度は旗を降ろした。だからこそ、旗の重さを知っている。');return P};
