/* 返事のある対話（v2.2）。見せる・教える・援助する・引き換えに教える、相手の言葉、本当に起きる飢えと疫病、後日談。
   国 c.case={k:飢え|疫病,s:始まった手,end:決着の手,sev:深刻さ,aid:こちらの助け,oth:ほかの国の助け}  w.ech=[見せた・教えた記録]  w.said=直前の言葉 */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X,V=F.w2,{alive,power,warOf,news,has,learn,rnd,clamp,nm}=V,TY=F.TY,SIT=F.SIT,W=s=>s.w2;
const NEEDS={飢え:['食','水'],疫病:['医','水']};

/* ---- 本当に起きる飢えと疫病 ---- */
const sit0=F.situation;
F.situation=(s,k)=>{const c=W(s).na[k];if(warOf(W(s),k))return '戦禍';if(c.case)return c.case.k;const r=sit0(s,k);return r==='飢え'||r==='疫病'?(F.h32(s.seed0,'z',k,c.mem.length,Math.floor((s.turn+k*2)/6))<.5?'繁栄':'問い'):r};
const own=(c,k)=>Math.min(1.2,[...has(c)].filter(n=>N[n].tags.includes(NEEDS[k][0])&&N[n].era>=c.era-1).length*.3);
function cases(s,ev){const w=W(s),L=alive(w).filter(k=>w.na[k].met);
  for(const k of alive(w)){const c=w.na[k],q=c.case;if(!q)continue;if(s.turn<q.end){if(!q.oth&&alive(w).some(v=>v!==k&&V.R(w,v,k)>=40)&&rnd(w)<.2)q.oth=.6;continue}
    c.case=null;const sum=q.aid+(q.oth||0)+own(c,q.k),ok=sum>=q.sev,half=!ok&&sum>=q.sev*.6;c.pop*=ok?1.03:half?.94:.82;if(!ok)c.vig=Math.max(.55,c.vig-(half?.05:.16));
    if(ok&&q.aid>0)(w.saved??=[]).push({n:c.n,k:q.k});if(q.aid>0){c.t=clamp(c.t+(ok?10:half?5:2),-100,100);w.pres+=ok?2:0}
    const T=q.k==='飢え'?'飢え':'疫病',t=ok?`${c.n}は、${T}を乗り越えた。`:half?`${c.n}の${T}は、多くの傷を残して去った。`:`${c.n}は、${T}で多くの民を失った。`;if(c.met)news(s,t,{log:q.aid>0?'dip':0});
    if(q.aid>0)tell(s,ev,k,{h:ok?'助けは、間に合った':half?'助けは、半ば届いた':'助けは、間に合わなかった',t:t+(q.oth?'ほかの国からも、荷車が来ていたという。':''),v:ok?`「あの冬に来てくれた人の名を、子どもにつけました」`:half?'「全員は救えませんでした。それでも、あなた方が来なければ、もっと」':'「来てくれたことは、忘れません。……遅かったことも」',fx:ok?'信頼＋10':half?'信頼＋5':'信頼＋2'})}
  if(s.turn>7&&alive(w).filter(k=>w.na[k].case).length<2)for(const k of L){const c=w.na[k];if(c.case||warOf(w,k)||s.turn-(c.caseT||0)<14||rnd(w)>.045)continue;c.caseT=s.turn;c.case={k:rnd(w)<(c.food>1.02?.7:.45)?'飢え':'疫病',s:s.turn,end:s.turn+6,sev:1.2+Math.floor(rnd(w)*3)*.6,aid:0,oth:0};news(s,`${c.n}に、${c.case.k==='飢え'?'飢え':'疫病'}が広がり始めた。`);break}}

/* ---- 関わり方 ---- */
const MODE={教:{n:'教える',d:'相手が身につける'},返:{n:'引き換えに教える',d:'相手が身につけ、代わりのものを受け取る'},見:{n:'見せるだけ',d:'技は渡さない'},援:{n:'援助する',d:'今の困りごとだけを助ける。技は渡さない'}};
F.MODE=MODE;
const giftOf=(s,c)=>[...has(c)].filter(n=>N[n]&&!N[n].ai&&!s.own.includes(n)&&N[n].era<=s.era&&!F.shut(s,n)).sort((a,b)=>N[b].era-N[a].era||F.h32(s.seed0,c.n,a)-F.h32(s.seed0,c.n,b))[0]||null;
const aidCost=s=>Math.round(9*SC[s.era]);
/* その関わり方で何が起こるか。実行もこの値を使う */
F.talkMode=(s,k,n,m)=>{const w=W(s),c=w.na[k],b={...F.talkFx(s,k,n)},g=N[n].tags,sit=F.situation(s,k),soc=F.kind?.(n)==='社会'?1.5:1,arm=g.includes('兵');
  b.m=m;b.pop=Math.min(.2,b.pop||0);b.c=Math.round(b.c*soc+(soc>1?2:0)); /* 社会の発明は、心に響きやすい */
  if(m==='見'){const teach=b.teach?5:0;b.t=Math.round((b.t-(b.t>0?teach:0))*(arm?.8:.45));b.c=Math.round(b.c*.6);b.f=Math.round(b.f*(arm?1.25:1)+(N[n].era>c.era?4:0));b.teach=b.pop=b.sci=b.mil=b.tr=b.risk=0}
  else if(m==='返'){b.t=Math.round(b.t*.35);b.c=Math.round(b.c*.4);b.get=giftOf(s,c);if(!b.get)b.mat=Math.round(12*SC[s.era])}
  else if(m==='援'){const q=c.case,hit=q&&g.some(t=>NEEDS[q.k].includes(t));b.t=Math.round(Math.max(6,b.t*.9)+4);b.f=0;b.teach=b.sci=b.mil=b.tr=0;b.cost=aidCost(s);b.help=q?(hit?1.2:.5)+.12*Math.max(0,N[n].era-c.era):1;b.risk=0}
  if(m==='教'&&c.case&&g.some(t=>NEEDS[c.case.k].includes(t))&&b.teach)b.help=.8;
  return b};
F.talkPlan=(s,k,n)=>{const w=W(s),c=w.na[k],knows=has(c).has(n),sit=F.situation(s,k),o=[],add=(m,why='')=>{const x=F.talkMode(s,k,n,m),z=(q,a,b)=>Math.round(clamp(c[q]+x[q],a,b));o.push({m,...MODE[m],x,why,ok:!why,now:{t:Math.round(c.t),f:Math.round(c.f),c:Math.round(c.c)},to:{t:z('t',-100,100),f:z('f',0,100),c:z('c',0,100)}})};
  if(!knows){add('教');if(c.t>-15&&w.lord!==k)add('返')}add('見');if(['飢え','疫病','戦禍','脅威'].includes(sit)&&!warOf(w,0,k))add('援',s.mat<aidCost(s)?`資材${aidCost(s)}が要る`:'');return o};

/* ---- 相手の言葉 ---- 気質×反応。{n}=発明 直前と同じ文は選ばない */
const SAY={
 農耕の民:{喜:['「{n}か。春までに、村じゅうの手に覚えさせよう」','「いい土の匂いがする話だ。{n}、たしかに受け取った」'],畏:['「{n}……あれが畑に向けられたら、と考えてしまう」','「牛たちが騒いでいる。{n}の音は、もう止めてくれないか」'],怒:['「種をまく手に、{n}を持てと？」','「客に見せるものではあるまい。帰ってくれ」'],退:['「似たものなら、納屋にもある」','「前にも聞いた話だ。畑に戻ってもいいかな」'],問:['「{n}は、雨の年にも使えるのかね」','「うちの土でも、うまくいくだろうか」'],礼:['「借りは、実りで返す。それがうちの流儀だ」','「手ぶらでは帰さんよ。持っていってくれ」'],援:['「荷を下ろす前に、まず座ってくれ。……ありがとう」','「この恩は、麦の数だけ覚えておく」']},
 海の民:{喜:['「{n}！ 次の船に積もう。いや、今夜の船だ」','「いい風だ。{n}の話を、次の港まで運んでやる」'],畏:['「沖で{n}に出くわしたら、帆をたたむしかないな」','「波より静かに、{n}が来る。眠れなくなりそうだ」'],怒:['「錨を上げろ。話は終わりだ」','「{n}を見せびらかしに、わざわざ海を渡ったのか」'],退:['「それなら、三つ前の港で見た」','「その歌は、もう覚えてしまったよ」'],問:['「{n}は、塩にやられないか？」','「揺れる船の上でも、同じように働くのか」'],礼:['「海では、もらった分だけ返す。沈まないこつだ」','「船倉から、好きなものを選んでくれ」'],援:['「嵐の中を来たのか。大した船乗りだ」','「灯りを高く掲げておく。帰り道の分だ」']},
 戦の民:{喜:['「{n}。使える。使えるものを、我らは敬う」','「よい。次に並んで戦うときは、これを持って行く」'],畏:['「……{n}か。数を、もう一度聞かせろ」','「剣の柄から、手を離しておこう。今はな」'],怒:['「それで我らが退くと思ったか」','「{n}だと？ 使者を帰せ。まだ歩けるうちに」'],退:['「武器の話かと思えば、また同じか」','「見た。次は、もっと重いものを持って来い」'],問:['「{n}で、何人守れる？」','「それを持つ者は、どれほど鍛えればよい」'],礼:['「施しは受けぬ。取れ。対等な代わりだ」','「借りたままでは、剣が鈍る」'],援:['「この日のことを、盾の裏に刻む」','「頭は下げぬ。だが、忘れもせぬ」']},
 商いの民:{喜:['「{n}ですか。値のつけようがありませんな。つまり、最高です」','「これは売れる。……失礼、これは素晴らしい」'],畏:['「{n}の隣では、商いの声も小さくなります」','「値切るのは、やめておきましょう」'],怒:['「脅しは、帳簿に載せられません」','「お引き取りを。{n}に払う金はありません」'],退:['「同じ品が二つあると、値は半分です」','「それは先月も、見せていただきました」'],問:['「{n}一つに、いくらかかります？」','「壊れたとき、誰が直すのでしょう」'],礼:['「ただほど高いものはない。お代は、これで」','「よい取引でした。次の市でも、ぜひ」'],援:['「この荷には、値札をつけないでおきます」','「帳簿の一番上に、あなた方の名を書きました」']},
 学びの民:{喜:['「{n}！ なるほど、だから……いや、待って、もう一度」','「三日ください。三日で、百の問いにして返します」'],畏:['「理屈はわかります。わかるから、恐ろしい」','「{n}を、誰が止められるのですか」'],怒:['「知を、脅しに使うのですか」','「それは問いではありません。命令です」'],退:['「その式なら、もう壁に書いてあります」','「答えの出た問いですね。次のは、ありますか」'],問:['「{n}は、なぜ動くのですか。どうやって、ではなく」','「もし逆にしたら、どうなります？」'],礼:['「ひとつ教われば、ひとつ返す。学びの作法です」','「わたしたちの書庫からも、一冊」'],援:['「助けられた理由を、ずっと考えています」','「この冬の記録に、最初にあなた方の名を書きます」']},
 祈りの民:{喜:['「{n}を、灯りのそばに置きましょう」','「遠い国の手が、同じ形に合わさっている」'],畏:['「{n}の前では、鐘の音も途切れます」','「どうか、それを使う日が来ませんように」'],怒:['「聖なる日に、{n}を持ち込むとは」','「門を閉めなさい。静かに」'],退:['「その話には、もう祈りを捧げました」','「同じ祈りは、一日に一度で足ります」'],問:['「{n}は、人の心を軽くしますか」','「それを初めて見た人は、泣きましたか」'],礼:['「いただいた分だけ、分け合いましょう」','「これは、祖母から渡すようにと」'],援:['「夜明け前に、門の前に荷がありました。奇跡かと」','「あなた方のために、灯をひとつ増やします」']}};
/* 教わった技から、自分たちで次を作ったとき。{n}=新しい発明 {o}=教わった発明 */
const MADE={農耕の民:['「{o}を植えたら、{n}が実った。そういうことだ」','「{n}は、うちの畑の子だよ。種はあなた方だがね」'],海の民:['「{o}に帆を張ってみたら、{n}になった」','「見てくれ、{n}だ。もう二つの港で話の種になっている」'],戦の民:['「{o}を鍛え直した。{n}と呼んでいる」','「教わったままでは終わらぬ。これが{n}だ」'],商いの民:['「{o}に手を加えまして、{n}として売り出しました」','「{n}、よく売れています。分け前の話は、また今度」'],学びの民:['「{o}の問いの先に、{n}がありました」','「失敗を四十回。四十一回目が、{n}です」'],祈りの民:['「{o}に祈りを重ねたら、{n}になりました」','「{n}の最初のひとつは、門のそばに飾ってあります」']};
const made=(s,k,n,o)=>{const w=W(s),l=MADE[w.na[k].ty],i=(w.said??={})[k+'作']=((w.said[k+'作']??0)+1)%l.length;return l[i].replaceAll('{n}',n).replaceAll('{o}',o)};
const mood=(x,sit,rep,knows)=>x.m==='援'?'援':x.m==='返'?'礼':x.t<=-3?(x.f>=12?'畏':'怒'):x.f>=14&&x.f>x.t?'畏':rep>=1&&x.t<12||knows&&x.t<8?'退':x.t>=12||x.c>=10?'喜':'問';
const RE={喜:'喜ばれた',畏:'畏れられた',怒:'怒らせた',退:'関心を引けなかった',問:'興味を持たれた',礼:'返礼を受けた',援:'感謝された'};F.RE=RE;
F.say=(s,k,r,n)=>{const w=W(s),y=w.na[k].ty+r,l=SAY[w.na[k].ty][r],i=(w.said??={})[y]=((w.said[y]??Math.floor(rnd(w)*l.length))+1)%l.length;return l[i].replaceAll('{n}',n)};

/* その国の今の事情に触れる、もうひとこと。良い返事のときだけ、3回に2回ほど添える */
const NOW={戦禍:['「前線の息子に、手紙で知らせよう」','「今夜は、見張りに温かいものを出せる」','「戦が終わったら、これで最初に橋を直す」'],脅威:['「国境の村にも、すぐ伝えます」','「隣の炉の音が、少し遠くなった気がする」','「一国ではないと知れば、向こうも考えるだろう」'],停滞:['「若者たちが、都へ行くのをやめるかもしれない」','「祖父の道具と、並べて置こう」','「遅れて来た者にも、朝は来るのですね」'],内乱:['「この話なら、両方の村が聞きに来る」','「同じものを作る間は、誰も争わない」','「久しぶりに、広場に椅子が足りなかった」'],飢え:['「今夜は、鍋のふたが重い」','「子どもが、おかわりと言ったんです」','「残りの種は、来年のために取っておきます」'],疫病:['「窓を、ひとつずつ開けています」','「戸口の印が、今朝はひとつ減りました」','「眠れた、と言う人が増えています」'],繁栄:['「祭りの真ん中に飾らせてもらう」','「倉の隣に、もうひとつ棚を作ろう」','「歌にするには、名前が少し短いな」'],問い:['「もうひとつ、聞いてもいいですか」','「夜までいてください。書き取る者を増やします」','「子どもたちが、もう真似を始めている」']};
F.sayNow=(s,k,re,sit)=>{const w=W(s),l=NOW[sit];if(!l||!['喜','援','礼','問'].includes(re)||rnd(w)>.67)return '';const i=(w.said??={})['今'+sit]=((w.said['今'+sit]??Math.floor(rnd(w)*3))+1)%3;return l[i]};
const show0=F.show;
F.show=(s,k,n,free0,m)=>{const w=W(s),c=w.na[k],P=F.talkPlan(s,k,n);if(!free0&&(!F.w2Act(s)||c.cd>s.turn))return null;const p=m?P.find(p=>p.m===m&&p.ok):P.find(p=>p.m==='教')||P.find(p=>p.m==='見');if(!p)return null;
  const x=p.x,sit=F.situation(s,k),b0={t:c.t,f:c.f,c:c.c,tr:c.tr,plan:c.plan?.to===0},ally0=c.t>=55,rep=c.mem.filter(q=>q.g).slice(-3).filter(q=>q.g===(N[n].tags[0]||'工')).length,knows=has(c).has(n),had=alive(w).filter(v=>has(w.na[v]).has(n)),pop=c.pop;
  /* 計算は talkMode の値で行う */
  const fx=F.talkFx;F.talkFx=()=>x;let r;try{r=show0(s,k,n,free0)}finally{F.talkFx=fx}if(!r)return null;
  if(x.cost)s.mat-=x.cost;if(c.case&&x.help)c.case.aid+=x.help;if(p.m==='援'&&sit==='戦禍')c.gift=s.turn+2;
  let got=null;if(x.get){F.gain(s,x.get);got=x.get}if(x.mat)s.mat+=x.mat;if(c.plan?.to===0&&(c.t>=35||c.f>=70))c.plan=null;
  const re=mood(x,sit,rep,knows),facts=[];if(x.teach)facts.push(`${c.n}が「${n}」を身につけた。`);if(got)facts.push(`代わりに「${got}」を教わった。`);if(x.mat)facts.push(`代わりに資材${x.mat}を受け取った。`);if(x.cost)facts.push(`資材${x.cost}を送った。`);
  for(const t of r.lost)if(!t.includes('身につけた'))facts.push(t);if(x.pop>.02)facts.push(`${c.n}の民が${Math.round((c.pop/pop-1)*100)}%増えた。`);
  if(c.case&&x.help)facts.push(`${c.case.k}への助けになる。決着まで${c.case.end-s.turn}手。`);if(p.m==='援'&&sit==='戦禍')facts.push('2手のあいだ、戦いを支える。');if(b0.plan&&!c.plan)facts.push(`${c.n}は、こちらへ兵を向けるのをやめた。`);
  if(!ally0&&c.t>=55&&!c.ally){const d=F.deeds(s,k).find(d=>d.k==='ally');facts.push(c.lord!=null||alive(w).filter(v=>w.na[v].ally).length>=3?'盟約に要る信頼に届いた。ただし、ほかの条件が残っている。':'盟約に要る信頼に届いた。')}
  (w.ech??=[]).push({k,n,m:p.m,s:s.turn,pop:Math.round(c.pop*100)/100,had,inv:c.inv.length});if(w.ech.length>14)w.ech.shift();
  return {t:p.m==='教'||p.m==='返'?`「${n}」を教えた。`:p.m==='援'?`「${n}」で助けた。`:`「${n}」を見せた。`,scene:r.t.replace(/^「[^」]*」を見せた。/,''),lost:[],o:x,k,n,re,say:F.say(s,k,re,n),say2:F.sayNow(s,k,re,sit),b0,b1:{t:c.t,f:c.f,c:c.c},facts,got}};
/* 相手から来た話への返事も、関わり方を選べる。id は「発明|関わり方」 */
const ans0=F.answer;
F.answer=(s,id)=>{const [n,m]=String(id).split('|'),sh=F.show;if(!m)return ans0(s,id);F.show=(a,k,x,f)=>sh(a,k,x,f,m);try{return ans0(s,n)}finally{F.show=sh}};

/* ---- 後日談 ---- 記録で確かめられる事実だけを伝える */
function tell(s,ev,k,o){const w=W(s);(w.tell??=[]).push({k,s:s.turn,...o});if(w.tell.length>12)w.tell.shift();w.tellT=s.turn;ev.push({k:'w2',a:o.q?'tellq':'tell',i:k})}
function echo(s,ev){const w=W(s);if(!w.ech?.length||s.turn-(w.tellT||0)<3)return;
  for(const e of w.ech){const c=w.na[e.k],a=s.turn-e.s;if(c.dead||e.d||a<3)continue;if(a>16){e.d=1;continue}
    const taught=e.m==='教'||e.m==='返',end=o=>{e.d=1;tell(s,ev,e.k,o);return true};
    if(taught){const x=c.inv.slice(e.inv).map(i=>V.NAME[i]).find(x=>N[x]&&x!==e.n&&N[x].rec.some(r=>r.includes(e.n)&&r.every(y=>has(c).has(y)))&&N[x].era>=N[e.n].era);
      const x2=c.eq&&Object.values(c.eq).includes(e.n)&&w.wars.find(z=>z.a===e.k||z.d===e.k);
      if(x2){const foe=x2.a===e.k?x2.d:x2.a;if(foe===0)return end({h:'教えた技が、こちらを向いた',t:`${c.n}は、教わった「${e.n}」を手に、わたしたちと戦っている。`,v:'「師に見せるには、よい機会だ」'});if(w.na[foe].met)return end({h:'教えた技が、戦場にある',t:`${c.n}は、教わった「${e.n}」を手に、${nm(s,foe)}と戦っている。`,v:'「これがなければ、門は破られていた」'})}
      if(x&&a>=4&&w.tell?.at(-1)?.h!=='教えた技が、次を生んだ')return end({q:1,h:'教えた技が、次を生んだ',t:`${c.n}は「${e.n}」をもとに、「${x}」を生み出した。`,v:made(s,e.k,x,e.n),fx:'信頼＋4',go:()=>{c.t=clamp(c.t+4,-100,100)}});
      const v=alive(w).find(v=>v!==e.k&&!e.had.includes(v)&&w.na[v].met&&has(w.na[v]).has(e.n));if(v&&a>=5)return end({q:1,h:'教えた技が、広まった',t:`${c.n}に教えた「${e.n}」を、${w.na[v].n}の人々も使い始めた。`,v:'「どこで覚えたかって？ さあ、みんながやっているからね」',fx:'威信＋2',go:()=>{w.pres+=2;w.sprd=1}});
      if(a>=6&&c.pop>e.pop*1.12&&N[e.n].tags.some(t=>['食','水','医'].includes(t)))return end({q:1,h:'民が増えている',t:`「${e.n}」を教えてから、${c.n}の民は${Math.round((c.pop/e.pop-1)*100)}%増えた。`,v:'「数えるのを、途中でやめました。うれしい方の、数えきれないです」'})}
    if(e.m==='見'&&a>=4&&c.mem.some(q=>q.n===e.n)&&!e.had.includes(e.k)&&has(c).has(e.n))return end({q:1,h:'見せたものを、作り上げた',t:`${c.n}は、見せてもらった「${e.n}」を、自分たちの手で作り上げた。`,v:'「見れば、あとは作るだけだ」'})}
}
F.tells=s=>(W(s).tell||[]).slice().reverse();
const tt=F.talkTurn;
F.talkTurn=(s,ev)=>{cases(s,ev);const n=(W(s).tell||[]).length;if(!ev.some(e=>e.a==='tell')&&!ev.some(e=>e.k==='w2'&&e.a!=='front')){echo(s,ev);const l=W(s).tell?.at(-1);if(l?.go){l.go();delete l.go}}const had=ev.filter(e=>e.a==='tell'||e.a==='tellq');for(const e of had)ev.splice(ev.indexOf(e),1);tt(s,ev);ev.push(...had)};
})();
