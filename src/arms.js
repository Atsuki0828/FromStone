/* 使いどころのある発明（v2.2）。発明の5分類、軍の装備3枠、種類ごとの使いどころ。
   s.eq={w武器,g守り,s支え}  s.eqT=戦の最中に最後に替えた手  国は c.eq（実際に持つ発明だけ）
   s.aim=作りたい種類  s.prep={n,c}災いへの手当て  s.way={大事業:{n,e}} */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X,V=F.w2,TERR=F.TERR;
/* ---- 5分類 ---- 図鑑での主な分類。1つの発明に1つだけ。用途は別に決める */
const KN=['軍事','内政','産業','学術','社会'],ARMY=new Set('槍 弓 柵 青銅の剣 城壁 鉄の剣 騎馬 軍隊 三段櫂船 見張り塔 弩 合成弓 騎士 城 火薬 山城 大砲 要塞鉄道 高射砲 電波探知 投石ひも 皮の盾 見張り番 石斧 環濠集落 破城槌 青銅の兜 のろし台 戦闘馬車 盾の陣 斥候 投石機 国境要塞 軍道 長弓 鎖かたびら 野戦病院 火縄銃 沿岸砲台 護送船団 装甲艦 塹壕 軍用電信 戦車 防空壕 航空偵察 ジェット戦闘機 早期警戒網 救難ヘリ 星間護衛艦 軌道防護網 星間救難隊 重装歩兵 攻城塔 伝書鳩 竜騎兵 銃剣 星形要塞 機関銃 衛生隊 落下傘部隊 対戦車砲 航空母艦 輸送隊 装甲車 無人偵察機 精密誘導 平和維持部隊'.split(' '));
F.KINDS=KN;
F.kind=n=>{const x=N[n];if(!x||!x.tags.length&&x.cat==='自')return null;if(x.kd)return x.kd;const t=x.tags,h=(...l)=>t.some(g=>l.includes(g));
  return x.kd=OV[n]||(ARMY.has(n)?'軍事':x.cat==='社'?(t[0]==='医'||t[0]==='食'?'内政':t[0]==='工'||n==='証券取引所'?'産業':n==='学校'||n==='学堂'||n==='研究所'?'学術':'社会'):t[0]==='医'||t[0]==='食'||t[0]==='水'?'内政':t[0]==='学'?'学術':t[0]==='信'||x.cat==='文'?'社会':'産業')};
const OV={};for(const [k,l] of [['産業','丸木舟 帆船 羅針盤 外洋船 蒸気船 運河 造船所 海底電線'],['学術','医学 星の航法'],['内政','犬 住居 火 焚き火'],['社会','封建制 株式会社'],['産業','縄 海上保険'],['内政','団地 栄養学 薬草園']])for(const n of l.split(' '))OV[n]=k;

/* ---- 装備の用途 ---- k=戦い方 g=得意な土地 hit=崩せる守り beat=勝てる戦い方 / vs=抑える戦い方 / 支えの役目 */
const G={};const put=(slot,t)=>{for(const l of t.trim().split('\n')){const [n,k,a,b,c,d]=l.split('|');if(N[n])(G[n]??={})[slot]={k,a:a?a.split(' '):[],b:b?b.split(' '):[],c:c?c.split(' '):[],d}}};
const PL=['平原','流域','砂漠'],HI=['丘陵','山脈'];
/* 名前|戦い方|得意な土地|崩せる守り|勝てる戦い方|ひとこと */
put('w',`
槍|白兵|||機動|馬の足を止める
石斧|白兵|森林|柵||森で、木の柵を断つ
投石ひも|射撃|森林|||軽い装いの相手に強い
弓|射撃|森林 丘陵|||離れて戦う
青銅の剣|白兵||||どこでも戦える
破城槌|攻城||城壁||城壁を崩す
鉄の剣|白兵||||どこでも戦える
騎馬|機動|平原 流域 砂漠|||開けた土地で速い
戦闘馬車|機動|平原 砂漠||白兵|平らな土地で、歩く兵を押し込む
三段櫂船|海|海|||海を渡る戦いに強い
弩|射撃|丘陵 山脈|鎧||高みから鎧を射抜く
合成弓|射撃|平原 砂漠|||馬上から射る
投石機|攻城||城壁||城壁を崩す
騎士|機動|平原 流域|||重い突撃
長弓|射撃|丘陵|||高みで迎え撃つ
火薬|攻城||城壁||城壁を崩す
火縄銃|射撃||鎧 盾||鎧と盾を破る
大砲|攻城|丘陵|城壁 塹壕||城壁と塹壕を崩す
装甲艦|海|海|沿岸||沿岸の砲台に打ち勝つ
飛行機|空|平原 砂漠|||空から攻める
戦車|装甲|平原 砂漠|塹壕 柵||平らな土地で塹壕を越える
ロケット|空|丘陵 山脈|城壁||遠くの城壁に届く
ジェット戦闘機|空|平原 砂漠 海||空|空の戦いを制す
重装歩兵|白兵|平原|盾||密集して盾を押し割る
攻城塔|攻城|平原|城壁 柵||壁の高さを消す
竜騎兵|機動|平原 流域 森林|||馬で着き、降りて撃つ
銃剣|白兵|丘陵 森林|壕||撃ち終えても止まらない
機関銃|射撃|平原 流域||白兵 機動|近づく相手を止める
落下傘部隊|機動|山脈 森林 雪原|塹壕 沿岸||守りの後ろへ降りる
対戦車砲|射撃|丘陵 森林|鎧|装甲|伏せて装甲を待つ
航空母艦|海|海|沿岸|空|海から空を制す
装甲車|機動|平原 砂漠 流域|柵||弾をはじいて走り抜ける
精密誘導|攻城|丘陵 山脈 砂漠|城壁 塹壕 対空||守りの要だけを崩す`);
/* 名前|守りの形|抑える戦い方|得意な土地|守るもの|ひとこと */
put('g',`
皮の盾|盾|射撃|||石や矢を受け止める
柵|柵|白兵 機動|||村のまわりを囲う
環濠集落|柵|白兵 機動|流域|人口|敗れても、人の流出を抑える
城壁|城壁|白兵 機動 射撃|||攻め手を足止めする
青銅の兜|鎧|射撃|||矢から頭を守る
見張り塔|塔|機動 海|||早く気づいて備える
盾の陣|盾|機動 白兵|平原||馬の突撃を受け止める
国境要塞|城壁|白兵 機動 射撃|丘陵||国境を固める
城|城壁|白兵 機動 射撃|||石の壁で受ける
山城|城壁|機動 白兵 装甲|丘陵 山脈||山そのものを守りにする
鎖かたびら|鎧|射撃 白兵|||刃と矢を通しにくい
沿岸砲台|沿岸|海|海||海から来る相手を撃つ
塹壕|塹壕|白兵 機動 射撃|平原 流域||土に潜って守る
要塞鉄道|城壁|白兵 機動 装甲|||兵と砲を素早く運ぶ
高射砲|対空|空|||空からの攻めを抑える
電波探知|対空|空 海|||遠くの影を見つける
防空壕|壕|空||人口 安定|領土は守れないが、人を守る
早期警戒網|対空|空|海|人口|初めの一撃に備える
星形要塞|城壁|白兵 機動 攻城|平原||砲に耐える低く厚い壁
平和維持部隊|柵|白兵 機動 装甲||人口 安定|人々のあいだに立つ
軌道防護網|対空|空||人口|空の外から守る`);
/* 名前|役目|得意な土地||| */
put('s',`
犬|情報|森林|||相手の気配を知る
見張り番|情報||||相手の気配を知る
太鼓|士気||||心をそろえる
薬草|救護||||傷を手当てする
倉|補給||||長い戦を支える
備蓄庫|補給||||長い戦を支える
荷車|補給||||食べ物を前線へ運ぶ
のろし台|情報|丘陵 山脈|||煙で急を知らせる
鐘|士気||||心をそろえる
駅伝|情報||||知らせを速く運ぶ
斥候|情報||||相手の次の手を探る
軍隊|援軍||||鍛えられた兵を送る
街道|補給|平原 流域|||前線へ物を運ぶ
軍道|援軍|平原 丘陵|||助けの兵が早く着く
医学|救護||||傷を癒やす
封建制|援軍||||領主たちが兵を出す
病院|救護||||傷ついた人を迎える
野戦病院|救護||人口||戦場のそばで人を救う
羅針盤|補給|海|||海を越えて物を運ぶ
望遠鏡|情報|丘陵 山脈 海|||遠くを見る
護送船団|補給|海|食料||戦の間も海の道を守る
鉄道|援軍|平原 流域|||兵を一夜で運ぶ
電信|情報||||遠くの前線とつながる
軍用電信|援軍||||盟友の援軍と足並みをそろえる
缶詰|補給||||腐らない食べ物を送る
麻酔|救護||||手術で命をつなぐ
気球|情報|平原|||高くから見る
抗生物質|救護||||傷の病を防ぐ
ラジオ|士気||||家の声を前線に届ける
トラクター|補給|平原|||重い荷を引く
航空偵察|情報||||空から次の手を見る
人工衛星|情報||||空の外から見る
遠隔医療|救護||||離れた医者が診る
伝書鳩|情報|山脈 森林|||山を越えて知らせる
衛生隊|救護|平原 流域|人口||敵も味方も運ぶ
輸送隊|補給|平原 流域|食料||前線へ絶えず運ぶ
無人偵察機|情報|山脈 砂漠|||人を乗せずに見る
救難ヘリ|救護|山脈 雪原 丘陵|人口||孤立した人を助ける
配達機|補給|山脈 雪原|||道のない所へ届ける
量子通信|情報||||読まれない知らせ
星間救難隊|救護||人口||遠い星へ助けに行く`);
F.GEAR=G;const SL={w:'武器',g:'守り',s:'支え'};F.SLOT=SL;F.slots=n=>G[n]?Object.keys(G[n]):[];
F.usable=(n,z)=>!!G[n]?.[z];
/* 作りたいもの：5分類か、装備の用途 */
F.fitsAim=(n,a)=>KN.includes(a)?F.kind(n)===a:!!G[n]?.[a];

/* ---- 1つの装備の効き目 ---- 時代が近いほど強い。相性は「相手の優位を一部抑える」形 */
const Q=(n,e)=>Math.max(.02,Math.min(.12,.085+.016*(N[n].era-e)));
/* 時代が離れた装備は、相性の良さも薄れる */
const Y=(n,e)=>Math.max(.15,Math.min(1,1-.22*Math.max(0,e-N[n].era-2)));
const spot=(o,ctx,f)=>o[f].includes(ctx.t)||ctx.sea&&o[f].includes('海');
/* me,foe={w,g,s} ctx={t:地形,sea:海越し,def:守る側か,n:何手目,era} → {m:戦力の倍率,pop,stab,help,why:[[重み,言葉]]} */
F.force=(me={},foe={},ctx,mk)=>{const r={m:0,pop:1,stab:1,help:1,food:0,info:0,why:[]},w=G[me.w]?.w,g=G[me.g]?.g,u=G[me.s]?.s,fw=G[foe.w]?.w,fg=G[foe.g]?.g,fu=G[foe.s]?.s,e=ctx.era;
  const add=(v,t)=>{r.m+=v;if(t&&Math.abs(v)>=.03)r.why.push([v,t])};
  if(w){let v=Q(me.w,e)*(w.k==='海'&&!ctx.sea?.2:w.k==='攻城'&&fg?.k!=='城壁'?.6:1);const y=Y(me.w,e),good=(spot(w,ctx,'a')?.11*y:0)*(ctx.sea&&!w.a.includes('海')&&['機動','装甲'].includes(w.k)?.35:1)*(fu?.k==='情報'?.5:1),broke=fg&&w.b.includes(fg.k),held=fg&&fg.a.includes(w.k)&&!broke;
    if(held){v=(v+good)*.45;add(v);r.why.push([-.05,`「${me.w}」は、相手の「${foe.g}」に抑えられた`])}
    else{add(v);if(good)add(good,`「${me.w}」が${ctx.sea&&w.a.includes('海')?'海を越える戦い':ctx.t}で生きた`);if(broke)add(.13*y,`「${me.w}」が、相手の「${foe.g}」を崩した`)}
    if(fw&&w.c.includes(fw.k))add(.12*y,`「${me.w}」が、相手の「${foe.w}」に勝った`)}
  if(g){const broke=fw&&fw.b.includes(g.k),v=Q(me.g,e)*(ctx.def?.85:.35)*(broke?.3:1)*(g.k==='沿岸'&&!ctx.sea?.15:g.k==='対空'&&fw&&!g.a.includes(fw.k)?.3:1),shelter=g.k==='壕';add(shelter?.01:v);
    if(!shelter&&fw&&g.a.includes(fw.k)&&!broke)add((ctx.def?.13:.07)*Y(me.g,e),`「${me.g}」が、相手の「${foe.w}」を抑えた`);if(!shelter&&ctx.def&&spot(g,ctx,'b')&&!broke)add(.05*Y(me.g,e),`「${me.g}」が${ctx.sea&&g.b.includes('海')?'海辺':ctx.t}の守りに合っていた`);
    if(broke)r.why.push([-.05,`「${me.g}」は、相手の「${foe.w}」に崩された`]);
    if(g.c.includes('人口'))r.pop*=.5;if(g.c.includes('安定'))r.stab*=.5}
  if(u){const at=spot(u,ctx,'a')?.05*Y(me.s,e):0,k=u.k,z=Q(me.s,e)/.085,yy=Y(me.s,e);
    if(k==='情報'){add(.045*z+at);r.info=1;if(fw&&spot(fw,ctx,'a'))r.why.push([.04,`「${me.s}」で動きを読み、相手の「${foe.w}」に得意の土地を使わせなかった`])}else if(k==='補給'){add(Math.min(.1,.025+.022*(ctx.n||0))*z+at,(ctx.n||0)>=2?`「${me.s}」が、長引く戦を支えた`:'');r.food=1}
    else if(k==='援軍')add(.04*z+at),r.help=1+.5*yy;else if(k==='士気')add(.035*z),r.stab*=1-.6*yy;else if(k==='救護'){const f=(u.b.includes('人口')?.75:.58)*(.45+.55*yy)+(at?.1:0);r.pop*=1-Math.min(.88,f);r.stab*=.75;add(.012*z)}}
  if(mk)for(const z in me){const t=me[z]&&mk[me[z]];if(!t)continue;if(t.includes('兵'))r.m+=.02;if(t.includes('医'))r.pop*=.88} /* 受け継いだ印の小さな得手 */
  r.m=1+Math.max(0,Math.min(.5,r.m));return r};

/* ---- 編成 ---- */
const list=(H,z)=>[...H].filter(n=>G[n]?.[z]);
/* H=持つ発明 foe=知っている相手の装備 ctx。いちばんよい組 */
/* 見込みの勝ち負けも考える：不利な戦ほど、人を守る備えの値打ちが上がる */
const worthOf=(r,foe,me,ctx)=>{const f=foe.w||foe.g?F.force(foe,me,{...ctx,def:!ctx.def}):{m:1},q=(ctx.pw||1)*r.m/f.m,lose=Math.max(.1,Math.min(1,.5+(1-q)*1.6));return r.m/f.m+(1-r.pop)*.17*lose+(1-r.stab)*.06*lose+(r.help-1)*(ctx.ally?.12:.015)};
F.worthOf=worthOf;
F.muster=(H,ctx,foe={},keep={})=>{const o={...keep};for(const z of ['w','g','s']){if(o[z])continue;let b=null;for(const n of list(H,z)){const r=F.force({...o,[z]:n},foe,ctx),v=worthOf(r,foe,{...o,[z]:n},ctx);if(!b||v>b.v)b={v,n}}if(b)o[z]=b.n}return o};
/* 相手との戦場。戦の前は国境の土地から */
F.field=(s,k,x=V.warOf(s.w2,0,k),att=false)=>{const w=s.w2,A=F.atlas(s),c=w.na[k],def=x?x.d===0:!att,f=V.front(s,def?k:0,def?0:k),C=f&&A.C[f.i];return {i:f?.i??null,t:C?.t||'平原',sea:!!f?.sea,def,n:x?.t||0,era:Math.max(s.era,c.era),pw:power2(s,k),ally:V.alive(w).some(v=>w.na[v].ally||w.na[v].lord===0)}};
const power2=(s,k)=>Math.max(.4,Math.min(2,V.power(s,0)/V.power(s,k)));
/* 相手の装備は、最後に確かめたもの。いない国は標準の装備 */
F.foeEq=(s,k)=>{const c=s.w2.na[k];return c.eq||(c.eq=F.muster(V.has(c),{t:'平原',def:false,n:0,era:c.era}))};
F.myEq=s=>{const o={...(s.eq||{})};for(const z in o)if(!s.own.includes(o[z])||!G[o[z]]?.[z])delete o[z];return o};
/* 決めていない枠は、相手を考えずに時代の新しいものが入る */
F.eqNow=s=>{const o=F.myEq(s);for(const z of ['w','g','s'])if(!o[z]){const n=list(s.own,z).sort((a,b)=>N[b].era-N[a].era)[0];if(n)o[z]=n}return o};
const atWar=s=>!!V.warOf(s.w2,0);
F.canEquip=s=>!atWar(s)||s.eqT!==s.turn;
F.equip=(s,z,n)=>{if(s.over||!SL[z]||n&&(!s.own.includes(n)||!G[n]?.[z])||!F.canEquip(s))return false;const o=(s.eq??={});if((o[z]||'')===(n||''))return true;if(n)o[z]=n;else delete o[z];if(atWar(s))s.eqT=s.turn;return true};
/* おすすめ：開戦前は3枠まとめて、開戦後はいちばん効く1枠だけ */
F.equipBest=(s,k)=>{if(!F.canEquip(s))return null;const L=V.alive(s.w2).filter(i=>s.w2.na[i].met);k??=L.sort((a,b)=>V.power(s,b)-V.power(s,a)-(s.w2.na[a].t<0?-3:0))[0];const ctx=k?F.field(s,k):{t:'平原',def:true,n:0,era:s.era},foe=k?F.foeEq(s,k):{},best=F.muster(s.own,ctx,foe);
  if(!atWar(s)){s.eq={...best};return best}const now=F.eqNow(s),v=o=>worthOf(F.force(o,foe,ctx,s.mk),foe,o,ctx);let b=null;for(const z of ['w','g','s'])for(const n of list(s.own,z)){const g=v({...now,[z]:n})-v(now);if(g>.005&&(!b||g>b.g))b={g,z,n}}if(!b)return null;F.equip(s,b.z,b.n);return {[b.z]:b.n}};
/* 進言：今の材料で作れるまだ見ぬ発明のうち、この相手にいちばん効く備え。名前は伏せる */
F.counsel=(s,k)=>{const ctx=F.field(s,k),foe=F.foeEq(s,k),now=F.eqNow(s),v=o=>worthOf(F.force(o,foe,ctx,s.mk),foe,o,ctx),b0=v(now);let b=null;
  for(const x of F.ways(s))for(const z of F.slots(x.n)){const g=v({...now,[z]:x.n})-b0;if(g>.035&&(!b||g>b.g))b={g,z,n:x.n}}if(!b)return null;
  const g=G[b.n][b.z],fw=G[foe.w]?.w,fg=G[foe.g]?.g,at=spot(g,ctx,b.z==='w'?'a':b.z==='g'?'b':'a');
  const t=b.z==='w'?fg&&g.b.includes(fg.k)?`相手の「${foe.g}」を崩せる武器`:fw&&g.c.includes(fw.k)?`相手の「${foe.w}」に勝てる武器`:at?`${ctx.sea&&g.a.includes('海')?'海の戦い':ctx.t}で生きる武器`:'今より進んだ武器':b.z==='g'?fw&&g.a.includes(fw.k)?`相手の「${foe.w}」を抑える守り`:at?`${ctx.t}に合う守り`:'今より進んだ守り':{情報:'相手の動きを読む支え',補給:'長い戦を支える備え',援軍:'味方の助けを生かす支え',士気:'人々の心を保つ支え',救護:'傷ついた人を救う支え'}[g.k];
  return {z:b.z,t,g:b.g}};
/* 守りを装備していることは、攻めようとする国にも伝わる */
F.ward=s=>{const g=F.eqNow(s).g;return g?Q(g,s.era)*1.1:0};
/* 見込み。偶然をのぞいた、いまの戦力の比 */
F.outlook=(s,k,att)=>{const c=F.field(s,k,undefined,att),a=F.force(F.eqNow(s),F.foeEq(s,k),c,s.mk),b=F.force(F.foeEq(s,k),F.eqNow(s),{...c,def:!c.def});return {ctx:c,me:a,foe:b,q:V.power(s,0)*a.m/(V.power(s,k)*b.m)}};

/* ---- 種類ごとの使いどころ ---- */
/* 内政ほか：災いの兆しに、手当てを1つ。盤面に置かなくてよい */
const EX={食:['food','食料が残る'],医:['pop','人々が元気になる'],水:['env','環境が良くなる'],信:['stab','安定が上がる'],学:['know','知識が残る'],工:['mat','資材が残る'],商:['mat','資材が残る'],火:['food','食料が残る'],動:['mat','資材が残る'],兵:['stab','安定が上がる']};
F.prepList=s=>{if(!s.crisis)return [];const c=F.CR[s.crisis.n].tags,l=s.own.filter(n=>N[n].tags.some(t=>c.includes(t))&&!globalThis.FS_BASE.includes(n)).map(n=>{const g=N[n].tags.find(t=>!c.includes(t))||N[n].tags[0];return {n,h:Math.max(.08,Math.min(.3,(F.kind(n)==='内政'?.24:.17)+.025*(N[n].era-s.era))),g,x:EX[g][1]}}).sort((a,b)=>b.h-a.h||N[b.n].era-N[a.n].era);
  const o=[],seen=new Set();for(const x of l)if(!seen.has(x.x)&&seen.add(x.x))o.push(x);for(const x of l)if(o.length<4&&!o.includes(x))o.push(x);return o.slice(0,4)};
F.prepare=(s,n)=>{const x=F.prepList(s).find(x=>x.n===n);if(!x)return false;s.prep={n,h:x.h,g:x.g,c:s.crisis.n};return true};
const old={help:X.help,turn:X.turn,migrate:X.migrate};
X.help=(s,c)=>(old.help?.(s,c)||0)+(s.prep?.c===c&&s.crisis?.n===c?s.prep.h:0);
/* 産業：大事業の始めに、工法を1つ */
const WAY={動:['fast','初めの1段が2段分進む'],工:['cheap','要る資材が25%減る'],学:['wise','完成したとき、知識が増える'],商:['cheap','要る資材が25%減る'],火:['fast','初めの1段が2段分進む']};
F.wayList=(s,p)=>{const o={};for(const n of s.own.filter(n=>['産業','学術'].includes(F.kind(n))&&!globalThis.FS_BASE.includes(n)&&n!==F.WORK[p].need).sort((a,b)=>N[b].era-N[a].era)){const w=WAY[N[n].tags[0]];if(w&&!o[w[0]])o[w[0]]={n,e:w[0],d:w[1]}}return Object.values(o)};
const wc=F.workCost,wk=F.work;
F.workCost=(s,p)=>Math.round(wc(s,p)*(s.way?.[p]?.e==='cheap'?.75:1));
F.setWay=(s,p,n)=>{const x=F.wayList(s,p).find(x=>x.n===n);if(!x||s.workAt?.[p]||(s.works||[]).includes(p))return false;(s.way??={})[p]={n,e:x.e};return true};
F.work=(s,p)=>{const c=F.workCost(s,p);if(s.mat<c)return 'mat';const d=wc(s,p)-c;s.mat+=d;const r=wk(s,p);if(r!=='ok'&&r!=='done'){s.mat-=d;return r}const y=s.way?.[p];if(y?.e==='fast'&&s.workAt?.[p]===1)s.workAt[p]=2;if(r==='done'&&y?.e==='wise')s.know+=14*SC[s.era];return r};
/* 学術：盤面の学術の発明1つにつき、ひらめきが6%安くなる（3割まで） */
F.wit=s=>Math.min(.3,.06*s.board.filter(c=>c&&F.kind(c.n)==='学術').length);
const hi=F.hint,ri=F.riddle,wy=F.ways;
F.hint=s=>{const h=hi(s);return h&&{...h,c:Math.max(1,Math.round(h.c*(1-F.wit(s))))}};F.riddle=(s,n)=>{const q=ri(s,n);return {...q,c:Math.max(1,Math.round(q.c*(1-F.wit(s))))}};
F.buyHint=s=>{const h=F.hint(s);if(!h||s.know<h.c)return null;s.know-=h.c;s.hints[h.n]=h.lv;return h};
F.buyRiddle=(s,n)=>{const q=F.riddle(s,n);if(!q.r||q.lv>2||s.know<q.c)return false;s.know-=q.c;s.hints[n]=q.lv+1;return true};
/* 立て直し：足踏みが重なって抜け出せないとき、1つの時代に1回だけ。知識の半分を使い、停滞を16手ぶん和らげる */
const cm=X.calm;X.calm=s=>cm(s)+(s.relief===s.era?16:0);
F.canRelief=s=>!s.over&&s.relief!==s.era&&F.stale(s)>=5&&!F.gate(s).ok;
F.rebuild=s=>{if(!F.canRelief(s))return false;s.know*=.5;s.relief=s.era;s.stab=Math.min(100,s.stab+18);s.food+=s.pop*1.5;F.note(s,'暮らしを立て直し、もう一度歩き出す。','good');return true};
X.turn=(s,ev)=>{const p=s.prep;if(p&&s.crisis?.n!==p.c){const ok=ev.some(e=>e.k==='good'&&e.c===p.c);s.prep=null;const k=SC[s.era],g=EX[p.g][0];if(g==='food')s.food+=6*k;else if(g==='mat')s.mat+=9*k;else if(g==='know')s.know+=7*k;else if(g==='pop')s.pop*=1.04;else s[g]=Math.min(100,s[g]+5);
    const e=ev.find(e=>e.c===p.c&&(e.k==='good'||e.k==='bad'));if(e)e.t+=` 手当てに使った「${p.n}」で、${EX[p.g][1].replace('が残る','が残った').replace('になる','になった').replace('が良くなる','が良くなった').replace('が上がる','が上がった')}。`}
  old.turn(s,ev)};
})();
