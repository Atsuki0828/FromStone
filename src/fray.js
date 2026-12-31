/* 装備の出番（v2.3）。盟友への助太刀、国境の小競り合い、強くなりすぎた国への連合、和の結び方。
   x.aid=助ける国  x.am=助太刀の戦況  x.co=[攻め手に手を貸す国]  w.req={k:'raid',i,...}  w.raidT=最後の小競り合い */
(()=>{
const F=globalThis.FS,{N,SC}=F,X=F.X,V=F.w2,{alive,power,warOf,news,has,rnd,clamp,cellsOf}=V,W=s=>s.w2,TERR=F.TERR,RES=F.RES;
const tell=(s,ev,k,o)=>{const w=W(s);(w.tell??=[]).push({k,s:s.turn,...o});if(w.tell.length>12)w.tell.shift();w.tellT=s.turn;ev.push({k:'w2',a:'tell',i:k})};

/* ---- 助太刀 ---- 盟友が攻められたら、すぐに使いが来る */
function call(s,ev){const w=W(s);if(w.req||w.lord!=null||warOf(w,0)||s.over)return;
  const x=w.wars.find(z=>z.a&&z.d&&w.na[z.d].ally&&!z.asked&&w.na[z.a].met);if(!x)return;x.asked=1;w.req={k:'aid',i:x.d,e:x.a,s:s.turn,al:1};ev.push({k:'w2',a:'req'})}
/* 助けに出た戦の、1手ごとの知らせと、終わったあとの話 */
F.aidWar=s=>W(s)?.wars.find(x=>x.aid!=null&&x.a&&x.d)||null;
function follow(s,ev){const w=W(s);for(const x of w.wars)if(x.aid!=null&&x.a&&x.d)x.live=s.turn;
  const h=(w.helped??=[]);for(const x of w.wars)if(x.aid!=null&&!h.some(q=>q.a===x.a&&q.d===x.d&&q.s===x.s))h.push({a:x.a,d:x.d,s:x.s,k:x.aid,n:cellsOf(w,x.aid).length});
  for(const q of [...h]){const x=w.wars.find(x=>x.a===q.a&&x.d===q.d&&x.s===q.s);if(x){q.am=x.am;continue}h.splice(h.indexOf(q),1);const c=w.na[q.k],e=w.na[q.k===q.a?q.d:q.a];if(c.dead){tell(s,ev,q.k,{h:'盟友は、もういない',t:`${c.n}は敗れ、国はなくなった。`,v:'「最後まで隣にいてくれた旗のことを、誰かが覚えているだろう」'});continue}
    const ok=cellsOf(w,q.k).length>=q.n&&c.lord==null,g=q.am?.best;(w.stood??=[]).push({n:c.n,ok,g:g||null});c.t=clamp(c.t+(ok?12:5),-100,100);c.c=clamp(c.c+6,0,100);w.pres+=ok?4:1;c.mem.push({k:'戦禍',n:'兵',v:1,s:s.turn,y:Math.round(s.year),g:null});
    tell(s,ev,q.k,{h:ok?'ともに守り抜いた':'ともに戦った',t:`${c.n}と${e.n}の戦が終わった。${ok?`${c.n}は土地を守り抜いた。`:'守れなかった土地もある。'}${g?`わたしたちの「${g}」が、いちばんの助けになったという。`:''}`,v:ok?'「隣に立ってくれた。それだけで、門は倍の高さになった」':'「負けた日にも、隣に人がいた。それを忘れない」',fx:`信頼＋${ok?12:5}　威信＋${ok?4:1}`})}}

/* ---- 国境の小競り合い ---- */
const edge=(s,k)=>V.adj(s,k).has(0)||V.adj(s,0).has(k);
function raid(s,ev){const w=W(s);if(w.req||s.era<1||s.turn<11||warOf(w,0)||w.lord!=null||w.peace>s.turn||s.crisis||s.event!=null||(w.calm||0)>s.turn||s.turn-(w.raidT??-9)<(s.f3?6:9)||s.turn-s.eraTurn>14)return; /* 足踏みで苦しい時には重ねない */
  const P=s.diff==='穏やか'?.05:s.diff==='過酷'?(s.f3?.3:.2):s.f3?.24:.14,L=alive(w).filter(k=>{const c=w.na[k];return c.met&&!c.ally&&c.lord!==0&&c.t<22&&!warOf(w,k)&&(c.truce[0]||0)<=s.turn&&c.f<62&&edge(s,k)});if(!L.length||rnd(w)>P)return;
  const k=L.sort((a,b)=>(w.na[a].t-F.TY[w.na[a].ty].war*14)-(w.na[b].t-F.TY[w.na[b].ty].war*14))[0];w.raidT=s.turn;w.req={k:'raid',i:k,s:s.turn,z:Math.floor(rnd(w)*4)};ev.push({k:'w2',a:'req'})}
const WHY=['「羊が境を越えた」と、向こうの村は言う。','井戸の水を、どちらが先に汲むかで始まった。','夜のうちに、境の杭が動いていた。','見張りどうしの口げんかに、武器が混じった。'];
const lootOf=s=>Math.round(9*SC[s.era]);
/* 話し合いの見込み：信頼、心、社会の発明 */
const talkP=(s,c)=>clamp(.3+c.t/160+c.c/200+.03*Math.min(6,s.own.filter(n=>F.kind(n)==='社会'&&N[n].era>=s.era-1).length),.15,.85);
const sides=(s,k)=>{if(s.f3&&F.clash3){const c={...F.front3(s,k),def:true},L=F.clash3(s,k,c),z=[...L.r].sort((a,b)=>a-b)[1],pw=clamp(power(s,k)/power(s,0),.8,1.3),pk=j=>[0,1,2].flatMap(i=>L.why[j+i].map(([v,t])=>[v,F.LANE[i]+'：'+t]));return {ctx:c,me:{...L.me,why:pk(0)},fo:{...L.foe,why:pk(3)},q:z*TERR[c.t].def/pw}}const c=W(s).na[k],ctx={...F.field(s,k),def:true,n:0},e=F.foeEq(s,k),m=F.eqNow(s),me=F.force(m,e,ctx,s.mk),fo=F.force(e,m,{...ctx,def:false});return {ctx,me,fo,q:me.m*TERR[ctx.t].def/(fo.m*clamp(power(s,k)/power(s,0),.8,1.3))}};
F.raidOdds=(s,k)=>s.f3&&F.outlook3?clamp(F.outlook3(s,k,false).p,.08,.95):clamp(.5+(sides(s,k).q-1)*1.3,.08,.95);
const ri=F.reqInfo,an=F.answer;
F.reqInfo=s=>{const w=W(s),q=w.req;if(q?.k==='raid'){const c=w.na[q.i];return {t:`${c.n}との小競り合い`,p:WHY[q.z],duel:q.i,o:[['fight','迎え撃つ',`勝てる見込み${Math.round(F.raidOdds(s,q.i)*100)}%。勝てば資材${lootOf(s)}と畏れ、負ければ資材と人を少し失う`],['parley','話し合う',`収まる見込み${Math.round(talkP(s,c)*100)}%。収まれば信頼が上がる`],['yield','見逃す',`資材${Math.min(Math.round(s.mat),lootOf(s))}を失う。争いは広がらない`]]}}
  const r=ri(s);if(r&&q.k==='aid'&&q.al){r.t=`盟友${w.na[q.i].n}が攻められている`;r.duel=null;r.o[0][2]='今の軍で、ともに戦う。信頼が大きく上がる';r.o[2][2]='信頼が大きく下がる。続けば、盟約は色あせる'}return r};
F.answer=(s,id)=>{const w=W(s),q=w.req;if(q?.k==='aid'&&id==='send'){/* その手のうちに戦が終わっても、話が届くように、送り出した時に控える */const r=an(s,id);for(const x of w.wars)if(x.aid!=null){const h=(w.helped??=[]);if(!h.some(z=>z.a===x.a&&z.d===x.d&&z.s===x.s))h.push({a:x.a,d:x.d,s:x.s,k:x.aid,n:cellsOf(w,x.aid).length})}return r}if(q?.k==='aid'&&q.al&&id==='no'){const c=w.na[q.i];c.t-=10;const r=an(s,id);if(c.t<35&&c.ally){c.ally=false;news(s,`${c.n}との盟約は、静かに終わった。`,{log:'bad'});r.t+='　盟約の書状は、送り返されてきた。'}return r}
  if(q?.k!=='raid')return an(s,id);const c=w.na[q.i],k=q.i,done=(t,o={})=>{w.req=null;w.reqAt=s.turn+3;return {t,...o}},loot=lootOf(s);
  if(id==='yield'){const v=Math.min(s.mat,loot);s.mat-=v;c.t+=3;c.f=Math.max(0,c.f-4);return done('荷車がひとつ、向こう側へ消えた。追う者はいなかった。',{lost:[`資材を${Math.round(v)}失った。`]})}
  if(id==='parley'){if(rnd(w)<talkP(s,c)){c.t+=8;w.pres+=1;w.parl=(w.parl||0)+1;return done('境の石のとなりに、椅子が二つ置かれた。日暮れには、どちらかが笑っていた。',{lost:['信頼が8上がった。']})}c.t-=3;const v=Math.min(s.mat,loot*.6);s.mat-=v;return done('話は、途中で途切れた。',{lost:[`資材を${Math.round(v)}失い、信頼が3下がった。`]})}
  const S=sides(s,k),win=rnd(w)<F.raidOdds(s,k),up=S.me.why.filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).map(x=>x[1]+'。'),dn=S.me.why.filter(x=>x[0]<0).map(x=>x[1]+'。'),fu=S.fo.why.filter(x=>x[0]>0).map(x=>'敵の'+x[1].replace('相手の','こちらの')+'。'),L=[];
  if(win){s.mat+=loot;c.f=clamp(c.f+13,0,100);c.t-=4;w.pres+=1;L.push(...up.slice(0,2),`資材を${loot}得た。畏れが13上がった。`)}
  else{const v=Math.min(s.mat,loot);s.mat-=v;s.pop*=1-.025*S.me.pop;s.stab-=3*S.me.stab;c.f=Math.max(0,c.f-6);L.push(...[...dn,...fu].slice(0,2),`資材を${Math.round(v)}と、人を${(2.5*S.me.pop).toFixed(1)}%失った。`);if(S.me.pop<1)L.push('傷ついた人の多くを、連れて帰ることができた。')}
  F.note(s,`${c.n}との小競り合い${win?'を退ける':'に押される'}。`,win?'wld':'bad');return done(win?'夜明け前に、向こうの火が一つずつ消えていった。':'朝になって、数え直した。やはり、足りなかった。',{h:win?'退けた':'押された',lost:L})};

/* ---- 連合 ---- 一国だけが強くなりすぎると、仲のよくない国どうしが手を結ぶ */
F.league=s=>{const w=W(s),L=alive(w).filter(k=>w.na[k].lord==null&&!w.na[k].ally&&w.na[k].t<30&&!warOf(w,k)),p=power(s,0),top=Math.max(1,...alive(w).map(k=>power(s,k))),big=cellsOf(w,0).length+alive(w).filter(k=>w.na[k].lord===0).length*3;return p>top*1.3&&big>=9&&L.length>=(warOf(w,0)?1:2)?L:[]};
function league(s,ev){const w=W(s);if(s.diff==='穏やか'||s.era<3||w.lord!=null||w.peace>s.turn||s.turn-(w.lgT??-99)<14)return;
  /* 攻めている最中なら、相手の国へ兵を送ってくる */
  const x=warOf(w,0);if(x){if(x.a!==0||x.co||x.t<1)return;const co=F.league(s).slice(0,2);if(!co.length||rnd(w)>(s.diff==='過酷'?.4:.25))return;x.co=co;w.lgT=s.turn;for(const k of co)w.na[k].t=clamp(w.na[k].t-6,-100,100);news(s,`${co.map(k=>w.na[k].n).join('、')}が、${w.na[x.d].n}に兵を送った。`,{k:'war',big:1});ev.push({k:'w2',a:'coal',i:x.d,co});return}
  if((w.calm||0)>s.turn||w.na.some((c,k)=>k&&c.plan?.to===0))return;
  const L=F.league(s);if(L.length<2||rnd(w)>(s.diff==='過酷'?.14:.09))return;const a=L.filter(k=>edge(s,k)&&(w.na[k].truce[0]||0)<=s.turn).sort((x,y)=>power(s,y)-power(s,x))[0];if(a==null)return;
  const co=L.filter(k=>k!==a).slice(0,2);w.lgT=s.turn;w.na[a].plan={to:0,in:4,y:'強くなりすぎた国を止める',cell:null,co};news(s,`${[a,...co].map(k=>w.na[k].n).join('、')}が、わたしたちに向けて手を結んだ。`,{k:'war',big:1});ev.push({k:'w2',a:'league',i:a,co})}

const tt=F.talkTurn;
F.talkTurn=(s,ev)=>{const w=W(s);for(const x of w.wars)if(x.d===0&&!x.co&&x.y==='強くなりすぎた国を止める')x.co=(w.lgC||[]).filter(k=>!w.na[k].dead&&!w.na[k].ally&&w.na[k].t<40);
  const p=w.na.find((c,k)=>k&&c.plan?.co);if(p)w.lgC=p.plan.co;follow(s,ev);call(s,ev);if(!ev.some(e=>e.a==='req')){league(s,ev);raid(s,ev)}tt(s,ev)};

/* ---- 和の結び方 ---- 優勢なら、何を得て終えるかを選ぶ */
const dd=F.deeds,de=F.deed;
/* ---- 戦の目的 ---- 攻めるときに1つ選ぶ。w=ほかの国の信頼の下がり方  done=目的に合う終わらせ方（優勢2から選べる） */
F.warAims=(s,k)=>{const w=W(s),A=F.atlas(s),R=V.reach(s,0).filter(z=>!z.block&&w.own[z.i]===k&&w.na[k].home!==z.i),o=[],old0=R.find(z=>w.org?.[z.i]===0),h=F.supply(s),rs=R.find(z=>A.C[z.i].res&&s.era>=RES[A.C[z.i].res].era-1&&h[A.C[z.i].res]!=='own'),v=alive(w).filter(v=>w.na[v].lord===k);
  if(old0)o.push({k:'back',t:`${A.C[old0.i].nm}を取り戻す`,d:'奪われた土地のための戦。ほかの国の目は、あまり厳しくならない',w:-2,done:'cede',cell:old0.i});
  if(v.length)o.push({k:'free',t:'従う国々を解き放つ',d:`${v.map(i=>w.na[i].met?w.na[i].n:'まだ見ぬ国').join('、')}のための戦。ほかの国の信頼は下がらない`,w:1,done:'loose'});
  if(rs)o.push({k:'res',t:`${A.C[rs.i].nm}の${A.C[rs.i].res}を得る`,d:'ほかの国の信頼が下がる',w:-7,done:'cede',cell:rs.i});
  o.push({k:'rule',t:'従わせる',d:'ほかの国の信頼が大きく下がる',w:-10,done:'subdue'});return o};
const cedeOf=(s,k,x=warOf(W(s),0,k))=>{const w=W(s);if(x?.aim?.cell!=null&&w.own[x.aim.cell]===k&&w.na[k].home!==x.aim.cell&&V.reach(s,0).some(z=>z.i===x.aim.cell&&!z.block))return x.aim.cell;const A=F.atlas(s),l=V.reach(s,0).filter(z=>w.own[z.i]===k&&w.na[k].home!==z.i&&!z.block).map(z=>[z.i,(w.org?.[z.i]===0?5:0)+(A.C[z.i].res&&s.era>=RES[A.C[z.i].res].era-1?3:0)+TERR[A.C[z.i].t].food]);return l.sort((a,b)=>b[1]-a[1])[0]?.[0]??null};
const techOf=(s,k)=>[...has(W(s).na[k])].filter(n=>N[n]&&!s.own.includes(n)&&N[n].era<=s.era&&!F.shut(s,n)).sort((a,b)=>N[b].era-N[a].era)[0]||null;
F.deeds=(s,k)=>{const o=dd(s,k),w=W(s),x=warOf(w,0,k);if(!x)return o;const me=x.a===0?x.p:-x.p,act=F.w2Act(s),i=o.findIndex(d=>d.k==='peace'),A=F.atlas(s),add=[],won=x.aim?.cell!=null&&w.own[x.aim.cell]===0,goal=x.aim?.done;if(won)add.push({k:'cede',t:'目的を果たして終える',d:`${A.C[x.aim.cell].nm}は、もう手の中にある`,ok:act,why:'世界の一手は、この手では使った'});if(goal==='subdue'&&me>=3&&!o.some(d=>d.k==='subdue'))o.unshift({k:'subdue',t:'属国として降らせる',d:'戦をやめ、相手を従える。いずれ独立をうかがう',ok:act,why:'世界の一手は、この手では使った'});if(me>=(goal==='cede'||goal==='loose'?2:3)){const c=cedeOf(s,k),t=techOf(s,k),v=alive(w).filter(v=>w.na[v].lord===k);
    if(c!=null&&!won)add.push({k:'cede',t:`${A.C[c].nm}を譲らせて終える`,d:`${w.org?.[c]===0?'奪われた土地が戻る':A.C[c].res?`${A.C[c].res}のある土地が手に入る`:'国境の土地がひとつ手に入る'}`,ok:act,why:'世界の一手は、この手では使った'});
    add.push({k:'repay',t:'償いを受け取って終える',d:`資材${Math.round(20*SC[s.era])}${t?`と「${t}」`:''}を受け取る`,ok:act,why:'世界の一手は、この手では使った'});
    if(v.length)add.push({k:'loose',t:'従う国々を解き放って終える',d:`${v.map(v=>w.na[v].met?w.na[v].n:'まだ見ぬ国').join('、')}が独立し、深く感謝される`,ok:act,why:'世界の一手は、この手では使った'})}
  const cut=add.filter(d=>me>=3||d.k===goal);for(const d of [...cut,...o])if(d.k===goal){d.t='【目的】'+d.t;d.d+='。目的を果たすと威信が3上がる'}
  o.splice(i<0?o.length:i,0,...cut);return o};
const reached=(s,r,x,id)=>{if(r&&x?.aim?.done===id){W(s).pres+=3;(r.lost??=[]).push('戦の目的を果たした。威信が3上がった。')}return r};
F.deed=(s,k,id,arg)=>{const x=warOf(W(s),0,k),r=deed(s,k,id,arg);return reached(s,r,x,id)};
function deed(s,k,id,arg){
  if(id==='war'){const a=F.warAims(s,k),q=a.find(z=>z.k===arg)||a.at(-1),w=W(s),L=alive(w).filter(v=>v!==k&&w.na[v].met&&w.na[v].ty!=='戦の民').map(v=>[v,w.na[v].t]),r=de(s,k,id);if(!r)return r;for(const [v,t] of L)w.na[v].t=t+(alive(w).find(z=>z===v&&w.na[v].lord===k)&&q.k==='free'?8:q.w);const x=warOf(w,0,k);if(x){x.aim={k:q.k,t:q.t,done:q.done,cell:q.cell??null};x.y=q.t}return r}
  if(!['cede','repay','loose'].includes(id))return de(s,k,id,arg);const w=W(s),c=w.na[k],d=F.deeds(s,k).find(x=>x.k===id);if(!d?.ok)return null;const x=warOf(w,0,k),A=F.atlas(s);w.act=s.turn;w.wars=w.wars.filter(z=>z!==x);c.truce[0]=s.turn+12;w.calm=s.turn+3;c.f=clamp(c.f+10,0,100);
  if(id==='cede'){if(x.aim?.cell!=null&&w.own[x.aim.cell]===0){news(s,`${A.C[x.aim.cell].nm}を守り、${c.n}と和を結ぶ。`,{log:'dip'});return {t:`求めたものだけを手に、兵は帰ってきた。それ以上は、誰も欲しがらなかった。`,lost:[]}}
    const i=cedeOf(s,k,x);w.own[i]=0;c.t-=4;V.look(s);F.w2.frame(s);news(s,`${A.C[i].nm}を得て、${c.n}と和を結ぶ。`,{log:'dip'});return {t:`地図の線が、指一本ぶん動いた。${A.C[i].nm}の村では、看板の文字がふた通りになった。`,lost:[`${A.C[i].nm}が、わたしたちの土地になった。`]}}
  if(id==='repay'){const n=techOf(s,k);s.mat+=Math.round(20*SC[s.era]);if(n)F.gain(s,n);c.t+=2;news(s,`償いを受け取り、${c.n}と和を結ぶ。`,{log:'dip'});return {t:'荷車の列は長く、誰も口をきかなかった。最後の一台が着いたとき、鐘が一度だけ鳴った。',lost:[`資材を${Math.round(20*SC[s.era])}受け取った。`],got:n}}
  const v=alive(w).filter(v=>w.na[v].lord===k);for(const i of v){const q=w.na[i];q.lord=null;q.t=clamp(q.t+38,-100,100);q.c=clamp(q.c+12,0,100);q.mem.push({k:'寛',v:1,s:s.turn,y:Math.round(s.year),n:''})}w.freed=(w.freed||0)+v.length;w.pres+=5;news(s,`${c.n}に従う国々を解き放ち、和を結ぶ。`,{log:'dip'});return {t:`${v.map(i=>w.na[i].n).join('、')}の旗が、もう一度上がった。古い歌の歌詞を、年寄りが教えて回っている。`,lost:[`${v.map(i=>w.na[i].n).join('、')}の信頼が38上がった。威信が5上がった。`]}}
/* ---- 記録と、終わりの物語 ---- */
const w2=f=>s=>!!s.w2&&f(s.w2,s);
F.ACH.push(['隣に立つ','助太刀に出て、盟友の土地を守り抜く',w2(w=>(w.stood||[]).some(x=>x.ok))],['杭のとなりの椅子','国境の小競り合いを、話し合いで3回収める',w2(w=>(w.parl||0)>=3)],['間に合った荷車','飢えや疫病に苦しむ国を、助けて救う',w2(w=>(w.saved||[]).length>0)],['もう一度上がる旗','勝った戦で、相手に従う国を解き放つ',w2(w=>(w.freed||0)>0)],['教え子の教え子','教えた発明が、ほかの国へ広まる',w2(w=>(w.tell||[]).some(t=>t.h==='教えた技が、広まった')||w.sprd)]);
const tale=F.w2Tale;F.w2Tale=s=>{const w=s.w2,P=tale(s),S=(w.stood||[]).filter(x=>x.ok),H=w.saved||[],u=l=>[...new Set(l)];
  if(S.length)P.push(`${u(S.map(x=>x.n)).slice(0,3).join('、')}が攻められた日、わたしたちはその隣に立った。${S.find(x=>x.g)?`「${S.find(x=>x.g).g}」を携えて。`:''}土地は守られ、国境の道に木が植えられた。`);
  else if((w.stood||[]).length)P.push(`${u(w.stood.map(x=>x.n)).slice(0,2).join('、')}とともに戦い、守りきれなかった土地がある。それでも、並んで立った日のことは歌に残った。`);
  if(H.length)P.push(`${H[0].k==='飢え'?'種もみまで食べ尽くした冬':'病が戸口をたたいた季節'}、${H[0].n}に荷車が着いた。${alive(w).some(k=>w.na[k].n===H[0].n)?'その日に生まれた子どもたちは、今も同じ名を持っている。':'国はのちに失われたが、荷車の轍は、道として残った。'}`);
  if(w.freed)P.push('勝った戦の終わりに求めたのは、土地ではなく、ほかの国の自由だった。');return P};
})();
