/* 5つの分野の画面（v3.0）。国づくりの盤面は ui.js、ここは軍事・産業・学術・社会。ui.js から部品を受け取って描く */
globalThis.FSFIELD=U=>{
const F=FS,{N,E}=F,V=F.w2,{esc,num,acts,sheet,tok,dT,TN,ST,uic,KI,ZI}=U,W=()=>U.s.w2,Z=['w','g','s'];
const flat=h=>h.replace(/<button/,'<span').replace(/<\/button>$/,'</span>');
/* 上の切り替え。時代の目安に届いた分野は◎ */
const NM={内政:'内政',軍事:'軍事',産業:'産業',学術:'学術',社会:'社会'},ORD=['内政','軍事','産業','学術','社会'];
const todo=(s,f)=>s.era>=1&&(f==='産業'?!s.f3.i.length:f==='学術'?s.era>=2&&!s.f3.a:f==='社会'?F.laws(s).length<F.lawSeats(s)&&F.lawOpen(s).some(n=>!F.laws(s).includes(n)):f==='軍事'?!!V0(s)&&F.canMove(s):false);
const V0=s=>s.w2&&V.warOf(s.w2,0);
function tabs(sub){const s=U.s;return `<div class="ftabs" role="tablist">${ORD.map(f=>{const v=F.fieldRate(s,f),no=f==='軍事'&&s.era<1;return `<button role="tab" aria-selected="${f===sub}" class="${f===sub?'on':''} ${v>=1?'ok':''}" data-act="field:${f}"><b>${uic(KI[f])}${NM[f]}</b><i class="pb"><i style="width:${no?0:Math.min(100,Math.round(v*100))}%"></i></i><small>${no?'まだ':v>=1?'目安に到達':Math.round(v*100)+'%'}</small>${todo(s,f)?'<em>!</em>':''}</button>`}).join('')}</div>`}
const need=f=>{const s=U.s,v=F.fieldRate(s,f);return v>=1?'':`<p class="lead">新しい時代の発明が増えると、目安に近づく。</p>`};

/* ---- 軍事 ---- */
let foe=null;
const rival=()=>{const s=U.s;if(!s.w2)return null;const x=V0(s);if(x)return x.a||x.d;const L=V.alive(W()).filter(k=>W().na[k].met&&W().na[k].lord!==0);if(foe!=null&&L.includes(foe))return foe;return L.sort((a,b)=>W().na[a].t-W().na[b].t||V.power(s,b)-V.power(s,a))[0]??null};
const word=v=>v>1.35?['優勢','gd2']:v>1.08?['やや優勢','gd']:v>.92?['互角','ev']:v>.74?['やや劣勢','bd']:['劣勢','bd2'];
const pct=p=>p>.8?'かなり有利':p>.6?'有利':p>.42?'五分':p>.25?'不利':'かなり不利';
const cell=(n,o={})=>`<${o.a?`button data-act="${o.a}"`:'div'} class="ac ${o.c||''}">${n===undefined?'<span class="hid">？</span>':n?`${flat(tok(n))}<small>${F.GEAR[n][o.z].k}</small>`:`<span class="none">${o.e||'空き'}</span>`}</${o.a?'button':'div'}>`;
/* 列ごとの見通し。札の中でも使う */
function lanes(k,att,o3){const s=U.s,o=o3||F.outlook3(s,k,att);return `<div class="lanes">${o.lanes.map((v,i)=>{const [t,c]=word(v);return `<div class="${c}"><small>${F.LANE[i]}・${o.ctx.T[i]}</small><b>${t}</b></div>`}).join('')}</div>`}
function duel(k,att){const s=U.s,o=F.outlook3(s,k,att),f=F.foeSeen(s,k),a=F.army(s);return `<div class="d3"><div class="who"><b>${esc(W().na[k].n)}</b><small>${F.canSee(s)?F.FORM[f.st].n:'見えるのは前列だけ'}</small></div><div class="r3">${[0,1,2].map(i=>cell(f.g[i],{z:'w',e:'兵なし'})).join('')}</div>${lanes(k,att,o)}<div class="r3">${[0,1,2].map(i=>cell(a.g[i],{z:'w',e:F.armyOpen(s,i)?'空き':'まだ'})).join('')}</div><div class="who"><b>わたしたち</b><small>${F.FORM[a.st].n}</small></div></div><p class="sub">${o.ctx.sea?'海を越える戦い。':''}${o.ctx.def?'守る側':'攻める側'}。3列のうち2列を取れば勝ち。見込みは<b>${pct(o.p)}</b></p>`}
function army(){
  const s=U.s;if(s.era<1)return `<p class="lead">新石器時代になると、軍を並べられます。</p>`;
  const a=F.army(s),k=rival(),x=V0(s),can=F.canMove(s),h=F.haul(s),over=h.use>h.max,f=k!=null?F.foeSeen(s,k):null,see=F.canSee(s),o=k!=null?F.outlook3(s,k,x?x.a===0:false):null,adv=k!=null?F.advice3(s,k):null,nx=k!=null?F.nextFoe(s,k):null,rows=[0,1,2].filter(r=>F.armyOpen(s,r*3+1)),cn=k!=null&&F.counsel(s,k),L=s.w2?V.alive(W()).filter(q=>W().na[q].met&&W().na[q].lord!==0):[];
  return `${need('軍事')}<div class="card army ${x?'war':''}"><h3>${k!=null?esc(W().na[k].n)+(x?'との戦':'と比べる'):'軍の並び'}<small>${x?`${x.t}手目`:a.au?'おまかせ':'自分で並べた'}</small></h3>
  ${f?`<div class="g3">${(see?rows:[0]).slice().reverse().map(r=>[0,1,2].map(i=>cell(f.g[r*3+i],{z:Z[r],c:'fo',e:'なし'})).join('')).join('')}</div>${see?'':'<p class="sub">見えるのは相手の前列だけ。後列に「情報」の支えを置くと、すべてと次の動きが見える。</p>'}${lanes(k,null,o)}`:'<p class="sub">まだ、どの国とも出会っていません。</p>'}
  <div class="g3 my">${rows.map(r=>[0,1,2].map(i=>{const q=r*3+i;return F.armyOpen(s,q)?cell(a.g[q],{z:Z[r],a:can?'acell:'+q:'',c:can?'':'lock'}):'<div class="ac shut">まだ</div>'}).join('')).join('')}</div>
  ${F.wazas?(()=>{const w=F.wazas(s);return w.some(Boolean)?`<div class="wz">${w.map(n=>`<div>${n?`<b>${n}</b>`:''}</div>`).join('')}</div>`:''})():''}
  <p class="sup ${over?'warnt':''}">兵站 ${h.use}/${h.max}${over?`　足りず、全体の力が${Math.min(50,(h.use-h.max)*9)}%落ちている`:''}</p>
  ${o?`<p>見込み：<b>${pct(o.p)}</b>${x?'':'（攻められたとき）'}</p>`:''}${nx?`<p class="note2"><b>相手の次の動き</b>${esc(nx)}</p>`:''}${adv?`<p class="note2"><b>参謀</b>${esc(adv.t)}。</p>`:''}
  ${x?.rep?.lanes?`<details class="rep"><summary>前の戦い：${x.rep.lanes.map((v,i)=>`${F.LANE[i]}${v?'○':'×'}`).join(' ')}　${esc(x.rep.h)}</summary>${x.rep.up.length?`<p class="rp"><b>力になったこと</b>${x.rep.up.map(esc).join('<br>')}</p>`:''}${x.rep.dn.length?`<p class="rp"><b>苦しかったこと</b>${x.rep.dn.map(esc).join('<br>')}</p>`:''}${x.rep.soft.length?`<p class="rp">${x.rep.soft.map(esc).join('<br>')}</p>`:''}</details>`:''}
  <p class="sub">${x?can?'この手に1か所だけ動かせる。':'この手はもう動かした。次の手にまた動かせる。':'平和なうちは、いくつでも動かせる。触らなくても、新しい発明で自動的に並ぶ。'}</p></div>
  ${cn?`<button class="card idea" data-act="seek:${cn.z}"><h3>参謀の進言<small>合成で探す</small></h3><p>${esc(cn.t)}が、今の材料で作れそうだ</p></button>`:''}
  ${x?'':drillCard()}
  ${x?acts([['staff:'+k,'参謀に任せる（1か所）','',!can],['nat:'+k,'和を結ぶ・これからを決める','alt']]):`${acts([...(a.au?[]:[['autoarmy','おまかせに戻す','alt']]),...(L.length>1?[['rivals','比べる相手を変える','alt']]:[])])}`}
  <h2 class="sec">構え</h2><p class="lead">${x?'戦の間は構えだけが変わり、1か所ぶんに数える。':'選ぶと、手持ちの発明で自動的に並ぶ。'}</p><div class="pick">${Object.entries(F.FORM).map(([id,q])=>{const p=k!=null&&F.outlook3(s,k,x?x.a===0:false,x?null:F.formPlan(s,id,k).g,id).p;return `<button class="${a.st===id?'on':''}" data-act="form:${id}" ${can?'':'disabled'}><span>${q.n}<small>${q.d}</small></span>${k!=null?`<span>${pct(p)}</span>`:''}</button>`}).join('')}</div>
  <p class="lead">白兵は機動に、機動は射撃と攻城に、射撃は白兵と空に強い。攻城は装甲に、装甲は白兵と射撃に、空は装甲と攻城に強い。</p>`}
/* 机上の戦：決まった手数で2列を取る、詰め問題 */
let dsel=null;
/* 装備の特徴を短く：土地、崩せる守り、抑える戦い方 */
const gs=(n,z)=>{const g=F.GEAR[n][z],o=[];if(z==='w'){if(g.a.length)o.push(g.a.join('・')+'で強い');if(g.b.length)o.push(g.b.join('・')+'を崩す');if(g.c.length)o.push(g.c.join('・')+'に勝つ')}else if(z==='g'){if(g.a.length)o.push(g.a.join('・')+'を抑える');if(g.b.length)o.push(g.b.join('・')+'で強い')}return o.map(t=>`<i>${t}</i>`).join('')};
function drillCard(){const s=U.s,d=F.drill?.(s);if(!d)return '';const k=F.skill(s);return `<button class="card idea" data-act="drill"><h3>机上の戦<small>${d.ok?`次の題まで${Math.max(1,3-(s.turn-d.ok))}手`:`${d.max}手で解く`}</small></h3><p>${d.ok?`「${d.th}」を解いた。`:`題「${d.th}」。駒を${d.max}回だけ動かして、2列を取る。`}戦をしなくても、軍が強くなる${k?`（いま+${(k*100).toFixed(1).replace('.0','')}%）`:''}</p></button>`}
function drillSheet(){const s=U.s,d=F.drill(s);if(!d)return U.shut();const v=F.drillLanes(d),rows=[0,1,2].filter(r=>F.armyOpen(s,r*3+1,d.e)),th=F.drillTheme(d),i=d.ok||d.left<=0?null:dsel,z=i!=null?Z[Math.floor(i/3)]:null;
  const L=i==null?[]:s.own.filter(n=>F.GEAR[n]?.[z]&&d.g[i]!==n&&N[n].era<=d.e&&!(d.g.includes(n)&&Math.floor(d.g.indexOf(n)/3)!==Math.floor(i/3))).sort((a,b)=>d.g.includes(b)-d.g.includes(a)||N[b].era-N[a].era);
  sheet(`<h2>机上の戦「${d.th}」</h2><p class="quote">${th.d}</p><p><b>${d.ok?'解けた。':d.left?`あと${d.left}手。3列のうち2列を取る。`:'手を使い切った。はじめから考え直せる。'}</b></p>
  <div class="g3">${rows.slice().reverse().map(r=>[0,1,2].map(l=>cell(d.f.g[r*3+l],{z:Z[r],c:'fo',e:'なし'})).join('')).join('')}</div>
  <div class="lanes">${v.map((x,l)=>`<div class="${x>1?'gd2':x>.9?'bd':'bd2'}"><small>${F.LANE[l]}・${d.T[l]}</small><b>${x>1?'取った':x>.9?'あと少し':'取られた'}</b></div>`).join('')}</div>
  <div class="g3 my">${rows.map(r=>[0,1,2].map(l=>{const q=r*3+l;return cell(d.g[q],{z:Z[r],a:d.ok||!d.left?'':'dsel:'+q,c:i===q?'pick1':''})}).join('')).join('')}</div>
  ${i!=null?`<p class="sub">${F.LANE[i%3]}の${F.ROW[Math.floor(i/3)]}へ動かすものを選ぶ。</p><div class="show dl">${L.map(n=>`<button data-act="dput:${esc(n)}">${flat(tok(n))}<span class="ef"><i>${F.GEAR[n][z].k}</i>${gs(n,z)}${d.g.includes(n)?`<i>${F.LANE[d.g.indexOf(n)%3]}から</i>`:''}</span></button>`).join('')||'<p>動かせるものがない。</p>'}</div>`:d.ok||!d.left?'':'<p class="sub">自分の駒を押して、替えるか入れ替える。白兵は機動に、機動は射撃と攻城に、射撃は白兵と空に強い。攻城は装甲に、装甲は白兵と射撃に、空は装甲と攻城に強い。守りと土地も効く。</p>'}`+acts([...(!d.ok&&d.left<d.max?[['dreset','はじめから','alt']]:[]),['close',d.ok?'続ける':'あとで考える',d.ok?'':'alt']]))}
/* 1つの枠に置けるもの。置いたときの、その列の変化を先に見せる */
function cellSheet(i){const s=U.s,a=F.army(s),r=Math.floor(i/3),l=i%3,z=Z[r],k=rival(),x=V0(s),att=x?x.a===0:false,o0=k!=null?F.outlook3(s,k,att):null,now=a.g[i];
  const L=s.own.filter(n=>F.GEAR[n]?.[z]&&n!==now).map(n=>{const g=[...a.g],j=g.indexOf(n);if(j>=0)[g[i],g[j]]=[g[j],g[i]];else g[i]=n;const o=k!=null?F.outlook3(s,k,att,g):null,h=F.haul(s,g),wz=F.waza?.(g,l);return {n,j,o,h,wz:wz&&wz!==F.waza(a.g,l)?wz:null,v:o?o.p:N[n].era}}).sort((p,q)=>Math.round(q.v*8)-Math.round(p.v*8)||N[q.n].era-N[p.n].era);
  const ch=x=>!x.o?'':[0,1,2].map(q=>{const [a,ca]=word(o0.lanes[q]),[b]=word(x.o.lanes[q]);return a===b?'':`<span class="${x.o.lanes[q]>o0.lanes[q]?'plus':'minus'}">${F.LANE[q]} ${a}→${b}</span>`}).join('')||`<span>${x.o.p>o0.p+.01?'わずかに良くなる':x.o.p<o0.p-.01?'わずかに悪くなる':'ほとんど変わらない'}</span>`;
  sheet(`<h2>${F.LANE[l]}の${F.ROW[r]}</h2><p class="sub">${['武器を置く。相性がいちばん効く','守りを置く。相手の武器を抑える','支えを置く。列ではなく、軍ぜんたいを助ける'][r]}。${o0?`この列の土地は${o0.ctx.T[l]}。`:''}今は${now?`「${esc(now)}」（${F.GEAR[now][z].k}）`:'空き'}。</p>${now?acts([['info:'+now,`「${esc(now)}」を見る`,'alt'],['aput:'+i+':','外す','alt']]):''}<div class="pick gear">${L.map(x=>`<button data-act="aput:${i}:${esc(x.n)}">${flat(tok(x.n))}<span>${esc(x.n)}${x.j>=0?`　${F.LANE[x.j%3]}と入れ替え`:''}<small>${F.GEAR[x.n][z].k}・兵站${F.weigh(x.n)}</small><small class="fx gsx">${gs(x.n,z)}</small><small class="fx">${x.wz?`<span class="plus">${U.known(x.wz)?`型「${x.wz}」`:'新しい型'}</span>`:''}${ch(x)}${x.h.use>x.h.max?`<span class="minus">兵站 ${x.h.use}/${x.h.max}</span>`:''}</small></span></button>`).join('')||'<p>ここに置ける発明が、まだありません。</p>'}</div>`+acts([['close','やめる','alt']]))}

/* ---- 産業 ---- 上流から下流へ */
const FLOW=['動力','金属','工芸','船','陸路','造り'];
const gain=l=>{const s=U.s,o={};for(const x of l){const f=F.nodeFx(x.n);for(const k in f)o[k]=(o[k]||0)+f[k]*x.w*(f[k]>0?1+(F.X.mult(s,x.n)||0):x.f==='産業'?2:1.5)}return o};
const chain=(L,m=5)=>`<div class="chain">${L.slice(0,m).reverse().map(n=>`<button class="lk" data-act="info:${esc(n)}">${flat(tok(n))}</button>`).join('<i>›</i>')}</div>`;
function industry(){const s=U.s,S=F.streams(s),fl=F.flow(s,'産業'),q=s.f3.i,wm=s.turn-(s.f3.it??-9)<2,id=F.pushIdea(s);
  return `${need('産業')}<p class="lead">${s.era<4?'産業は、発明するだけで流れに加わる。古い工程も、土台として働き続ける。':''}<b>力を入れるものを2つ選べる</b>（変えて2手は力が出ない）。</p>
  ${s.era>=1&&!q.length?`<button class="card idea" data-act="pushidea"><h3>おすすめの重点<small>決める</small></h3><p>いちばんよく実っている「${id.join('」と「')}」に力を入れる</p></button>`:''}
  ${FLOW.map(l=>{const L=fl[l],on=q.includes(l),sp=F.upstream(s,l),up=F.UP[l];return `<div class="card fline ${on?'on':''} ${L.length?'':'dim'}"><h3>${l}<small>${L.length?E[N[L[0]].era].n:'まだない'}</small></h3><p class="sub">${F.LNOTE[l]}${up&&L.length?sp>0?`。<b class="plus">${up}が支えている</b>`:sp<0?`。<b class="minus">${up}が追いつかず、滞っている</b>`:`。${up}が育つと勢いづく`:''}</p>${L.length?chain(L)+`<p class="fx">${dT(gain(S.filter(x=>x.f==='産業'&&x.l===l)))}</p>`:''}${F.PERK&&s.era>=1&&L.length?`<p class="sub perk">重点のあいだ：${F.PERK[l]}</p>`:''}${s.era>=1&&L.length?`<button class="push ${on?'on':''}" data-act="push:${l}">${on?wm?'力を入れ始めた':'力を入れている':'力を入れる'}</button>`:''}</div>`}).join('')}`}

/* ---- 学術 ---- 実際に作った道筋で枝を結ぶ */
function tree(b){const s=U.s,L=F.flow(s,'学術')[b],set=new Set(L),next=F.ways(s).filter(x=>{const l=F.lineOf(x.n);return l&&l[1]===b&&l[0]==='学術'}).slice(0,3).map(x=>x.n);if(!L.length&&!next.length)return '';
  const all=[...L].reverse().concat(next),es=[...new Set(all.map(n=>N[n].era))].sort((a,b)=>a-b),pos={},row={};for(const n of all){const x=es.indexOf(N[n].era);row[x]??=0;pos[n]=[x,row[x]++]}
  const CW=82,CH=58,w=es.length*CW,h=Math.max(...Object.values(row))*CH,ed=[];
  const par=n=>{const r=(s.how?.[n]||[]).filter(p=>set.has(p));if(r.length)return r;const q=N[n].rec.find(r=>r.some(p=>set.has(p))&&r.every(p=>s.own.includes(p)));return q?q.filter(p=>set.has(p)):[]};
  for(const n of all)for(const p of new Set(par(n)))if(pos[p]&&pos[p][0]<=pos[n][0]&&p!==n){const [a,c]=pos[p],[d,e]=pos[n];ed.push(a===d?`M${a*CW+38} ${c*CH+26}L${d*CW+38} ${e*CH+26}`:`M${a*CW+70} ${c*CH+26}C${a*CW+84} ${c*CH+26} ${d*CW-6} ${e*CH+26} ${d*CW+6} ${e*CH+26}`)}
  return `<div class="tree"><div style="width:${w}px;height:${h}px"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${ed.map(d=>`<path d="${d}"/>`).join('')}</svg>${all.map(n=>{const [x,y]=pos[n],k=set.has(n);return `<button class="nd ${k?'':'nx'}" style="left:${x*CW}px;top:${y*CH}px" ${k?`data-act="info:${esc(n)}"`:`data-q="${esc(n)}"`}>${k?flat(tok(n)):'<span>？</span>'}</button>`}).join('')}</div></div>`}
function study(){const s=U.s,S=F.streams(s),fl=F.flow(s,'学術'),q=s.f3.a;
  return `${need('学術')}<p class="lead">${s.era<4?'学びは枝を伸ばし、消えることはない。':''}<b>重点研究を1つ選ぶ</b>と、合成の候補に出やすくなり、4手ごとに手がかりが届く。${s.era<4?'「？」は、今の材料で作れるもの。':''}</p>
  ${Object.keys(fl).map(b=>{const L=fl[b],on=q===b,t=tree(b);return `<div class="card fline ${on?'on':''} ${L.length?'':'dim'}"><h3>${b}<small>${L.length?`${L.length}の発明`:'まだない'}</small></h3><p class="sub">${F.LNOTE[b]}</p>${t}${L.length?`<p class="fx">${dT(gain(S.filter(x=>x.f==='学術'&&x.l===b)))}</p>`:''}${F.PERK&&s.era>=1?`<p class="sub perk">重点のあいだ：${F.PERK[b]}</p>`:''}${s.era>=1?`<button class="push ${on?'on':''}" data-act="study:${b}">${on?'重点研究':'重点にする'}</button>`:''}</div>`}).join('')}`}

/* ---- 社会 ---- */
const lawFx=x=>{const o=[];for(const k in x.stat||{})o.push([`${ST[k]}${x.stat[k]>0?'+':'−'}${Math.abs(Math.round(x.stat[k]*100))}%`,x.stat[k]>0]);for(const k in x.lvl||{})o.push([`${ST[k]}${x.lvl[k]>0?'+':'−'}${Math.abs(x.lvl[k])}`,x.lvl[k]>0]);
  if(x.army)o.push([`軍の強さ+${Math.round(x.army*100)}%`,1]);if(x.crisis)o.push([`危機の重さ−${Math.round(x.crisis*100)}%`,1]);for(const k in x.help||{})o.push([`${k}への備え+${Math.round(x.help[k]*100)}%`,1]);if(x.trust)o.push([x.trust>0?'毎手、国々の信頼が上がる':'毎手、国々の信頼が下がる',x.trust>0]);if(x.ward)o.push(['攻められにくい',1]);if(x.work)o.push([`大事業の資材−${Math.round(x.work*100)}%`,1]);if(x.hint)o.push([`ひらめきの知識−${Math.round(x.hint*100)}%`,1]);if(x.eye)o.push(['相手の軍がすべて見える',1]);return o.sort((a,b)=>b[1]-a[1]).map(([t,p])=>`<span class="${p?'plus':'minus'}">${t}</span>`).join('')};
function society(){const s=U.s,S=F.streams(s),fl=F.flow(s,'社会'),L=s.f3.law,m=F.lawSeats(s),op=F.lawOpen(s).filter(n=>!F.laws(s).includes(n)),lk=Object.keys(F.LAW).filter(n=>!s.f3.open[n]).map(n=>[n,F.LAW[n].need(s)]).sort((a,b)=>b[1][1]/b[1][2]-a[1][1]/a[1][2]),n=F.govs(s).filter(g=>g!==s.gov).length;
  return `${need('社会')}<h2 class="sec">政治のかたち</h2><button class="card" data-act="gov"><h3>${s.gov}<small>${s.turn<s.govAt?`あと${s.govAt-s.turn}手は変えられない`:n?`ほかに${n}つ選べる`:'今はこれだけ'}</small></h3><p>${F.GOV[s.gov].d}</p><div class="fx">${U.govFx(s.gov)}</div></button>
  <h2 class="sec">制度 ${L.length}/${m}</h2>${m?'':'<p class="lead">新石器時代から、制度を定められます。</p>'}${L.map(x=>`<button class="card law" data-act="law:${x.n}"><h3>${x.n}<small>${s.turn-x.t<2?'なじむまで'+(2-(s.turn-x.t))+'手':'働いている'}</small></h3><p>${F.LAW[x.n].d}</p><div class="fx">${lawFx(F.LAW[x.n])}</div></button>`).join('')}
  ${m&&op.length?`<p class="lead">${L.length<m?'<b>定められる制度があります。</b>':'入れ替えると、安定が4下がります。'}効き始めるまで2手かかります。</p><div class="pick">${op.map(n=>`<button data-act="law:${n}"><span>${n}<small>${F.LAW[n].d}</small><small class="fx">${lawFx(F.LAW[n])}</small></span></button>`).join('')}</div>`:m&&L.length<m?'<p class="lead">行いを重ねると、制度が生まれます。</p>':''}
  ${lk.length?`<details class="card"><summary><b>これから生まれる制度（${lk.length}）</b></summary>${lk.map(([n,q])=>`<div class="lk2"><b>${n}</b><small>${q[0]} ${Math.min(q[1],q[2])}/${q[2]}</small><div class="meter"><i style="width:${Math.min(100,q[1]/q[2]*100)}%"></i></div><div class="fx">${lawFx(F.LAW[n])}</div></div>`).join('')}</details>`:''}
  <h2 class="sec">暮らしに根づいたもの</h2>${Object.keys(fl).filter(l=>fl[l].length).map(l=>`<div class="card fline"><h3>${l}<small>${F.LNOTE[l]}</small></h3>${chain(fl[l],4)}<p class="fx">${dT(gain(S.filter(x=>x.f==='社会'&&x.l===l)))}</p></div>`).join('')}`}
function lawSheet(n){const s=U.s,x=F.LAW[n],on=F.laws(s).includes(n),full=F.laws(s).length>=F.lawSeats(s),used=s.f3.lawAt===s.turn;
  sheet(`<h2>${n}</h2><p>${x.d}</p><div class="fx">${lawFx(x)}</div>`+(on?acts([['lawdrop:'+n,'やめる','alt'],['close','続ける']]):used?'<p class="sub">制度を定められるのは、1手に1つです。</p>'+acts([['close','閉じる','alt']]):!full?acts([['lawset:'+n,'定める'],['close','やめる','alt']]):`<p>席は埋まっています。どれと入れ替えますか？</p><div class="pick">${F.laws(s).map(o=>`<button data-act="lawset:${n}:${o}"><span>「${o}」と入れ替える<small class="fx">${lawFx(F.LAW[o])}</small></span></button>`).join('')}</div>`+acts([['close','やめる','alt']])))}

const VIEW={軍事:army,産業:industry,学術:study,社会:society};
const did=()=>{U.snd.put();U.kataCheck();U.save();U.render()};
const A={
 drill(){dsel=null;drillSheet()},dsel(i){dsel=dsel===+i?null:+i;const b=document.querySelector('#sheet'),y=b.scrollTop;drillSheet();const e=b.querySelector('.dl');b.scrollTop=e?Math.max(y,e.offsetTop-b.clientHeight*.62):y},dreset(){F.drillReset(U.s);dsel=null;U.save();drillSheet()},
 dput(n){const r=F.drillMove(U.s,dsel,n);if(!r)return U.toast('そこへは動かせません。');dsel=null;if(r.ok){U.snd.era();U.save();U.render();drillSheet();U.toast(`解けた。知識+${r.know}${r.up?'、軍の強さ+1.5%':''}`)}else{U.snd.put();U.save();drillSheet()}},
 acell:i=>cellSheet(+i),
 aput(v){const [i,...n]=v.split(':');if(!F.move3(U.s,+i,n.join(':')||null))return U.toast('この手では、もう動かせません。');U.shut();did()},
 form(v){if(F.setForm(U.s,v,V0(U.s)?undefined:rival()??undefined))did();else U.toast('今は変えられません。')},
 staff(k){const m=F.staffMove(U.s,+k);if(!m)return U.toast('参謀「今の並びが、いちばんましです」');did();U.toast(m.j!=null?`${F.LANE[m.i%3]}と${F.LANE[m.j%3]}を入れ替えた`:`${F.LANE[m.i%3]}の${F.ROW[Math.floor(m.i/3)]}を「${m.n}」に替えた`)},
 autoarmy(){F.autoArmy(U.s);did()},
 rivals(){const s=U.s;sheet(`<h2>どの国と比べる？</h2><div class="pick">${V.alive(W()).filter(k=>W().na[k].met&&W().na[k].lord!==0).map(k=>`<button class="${k===rival()?'on':''}" data-act="rival:${k}"><span>${esc(W().na[k].n)}<small>国力 ${(V.power(s,k)/V.power(s,0)).toFixed(1)}倍</small></span></button>`).join('')}</div>`+acts([['close','やめる','alt']]))},
 rival(k){foe=+k;U.shut();U.render()},
 push(l){F.setPush(U.s,l);did()},pushidea(){for(const l of F.pushIdea(U.s))F.setPush(U.s,l);did()},
 study(b){F.setStudy(U.s,b);did()},
 law:lawSheet,lawset(v){const [n,o]=v.split(':');if(!F.setLaw(U.s,n,o))return U.toast('今は定められません。');U.shut();U.snd.era();U.save();U.render();U.toast(`「${n}」を定めた。2手でなじむ`)},
 lawdrop(n){F.dropLaw(U.s,n);U.shut();did()},
 arms(k){if(k!==''&&k!=null&&!isNaN(k))foe=+k;U.shut();U.field('軍事')}};
return {tabs,view:f=>VIEW[f](),A,duel,lanes,pct,todo};
};
