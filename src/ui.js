(()=>{
const F=globalThis.FS,{N,E}=F,AI=globalThis.FSAI,$=q=>document.querySelector(q);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS='fromstone.v1',CN={自:'自然',技:'技術',生:'生業',社:'社会',文:'文化'};
const ST={food:'食料',mat:'資材',know:'知識',stab:'安定',env:'環境'};
const TN={食:'食',水:'水',火:'火',工:'工',商:'商',学:'学',信:'信',兵:'兵',医:'医',動:'動力'};
/* meta は周回をまたぐ記録、s は今の周回 */
let meta={ai:[],air:{},seen:{},runs:0,wins:0,best:0,sound:true,auto:false,endings:[],ach:[],tips:[],daily:{},paths:{}},s=null,slots=[null,null,null],cur=0,tab='craft',sub='内政',sel=[],msg='',msgBtns=[],filter='',word='',fresh=new Set(),moving=null,placing=null,busy=false;

/* 保存 */
function pack(){slots[cur]=s;return {v:1,at:Date.now(),meta,s,cur,slots:slots.map((x,i)=>i===cur?null:x)}}
let pushT;
function save(){if(s&&!s.over&&typeof ach==='function')ach();const d=pack();try{localStorage.setItem(LS,JSON.stringify(d))}catch{}clearTimeout(pushT);pushT=setTimeout(()=>AI.push(pack()),2500) /* 送る瞬間の内容を書く */}
function unpack(d){
  if(!d||d.v!==1)return false;meta={...meta,...d.meta};
  for(const x of meta.ai||[])F.addAI(x);for(const k in meta.air||{}){const [a,b]=k.split('+');if(meta.air[k])F.addAIRecipe(a,b,meta.air[k])}
  cur=d.cur||0;slots=(d.slots||[null,null,null]).slice(0,3);s=d.s;slots[cur]=s;
  return fix()}
/* 読み込んだ周回を、今の版に合わせる */
function fix(){if(s){const o3=!s.f3;s.seed0??=1;s.own=s.own.filter(n=>N[n]);s.board=s.board.map(c=>c&&N[c.n]?c:null);F.X.migrate(s);s.aim=null;if(o3&&s.f3?.moved&&!s.over)setTimeout(()=>show(moved),400)}return !!s;
}
/* 盤面が1つだった版からの続き */
function moved(){sheet(`<h2>文明が、5つの分野に分かれた</h2><p>盤面にあった発明は、それぞれの分野へ移りました。<b>失われた発明はありません。</b></p><p>産業・学術・社会は、発明するだけで育ち、古いものも働き続けます。手で並べるのは、内政の盤面と軍だけです。</p><p class="sub">空いた枠は、手持ちの発明で埋めておきました。いつでも置き直せます。</p>`+acts([['close','続ける']]));delete s.f3.moved;save()}
/* 音 */
let ac;function tone(fr,d=.16,t=0,type='triangle',v=.12){if(!meta.sound)return;try{ac??=new (globalThis.AudioContext||globalThis.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.value=fr;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}catch{}}
const snd={tap:()=>tone(240,.07),miss:()=>tone(130,.14,0,'sine'),found:()=>[392,523,659].forEach((f,i)=>tone(f,.3,i*.09)),put:()=>{tone(170,.12);tone(95,.16,.02,'sine',.2)},era:()=>[262,330,392,523,659].forEach((f,i)=>tone(f,.55,i*.13)),bad:()=>[196,165].forEach((f,i)=>tone(f,.35,i*.17,'sawtooth',.05))};

/* 表示の部品 */
const num=v=>{v=Math.round(v);return v>=1e8?(v/1e8).toFixed(v>=1e9?0:1)+'億':v>=1e4?(v/1e4).toFixed(v>=1e5?0:1)+'万':v.toLocaleString()};
const sg=v=>(v>=0?'+':'−')+Math.abs(Math.round(v));
const yr=y=>y<0?`紀元前${Math.abs(Math.round(y))}年`:`西暦${Math.max(1,Math.round(y))}年`;
const art=n=>{const u=globalThis.FS_ART?.tokens?.[n];return u?`<img src="${esc(u)}" alt="" draggable="false" loading="lazy" decoding="async">`:`<span class="k ${N[n].ai?'seal':''}">${esc(N[n].k)}</span>`};
const pic=(k,n,c)=>{const p=globalThis.FS_ART?.[k]?.[n];return p?`<img class="${c}" src="${esc(p)}" alt="">`:`<img class="${c}" data-pic="${k}:${esc(n)}" alt="" hidden>`};
/* 後から届いた画像を、開いている札にも入れる */
/* 画像のUI：FS_ART.ui[名前] を CSS の変数 --ui-名前 で渡す。届いたら html に .ui が付き、style.css の「.ui …」が効く */
const uiSet={};
function uiArt(){const U=globalThis.FS_ART?.ui,r=document.documentElement;if(!U)return;for(const n in U)if(uiSet[n]!==U[n]){uiSet[n]=U[n];r.style.setProperty('--ui-'+n,`url("${new URL(U[n],document.baseURI).href}")`)}r.classList.toggle('ui',Object.keys(U).length>0)}
/* 部品のアイコン。画像が無いあいだは何も出さない */
const uic=n=>globalThis.FS_ART?.ui?.[n]?`<i class="uic" style="background-image:var(--ui-${n})"></i>`:'';
const KI={軍事:'kd-war',内政:'kd-home',産業:'kd-make',学術:'kd-study',社会:'kd-folk'},ZI={w:'eq-weapon',g:'eq-guard',s:'eq-support'};
function fill(){uiArt();document.querySelectorAll('img[data-pic]').forEach(i=>{const [k,n]=i.dataset.pic.split(':'),p=globalThis.FS_ART?.[k]?.[n];if(p){i.src=p;i.hidden=false;i.removeAttribute('data-pic')}});document.querySelectorAll('#sheet .tok>.k,#sheet .row>.k').forEach(e=>{const n=e.parentNode.dataset.n||e.parentNode.dataset.put,p=globalThis.FS_ART?.tokens?.[n];if(p){const i=new Image();i.src=p;i.alt='';e.replaceWith(i)}})}
/* 印。受け継いだ印は＋、重なって濃くなった印は◎ */
const tags=n=>{const b=N[n].tags,m=s?F.marks(s,n):[],l=[...b,...m];return [...new Set(l)].map(t=>(l.filter(x=>x===t).length>1?'◎':b.includes(t)?'':'＋')+TN[t]).join('・')};
/* 毎手の増減を短い言葉にする */
const dT=d=>Object.keys(ST).filter(k=>Math.abs(d[k]||0)>=.5).map(k=>`<span class="${d[k]<0?'minus':'plus'}">${ST[k]}${sg(d[k])}</span>`).join('')||'<span>変わらない</span>';
const tok=(n,o={})=>`<button class="tok ${o.c||''}" data-n="${esc(n)}" ${o.a||''} style="--c:var(--c${N[n].cat})">${art(n)}<span class="m ${n.length>6?'s':''}">${esc(n)}</span>${o.t?`<span class="t">${tags(n)}</span>`:''}${s?.early?.[n]&&N[n].era>s.era?'<span class="ah">先</span>':''}${o.l!=null?`<span class="ld ${F.fits(s,n,o.l)?'fit':''}">${F.land(s,o.l)}</span>`:''}</button>`;
const fxs=(n,m=1)=>{const f=F.nodeFx(n,m);return Object.keys(f).map(k=>`<span class="${f[k]<0?'minus':'plus'}">${ST[k]} ${sg(f[k])}</span>`).join('')};
let tt;function toast(t){const o=$('#toast');(dlg.open?dlg:document.body).append(o);o.textContent=t;$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),2300)}
const dlg=$('#dlg')
let queue=[],onClose=null;
function sheet(h,close){$('#sheet').innerHTML=h;$('#sheet').scrollTop=0;onClose=close||null;if(!dlg.open)dlg.showModal()}
function shut(){if(dlg.open)dlg.close()}
dlg.addEventListener('close',()=>{if(dlg.open)return; /* 閉じた直後に次の札が開いたときの、遅れた合図は無視する */
  document.body.append($('#toast'));const f=onClose;onClose=null;if(f)f();else if(queue.length)queue.shift()()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!s?.over)shut()});
const show=f=>{dlg.open?queue.push(f):f()};
const acts=a=>`<div class="act">${a.map(([k,t,c='',d])=>`<button data-act="${k}"${k==='snd'?` aria-pressed="${!!meta.sound}"`:''} class="${c}" ${d?'disabled':''}>${t}</button>`).join('')}</div>`;
const big=(n,sub)=>`<div class="big">${tok(n,{c:'pop'})}<div><h2>${esc(n)}</h2><p class="sub">${sub}</p></div></div>`;

/* 描画 */
let sceneKey='';
function render(){uiArt();
  const e=E[s.era],q=F.rates(s),g=F.gate(s);
  document.body.dataset.tab=tab;document.body.dataset.sub=s.f3?sub:'内政';document.body.style.setProperty('--g',e.g);document.body.style.setProperty('--g2',e.g2);
  $('#era').textContent=e.n;$('#year').textContent=`${yr(s.year)}　${s.turn}手目　${s.world}`;
  const view={era:Math.min(FSScene.max||9,s.era),people:F.people(s.pop),env:s.env,stab:s.stab,placed:s.board.filter(Boolean).map(c=>c.n),crisis:s.crisis?.n||null,works:s.works||[],path:F.path(s),seed:s.seed0||1},vk=JSON.stringify({...view,people:Math.round(Math.log10(view.people+1)*12),env:Math.round(view.env/3),stab:Math.round(view.stab/5)})+!!globalThis.FS_ART?.eras?.[view.era];
  if(vk!==sceneKey){sceneKey=vk;FSScene.draw($('#scene'),view)}
  const net=q.food-q.eat,S=[['人口',num(F.people(s.pop)),net>0?'増加中':s.food+net<=0?'減少へ':'横ばい',s.food+net<=0],['食料',num(s.food),sg(net),s.food+net<=0||s.food<-net*2],['資材',num(s.mat),sg(q.mat)],['知識',num(s.know),sg(q.know)],['安定',Math.round(s.stab),'→'+Math.round(q.stabT),s.stab<35||q.stabT<35],['環境',Math.round(s.env),'→'+Math.round(q.envT),s.env<40||q.envT<35]];
  $('#stats').innerHTML=S.map(([a,b,c,l])=>`<div class="${l?'low':''}"><span>${a}</span><b>${b}</b><i>${c}</i></div>`).join('');
  goal(q,g);board(q,g);craft();world(q);book();tip();
  const t=$('#turn');const up=g.ok&&!(s.era===9&&s.won)&&!s.won2;t.className=up?'adv':'';t.textContent=up?(s.era===10?'新しい大地に降り立つ':s.era===9?'星の船を打ち上げる':`${E[s.era+1].n}へ進む`):`時を進める（残り行動 ${s.ap}）`;
  $('#stay').hidden=!up;$('#stay').textContent='もう1手';
  document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('on',b.dataset.tab===tab)});
  const nn=fresh.size;const rd=F.ready(s).length;$('nav [data-tab=book]').innerHTML='図鑑'+(rd?`<span class="n">${rd}</span>`:'');$('nav [data-tab=world]').innerHTML='世界'+(s.w2?.req?'<span class="n">!</span>':'');document.body.classList.toggle('w2',!!s.w2);const td=s.f3&&F.KINDS.some(f=>FU.todo(s,f));$('nav [data-tab=board]').innerHTML='盤面'+(td?'<span class="n">!</span>':nn?`<span class="n">${nn}</span>`:'');
}
function tip(){document.querySelectorAll('.tip').forEach(x=>x.remove());const t=F.tip(s,s.f3&&tab==='board'&&sub!=='内政'?sub:tab,meta.tips),v=$('#v-'+tab);if(!t)return;const d=document.createElement('div');d.className='tip';d.innerHTML=`<p>${t[3]}</p><button data-act="tip:${t[0]}">わかった</button>`;v.prepend(d)}
let goalAct=null;
const home=()=>{sub='内政';go('board')};
function goal(q,g){
  let t,a='',w=false;goalAct=null;const placed=s.board.filter(Boolean).length,net=q.food-q.eat;
  if(s.event!=null){t=`出来事「${F.EV[s.event][0]}」`;a='決める';w=true;goalAct=()=>eventSheet()}
  else if(s.w2?.req){const q=F.reqInfo(s);t=q.t;a='聞く';w=true;goalAct=()=>WU.req()}
  else if(F.pathDue(s)!=null){t='分かれ道に来た。どの道を行くかを決めよう';a='選ぶ';w=true;goalAct=()=>pathSheet()}
  else if(s.crisis){const d=F.defence(s,s.crisis.n,q),c=F.CR[s.crisis.n];w=d.r>.02;t=`${s.crisis.n}まであと${s.crisis.in}手。備え ${Math.min(100,Math.round(d.p/d.need*100))}%`;a='対策';goalAct=()=>crisisSheet()}
  else if(s.own.length<8&&s.turn<3){t='駒をひとつ選んで、合わせる相手を探そう';a='合成へ';goalAct=()=>go('craft')}
  else if(!placed){t='発明を盤面に置くと、暮らしが動き出す';a='盤面へ';goalAct=home}
  else if(s.food+net*2<=0){t='食料が足りない。〈食〉の印を持つ発明を増やそう';a='盤面へ';w=true;goalAct=home}
  else if(q.stabT<35){t='人々の不満が高まっている。安定を上げる発明が必要だ';w=true;a='盤面へ';goalAct=home}
  else if(q.envT<35){t='自然が荒れている。環境を回復させる発明が必要だ';w=true;a='盤面へ';goalAct=home}
  else if(F.stale(s)>0&&!g.ok&&!g.L[0].ok){t='土地がやせ始めた。次の時代の鍵を急いで探そう';w=true;a='ひらめき';goalAct=()=>hintSheet()}
  else if(s.turn>3&&q.mat<F.cost(s,E[s.era].keys[0])*.8&&s.mat<F.cost(s,E[s.era].keys[0])*2){t='資材の収入が少ない。資材を生む発明を置こう';a='盤面へ';goalAct=home}
  else{const l=g.L.find(x=>!x.ok);
    if(s.won&&s.era===9){t='星の船は旅立った。続きの「星間時代」へ進める';a='進む';goalAct=()=>beyondSheet()}
    else if(s.won2||s.won&&!g.L.some(x=>!x.ok)){const k=Object.values(N).filter(x=>!x.ai&&!x.path&&!x.dip&&!F.isFar(s,x.n)&&(x.era<10||s.era===10)).length-s.own.filter(n=>!N[n].ai&&!N[n].path&&!N[n].dip).length;t=k?`文明は続く。まだ見ぬ発明があと${k}`:'すべての発明を見つけた';a='ひらめき';goalAct=()=>hintSheet()}
    else if(!l){t='新しい時代の条件がそろった';a='条件';goalAct=()=>reqSheet()}
    else if(l.keys){t=`次の時代の鍵を探そう（${l.v}）`;a='ひらめき';goalAct=()=>hintSheet()}
    else if(l.fields){const f=l.fields.filter(x=>x.v<1&&(x.f!=='軍事'||s.era>0)).sort((a,b)=>b.v-a.v)[0];t=`${f.f}が、時代の目安まであと少し（${Math.round(f.v*100)}%）`;a='見る';goalAct=()=>{sub=f.f;go('board')}}
    else{t=`次の時代へ：${l.t}があと少し（${l.v}）`;a='条件';goalAct=()=>reqSheet()}}
  $('#goal').className=w?'warn':'';$('#goal').innerHTML=`<span>${esc(t)}</span><em>${a}</em>`;
}
function reqList(g){return `<ul>${g.L.map(l=>`<li class="${l.ok?'ok':''}"><span>${l.t}${l.keys&&s.era<9?`<br>${l.keys.map(k=>k.own?`◎${k.n}`:'？'+'？'.repeat(k.n.length-1)).join('　')}`:''}${l.fields?`<br>${l.fields.filter(x=>x.f!=='軍事'||s.era>0).map(x=>`${x.v>=1?'◎':''}${x.f} ${x.v>=1?'':Math.round(x.v*100)+'%'}`).join('　')}`:''}</span><b>${l.v}</b></li>`).join('')}</ul>`}
function board(q,g){
  const KC=new Set((F.katas?.(s)||[]).flatMap(q=>q.cells)),sc=$('#v-board').scrollTop,idea=s.ap>0?F.swapIdea(s):null;
  if(s.f3&&sub!=='内政'){$('#v-board').innerHTML=FU.tabs(sub)+FU.view(sub);$('#v-board').scrollTop=sc;document.querySelectorAll('#v-board .chain,#v-board .tree').forEach(e=>e.scrollLeft=9999);return}
  $('#v-board').innerHTML=(s.f3&&moving==null&&!placing&&!(s.era===0&&s.turn<3)?FU.tabs(sub):'')+(moving!=null?`<p class="lead"><b>移す先を選んでください。</b></p>`:placing?`<p class="lead"><b>「${esc(placing)}」を置く場所を選んでください。</b></p>`:s.era>3?'':`<p class="lead">ここに置けるのは、内政と施設。施設は、その分野ぜんたいを助ける。同じ印の隣どうしは結ばれて効果が増し、左上の土地に合えば2割増し。</p>`)
   +(placed()&&moving==null&&!placing?hueLine():'')
   +`<div id="cells"><svg aria-hidden="true"></svg><div class="grid">${s.board.map((c,i)=>c?tok(c.n,{l:i,c:'cell '+(c.l?'up'+c.l+' ':'')+(KC.has(i)?'kt ':'')+(moving===i?'sel':placing&&idea&&idea.i===i?'over':''),a:`data-i="${i}"`,t:1}):`<button class="cell empty" data-i="${i}">${placing&&F.fits(s,placing,i)?'◎ 合う土地':'置く'}<small>${F.LAND[F.land(s,i)].n}</small></button>`).join('')}</div></div>`
   +(idea&&!placing&&moving==null?`<button class="card idea" data-act="idea"><h3>${idea.out?'入れ替えの提案':'置く場所の提案'}<small>資材${F.cost(s,idea.n)}</small></h3><p>${idea.out?`「${esc(idea.out)}」を外して`:F.LAND[F.land(s,idea.i)].n+'に'}「${esc(idea.n)}」を置く</p></button>`:'')
   +(F.canRelief(s)&&!placing&&moving==null?`<button class="card idea" data-act="relief"><h3>暮らしを立て直す<small>この時代に1回</small></h3><p>足踏みが続き、土地がやせている。知識の半分を使って畑と祭りに戻り、安定と食料を取り戻す</p></button>`:'')+kataCard()+pairCard()+raiseCard()+(s.tl>0&&placed()&&s.turn-s.eraTurn>=1&&!placing&&moving==null?`<button class="card idea" data-act="tailors"><h3>仕立て<small>あと${s.tl}回</small></h3><p>発明を別の作り方で作り直し、印を足すか替える。行動は使わない</p></button>`:'')
   +(s.ap<3&&(s.think||0)<3&&s.know>=F.thinkCost(s)?`<button class="card idea" data-act="think"><h3>知恵を絞る<small>知識${num(F.thinkCost(s))}</small></h3><p>この手の行動を1つ増やす</p></button>`:'')
   +`<div class="req"><h3>${s.era<9?E[s.era+1].n+'への条件':s.era===10?'新しい星に降り立つ条件':'星へ旅立つ条件'}</h3>${reqList(g)}</div>`;
  $('#v-board').scrollTop=sc;requestAnimationFrame(lines);
}
const placed=()=>s.board.some(Boolean);
/* 文明の色：盤面に多い印を上から3つ */
function hueLine(){const l=F.hues(s).slice(0,3);return l.length?`<p class="hue"><span>文明の色</span>${l.map(([t,v],i)=>`<b class="${i?'':'top'}">${TN[t]} ${Math.round(v*100)}%</b>`).join('')}</p>`:''}
/* 型：そろった組み合わせと、あと1つでそろうもの */
const kfx=x=>Object.entries(x).map(([k,v])=>`<span class="plus">${ST[k]?`${ST[k]}+${Math.round(k==='stab'||k==='env'?v:v*F.SC[s.era])}`:k==='疫病'?`疫病への備え+${v}%`:`${k}+${v}%`}</span>`).join('');
function kataCard(){if(!F.katas||moving!=null||placing)return '';const L=F.katas(s),n=F.kataNear(s).slice(0,2),a=Object.keys(F.KATA).length;if(!L.length&&!n.length&&s.era<1)return '';
  return `<div class="card kata"><h3>型<small>働いている型 ${L.length}</small></h3>${L.map(q=>{const K=F.KATA[q.n];return `<div class="kt"><b>${q.n}</b><small>${q.cells.map(i=>esc(s.board[i].n)).join('・')}</small><div class="fx">${kfx(K.fx)}</div></div>`}).join('')}${n.map(q=>`<p class="note2"><b>あと1つ</b>「${esc(q.n)}」を${q.out?`「${esc(q.out)}」の所`:F.LAND[F.land(s,q.i)].n+'の空き'}に置くと、${s.f3.kt?.[q.k]||meta.kata?.[q.k]?`「${q.k}」`:'新しい型'}になる</p>`).join('')}<button class="push" data-act="katas">型の一覧（見つけた数 ${Object.keys(meta.kata||{}).length}/${a+Object.keys(F.WAZA).length}）</button></div>`}
function katasSheet(){const K=meta.kata||{},row=(n,q,b)=>K[n]?`<li class="ok"><b>${n}</b><span>${q.d}</span><span>${b}</span></li>`:`<li><b>？？？</b><span>${q.d}</span></li>`;
  sheet(`<h2>型の一覧</h2><p class="sub">決まった組み合わせがそろうと、名前がついて力が出ます。ひとことが、手がかりです。</p><h3>内政の型</h3><p class="sub">盤面で、隣どうしにつなげて並べる。</p><ul class="achs">${Object.entries(F.KATA).map(([n,q])=>row(n,q,`${q.k}つ：${q.l.join('・')}`)).join('')}</ul><h3>軍の型</h3><p class="sub">同じ列の、前・中・後でそろえる。その列が大きく強くなる。</p><ul class="achs">${Object.entries(F.WAZA).map(([n,q])=>row(n,q,[['前列',q.w],['中列',q.g],['後列',q.s]].filter(x=>x[1]).map(x=>`${x[0]}：${x[1].join('・')}`).join('　'))).join('')}</ul>`+acts([['close','閉じる','alt']]))}
/* 増築 */
function raiseCard(){const r=moving==null&&!placing&&F.raiseIdea?.(s);if(!r)return '';const c=s.board[r.i];return `<button class="card idea" data-act="raise:${r.i}"><h3>増築<small>資材${num(r.c)}</small></h3><p>「${esc(c.n)}」を${(c.l||0)+2}段目に大きくする。行動は使わない（1手に1つ）</p></button>`}
/* 組：隣り合う2つから生まれる発明の力 */
function pairCard(){const P=F.pairs(s);if(!P.length||moving!=null||placing)return '';return `<div class="card pairs"><h3>働いている組<small>${P.length}</small></h3>${P.map(p=>`<p><b>${esc(s.board[p.i].n)}×${esc(s.board[p.j].n)}</b><br>「${esc(p.n)}」の力　${dT(F.pairFx(p.n))}</p>`).join('')}</div>`}
/* 仕立て：盤面の駒から、効き目の大きい順に勧める */
function tailorsSheet(){const l=F.tailorIdeas(s,6);
  sheet(`<h2>仕立て</h2><p class="sub">あと${s.tl}回。別の作り方で作り直すと、材料の印が移ります。印は2つまでで、3つ目からは古いほうと入れ替わります。残した回数は${4}回までためられます。</p>${l.length?`<div class="pick">${l.map(tailorBtn).join('')}</div>`:'<p>今の盤面では、仕立て直しても大きくは変わりません。取っておきましょう。</p>'}<p class="sub">ほかの発明は、盤面の駒を押すと仕立てられます。</p>`+acts([['close','やめる','alt']]))}
const tailorBtn=x=>`<button data-act="tailor:${esc(x.n)}:${x.t}"><span>${esc(x.n)}　${tags(x.n)||'印なし'}<small>${esc(x.r.join('＋'))} で作る → <b>${after2(x.n,x.to)}</b></small><small class="dl">${dT(x.d)}</small></span></button>`;
function after2(n,to){const l=[...N[n].tags,...to];return [...new Set(l)].map(t=>(l.filter(x=>x===t).length>1?'◎':'')+TN[t]).join('・')}
function tailorSheet(n){const base=F.net(s),l=F.routes(s,n).map(x=>({n,...x,d:F.diff(s,s=>{s.mk[n]=x.to},base)}));
  sheet(`<h2>「${esc(n)}」を仕立てる</h2><p class="sub">あと${s.tl}回。今の印は ${tags(n)||'なし'}。◎は同じ印が重なったしるしで、その印の結びつきが1.6倍になります。</p>${l.length?`<div class="pick">${l.map(tailorBtn).join('')}</div>`:'<p>今の手持ちには、印の変わる作り方がありません。</p>'}`+acts([['close','やめる','alt']]))}
function lines(){
  const sv=$('#cells svg');if(!sv||!sv.parentNode.offsetWidth)return;const c=[...document.querySelectorAll('#cells .cell')],o=x=>[x.offsetLeft+x.offsetWidth/2,x.offsetTop+x.offsetHeight/2];
  sv.innerHTML=F.links(s).map(([a,b])=>{const p=o(c[a]),r=o(c[b]);return `<line x1="${p[0]}" y1="${p[1]}" x2="${r[0]}" y2="${r[1]}"/>`}).join('')
   +F.pairs(s).map(q=>{const p=o(c[q.i]),r=o(c[q.j]);return `<line class="pr" x1="${p[0]}" y1="${p[1]}" x2="${r[0]}" y2="${r[1]}"/><line class="pr in" x1="${p[0]}" y1="${p[1]}" x2="${r[0]}" y2="${r[1]}"/>`}).join('');
}
new ResizeObserver(()=>lines()).observe($('main'));
/* 手作りの合成がまだ残っているか */
function openSet(){const own=new Set(s.own),o=new Map(),add=x=>o.set(x,(o.get(x)||0)+1);for(const n in N)if(!own.has(n)&&N[n].era<=s.era&&!F.X.locked(s,n))for(const [a,b] of N[n].rec)if(own.has(a)&&own.has(b)){add(a);if(b!==a)add(b);}return o}
/* 選んだ駒から、2時代先までの新しい発明が見えるか */
function omen(a){const own=new Set(s.own);for(const n in N)if(N[n].era>s.era&&N[n].era<=s.era+2&&!own.has(n)&&!s.sealed[n]&&!F.X.locked(s,n))for(const r of N[n].rec)if(r.includes(a)&&own.has(r[0])&&own.has(r[1]))return true;return false}
function listed(){let l=[...s.own];if(F.limited(s)&&!mix&&!word){const o=F.open(s);if(filter==='')return F.focus(s,o);if(filter==='新')return l.filter(n=>fresh.has(n)).reverse();return l.filter(n=>{const x=o.get(n);return filter==='先'?x?.p.length:x?.h.length&&(filter==='残'||(filter[0]==='@'?x.h.some(h=>F.fitsAim(h[1],filter.slice(1))):N[n].cat===filter))}).reverse()}
  if(mix){if(word)l=l.filter(n=>n.includes(word)||N[n].k===word||N[n].tags.includes(word));return l.reverse()}if(filter==='新')l=l.filter(n=>fresh.has(n));else if(filter==='残'){const o=openSet();l=l.filter(n=>o.has(n))}else if(filter)l=l.filter(n=>filter[0]==='@'?F.fitsAim(n,filter.slice(1)):N[n].cat===filter);if(word)l=l.filter(n=>n.includes(word)||N[n].k===word||N[n].tags.includes(word));return l.reverse()}
/* 駒の一覧。駒の部品は使い回し、変わった所だけを直す（絵の読み直しで重くなるのを防ぐ） */
const invEl=new Map();
function drawInv(){
  const box=$('#inv'),lim=F.limited(s),a=sel.length===1?sel[0]:null,pt=lim&&a&&!mix?F.partners(s,a):null,op=lim?F.open(s):openSet(),L=(pt?pt.l:listed()).map(n=>{
    const pic=!!globalThis.FS_ART?.tokens?.[n]+(s.early?.[n]&&N[n].era>s.era?'先':'');let e=invEl.get(n);
    if(!e||e.pic!==pic){const d=document.createElement('div');d.innerHTML=tok(n);e=d.firstChild;e.pic=pic;invEl.set(n,e)}
    const c='tok '+(!pt&&sel.includes(n)?'sel ':'')+(fresh.has(n)?'new ':'')+(pt?(pt.x.includes(n)?'tried':''):a&&s.tried[F.key(a,n)]?'tried':op.has(n)||N[n].ai?'':'done');if(e.className!==c)e.className=c;const pm=pt?F.passes(s,a,n):null;let q=e.querySelector('.pm');if(pm){if(!q){q=document.createElement('span');q.className='pm';e.append(q)}if(q.textContent!==TN[pm])q.textContent=TN[pm]}else q?.remove();return e});
  box.classList.toggle('six',!!pt);if(!L.length){box.innerHTML=`<p style="grid-column:1/-1">${lim&&!word&&!filter?'今の手持ちから生まれる新しい発明は、すべて見つけました。分野を整えて、次の時代へ進みましょう。':'見つかりません。'}</p>`;return}
  if(box.children.length!==L.length||L.some((e,i)=>box.children[i]!==e))box.replaceChildren(...L);
}
function craft(){
  if(!$('#bench')){
    $('#v-craft').innerHTML=`<div id="bench"><div class="slots" id="slots"></div><p id="tri" hidden></p><div id="msg"></div></div><input id="find" type="search" placeholder="名前や印でさがす" aria-label="名前や印でさがす" autocomplete="off"><div class="bar scroll" id="filt"></div><div class="grid" id="inv"></div>`;
    $('#find').addEventListener('input',e=>{word=e.target.value.trim();drawInv()});
  }
  const lim=F.limited(s),op=lim?F.open(s):null,left=lim?F.trials(s):0,one=lim&&sel.length===1&&!mix;if(!lim)mix=false;if(!lim&&filter==='先')filter='';
  $('#v-craft').classList.toggle('few',one||!lim&&s.own.length<13&&!word&&!filter);$('#tri').hidden=!lim;
  $('#tri').innerHTML=lim?`<span>試作</span>${[0,1,2].map(i=>`<i class="${i<left?'on':''}"></i>`).join('')}${lim&&sel.length===1?`<span class="r">${AI.has()&&left&&!mix?'<button data-act="mix">AIと混ぜる</button>':''}<button data-act="clr">選び直す</button></span>`:`<span>${left?`あと${left}回まで外せる`:'使い切った。時を進めると戻る'}</span>${!left&&F.canRetry?.(s)?`<span class="r"><button data-act="retry" ${s.know<F.retryCost(s)?'disabled':''}>知識${num(F.retryCost(s))}でもう1回</button></span>`:''}`}`:'';
  document.body.classList.toggle('lim',lim);
  const sl=(n,i)=>n?tok(n,{a:`data-s="${i}"`}):`<button class="empty" data-s="${i}">${i===2?'？':'選ぶ'}</button>`;
  const sh=shown||sel;
  $('#slots').innerHTML=sl(sh[0],0)+'<span>＋</span>'+sl(sh[1],1)+'<span>＝</span>'+(res?tok(res,{c:'pop',a:'data-s="2"'}):sl(null,2));
  $('#msg').innerHTML=`<p>${esc(msg||'駒をひとつ選ぶと、合わせる相手の候補が出ます。')}</p>${msgBtns.map(([k,t])=>`<button data-act="${k}">${t}</button>`).join('')}`;
  $('#filt').innerHTML=[...(lim?[['','注目'],['残','可能性あり '+[...op.values()].filter(x=>x.h.length).length],['先','先の気配'],['新','新着']]:[['','すべて'],['残','可能性あり'],['新','新着']]),...F.KINDS.map(k=>['@'+k,k]),...(s.era?Object.entries(F.SLOT).map(([z,t])=>['@'+z,t+'に使える']):[])].map(([k,t])=>`<button class="chip ${filter===k?'on':''} ${k[0]==='@'?'kd':''}" data-f="${k}">${k[0]==='@'?uic(KI[k.slice(1)]||ZI[k.slice(1)]):''}${t}</button>`).join('');
  drawInv();
}
let res=null;
function book(){
  if(tab!=='book')return;const own=new Set(s.own),tot=Object.values(N).filter(x=>!x.ai&&!x.path&&!x.dip&&(x.era<10||s.era===10)).length,got=s.own.filter(n=>!N[n].ai&&!N[n].path&&!N[n].dip).length,ai=s.own.filter(n=>N[n].ai).length;
  $('#v-book').innerHTML=`<p class="lead">歴史の発明 ${got}/${tot}${ai?`　AIが生んだ発明 ${ai}`:''}${Object.keys(s.sealed).length?`　封じられた予言 ${Object.keys(s.sealed).length}`:''}</p>`
   +E.map((e,i)=>{const all=Object.values(N).filter(x=>x.era===i&&!x.path&&!x.dip);if(i===10&&s.era<10&&!all.some(x=>meta.seen[x.n]))return '';if(i>s.era&&!all.some(x=>own.has(x.n)||s.sealed[x.n]||meta.seen[x.n]))return '';
     return `<h2>${e.n}<small>${all.filter(x=>own.has(x.n)).length}/${all.length}</small></h2><div class="grid">${all.map(x=>own.has(x.n)?tok(x.n):s.sealed[x.n]?`<button class="unk pro ${F.earlyCheck(s,x.n).ok?'rdy':''}" data-p="${esc(x.n)}">予言${F.earlyCheck(s,x.n).ok?'<small>実現できる</small>':''}</button>`:meta.seen[x.n]?tok(x.n,{c:'tried'}):F.isFar(s,x.n)?`<button class="unk far" data-q="${esc(x.n)}">縁遠い</button>`:i<=s.era?`<button class="unk" data-q="${esc(x.n)}" aria-label="未発見の発明の謎かけ">？</button>`:`<div class="unk">？</div>`).join('')}</div>`}).join('')
   +`<h2>道の発明<small>${Object.values(N).filter(x=>x.path&&meta.seen[x.n]).length}/15</small></h2><p class="lead">選んだ道でだけ生まれる発明です。1周で見つかるのは3つまで。</p>`+Object.keys(F.PATH).map(p=>`<h3 class="ph">${pic('paths',p,'fl')}${p}<small>選んだ回数 ${meta.paths[p]||0}</small></h3><div class="grid">${F.PATH[p].inv.map(n=>own.has(n)?tok(n):meta.seen[n]?tok(n,{c:'tried'}):`<div class="unk">？<small>${E[N[n].era].n}</small></div>`).join('')}</div>`).join('')
   +`<h2>国々の秘伝と合作<small>${Object.values(N).filter(x=>x.dip&&meta.seen[x.n]).length}/12</small></h2><p class="lead">秘伝は、盟友や従えた国から伝わります。合作は、産業革命から盟友と取り組めます。</p><div class="grid">${Object.values(N).filter(x=>x.dip).map(x=>own.has(x.n)?tok(x.n):meta.seen[x.n]?tok(x.n,{c:'tried'}):`<div class="unk">？<small>${x.dip.ty}<br>${x.dip.k}</small></div>`).join('')}</div>`;
}
/* 世界：政治体制と他文明 */
const fxTxt=g=>{const x=F.GOV[g],o=[];for(const t in x.tag)o.push([`〈${TN[t]}〉+${Math.round(x.tag[t]*100)}%`,1]);for(const k in x.stat)o.push([`${ST[k]}${x.stat[k]>0?'+':'−'}${Math.abs(Math.round(x.stat[k]*100))}%`,x.stat[k]>0]);for(const k in x.lvl)o.push([`${ST[k]} ${sg(x.lvl[k])}`,x.lvl[k]>0]);return o.map(([t,p])=>`<span class="${p?'plus':'minus'}">${t}</span>`).join('')};
function world(q){
  if(tab!=='world')return;const m=F.met(s),n=F.govs(s).filter(g=>g!==s.gov).length;
  $('#v-world').innerHTML=`${s.w2?WU.view():mapCard()}${pathCard()}${s.f3?'':`<h2 class="sec">政治のかたち</h2><button class="card" data-act="gov"><h3>${s.gov}<small>${s.turn<s.govAt?`あと${s.govAt-s.turn}手は変えられない`:n?`ほかに${n}つ選べる`:'今はこれだけ'}</small></h3><p>${F.GOV[s.gov].d}</p><div class="fx">${fxTxt(s.gov)}</div></button>`}
  ${works()}${endCard()}${s.w2?'':'<h2 class="sec">ほかの文明</h2>'+(m.map(c=>{const i=s.civs.indexOf(c),d=c.era-s.era;return `<button class="card" data-act="civ:${i}"><h3><span class="nm">${pic('civs',c.n,'fl')}${c.n}</span><small>${F.relT(c.rel)} ${Math.round(c.rel)}</small></h3><div class="meter ${c.rel<0?'neg':''}"><i style="width:${Math.max(4,Math.abs(c.rel))}%"></i></div><p class="era-line">${E[Math.floor(c.era)].n}　${d>.9?'こちらより進んでいる':d<-.9?'こちらより遅れている':'こちらと同じくらい'}</p>${c.pact||c.ally?`<p>${c.pact?'<span class="flag">交易協定</span>':''}${c.ally?'<span class="flag">同盟</span>':''}</p>`:''}</button>`}).join('')||'<p class="lead">まだ、ほかの人々とは出会っていません。新石器時代になると、どこかで煙が見えるかもしれません。</p>')}`;
}
const wfx=p=>{const x=F.WORK[p],o=[];for(const t in x.tag||{})o.push(`〈${TN[t]}〉+${Math.round(x.tag[t]*100)}%`);for(const k in x.stat||{})o.push(`${ST[k]}+${Math.round(x.stat[k]*100)}%`);for(const k in x.lvl||{})o.push(`${ST[k]} +${x.lvl[k]}`);for(const k in x.help||{})o.push(`${k}への備え+${Math.round(x.help[k]*100)}%`);if(x.o)o.push(x.o);return o.map(t=>`<span class="plus">${t}</span>`).join('')};
/* 世界地図：自国のとなりだけ特色が見える */
const TER={川:'川辺',山:'山地',森:'森',野:'平野',海:'入江',丘:'丘陵'};
const seenCell=i=>F.mapOwner(s,i)==='me'||F.canSettle(s,i);
function mapCard(){
  const C=F.mapCells(s),{W,H,HOME,CIV}=F.MAP,xy=i=>[(i%W+.5)*20,(Math.floor(i/W)+.5)*20],c=F.settleCost(s),g=F.mapGain(s),
    gt=Object.keys(g).filter(k=>g[k]>.05).map(k=>`${ST[k]}+${g[k]<10?g[k].toFixed(1):Math.round(g[k])}`).join('　');
  return `<h2 class="sec">世界地図</h2><div class="card map"><div id="map">${C.map(x=>{const o=F.mapOwner(s,x.i),v=typeof o==='number'&&o>=0?s.civs[o]:null,met=v?.met,cap=v&&CIV[o]===x.i,see=seenCell(x.i),can=F.canSettle(s,x.i);
    return `<button data-m="${x.i}" class="mc t${x.t} ${o==='me'?'me':met?'cv c'+o:''} ${can?'can':''} ${see||met?'':'fog'}" aria-label="${x.i===HOME?'わたしたちの都':met?v.n:TER[x.t]}">${x.i===HOME?'<b>都</b>':cap&&met?`<b>${esc(v.n[0])}</b>`:see&&x.f?`<b class="ft">${F.FEAT[x.f].k}</b>`:`<i>${see||met?x.t:'？'}</i>`}</button>`}).join('')}<svg viewBox="0 0 ${W*20} ${H*20}" preserveAspectRatio="none" aria-hidden="true">${(s.civs||[]).map((v,j)=>v.met&&v.pact&&CIV[j]!=null?`<line x1="${xy(HOME)[0]}" y1="${xy(HOME)[1]}" x2="${xy(CIV[j])[0]}" y2="${xy(CIV[j])[1]}"/>`:'').join('')}</svg></div>
   <p>${s.era<1?'新石器時代になると、となりの土地を拓けます。':s.map.t===s.turn?'この手はもう拓きました。':`点線の土地を拓けます。1手に1つ、資材${c}。`}</p>${gt?`<p class="sub">拓いた地から毎手　${gt}</p>`:''}</div>`}
function cellSheet(i){const x=F.mapCells(s)[i],o=F.mapOwner(s,i),{HOME}=F.MAP,v=typeof o==='number'&&o>=0?s.civs[o]:null,f=x.f&&F.FEAT[x.f],c=F.settleCost(s),k=F.SC[s.era],p=F.path(s),m=p&&F.PATH[p].feat===x.f;
  if(v?.met)return civSheet(o);
  if(i===HOME)return sheet(`<h2>わたしたちの都</h2><p>最初の火が灯された場所。すべての道は、ここから始まる。</p>`+acts([['close','閉じる','alt']]));
  if(!seenCell(i))return sheet(`<h2>まだ見ぬ土地</h2><p>遠くに${TER[x.t]}らしき影が見える。となりの土地まで拓けば、くわしく分かります。</p>`+acts([['close','閉じる','alt']]));
  const gain=f?[...Object.entries(f.inc||{}).map(([a,z])=>`${ST[a]}+${(z*k*(m?1.5:1)).toFixed(1)}`),...Object.entries(f.lvl||{}).map(([a,z])=>`${ST[a]}+${z*(m?1.5:1)}`)]:[`食料+${(.25*k).toFixed(1)}`];
  sheet(`<h2>${x.f||TER[x.t]}</h2><p>${f?f.d:'これといった特色はない。それでも、畑にはなる。'}</p><div class="fx">${gain.map(t=>`<span class="plus">${t}</span>`).join('')}</div>${m?`<p class="sub">${p}の道と相性がよく、効果は5割増しです。</p>`:''}`+(o==='me'?acts([['close','閉じる','alt']]):`<p class="sub">資材 ${num(s.mat)}${s.map.t===s.turn?'　この手はもう拓きました。':''}</p>`+acts([['settle:'+i,`拓く（資材${c}）`,'',s.map.t===s.turn||s.mat<c],['close','やめる','alt']])))}
/* 文明の道 */
const pTag=p=>F.PATH[p].tag.map(t=>`〈${TN[t]}〉`),pPop=p=>{const v=F.popMul(p,s.era);return v>1?`次の時代に要る人口が${v.toFixed(1)}倍（後の時代ほど重い）`:v<1?`次の時代に要る人口が${Math.round((1-v)*10)}割少ない`:''};
function pathFx(p,lv){const x=F.PATH[p],t=pTag(p),w=pPop(p);return `<div class="fx"><span class="plus">${t[0]}+${Math.round(lv*100)}%</span><span class="plus">${t[1]}+${+(lv*50).toFixed(1)}%</span><span class="plus">${x.good}</span>${w&&x.pop<1?`<span class="plus">${w}</span>`:''}<span class="minus">${x.bad}</span>${w&&x.pop>1?`<span class="minus">${w}</span>`:''}</div>`}
function pathCard(){const p=F.path(s),due=F.pathDue(s);if(!p&&due==null)return '';
  return `<h2 class="sec">文明の道</h2>${due!=null?`<button class="card idea" data-act="path"><h3>分かれ道<small>選ぶ</small></h3><p>${E[due].n}の道を、まだ選んでいません。</p></button>`:''}${p?`<div class="card"><h3><span class="nm">${pic('paths',p,'fl')}${p}の道</span><small>${s.paths.length}/3</small></h3><p>${F.pathName(s)}</p>${pathFx(p,F.pathLv(s,p))}<p class="sub">この道の印どうしは、結びつきが2倍。専用発明：${F.PATH[p].inv.filter(n=>s.pathInv[n]).map(n=>s.own.includes(n)?`「${n}」`:`「${n}」（合成で探す）`).join('、')}</p></div>`:''}`}
let afterPath=null;
function pathSheet(next){const e=F.pathDue(s);if(next!==undefined)afterPath=next;if(e==null)return;const l=F.pathOptions(s,meta.paths),c=F.path(s),i=[3,5,7].indexOf(e);
  sheet(`<h2>${E[e].n}の分かれ道</h2><p>この文明は、どこへ向かうのだろう。</p><div class="pick paths">${l.map((p,j)=>{const lv=p===c?F.pathLv(s,p)+.05:.15;return `<button data-act="take:${p}">${pic('paths',p,'ic')}<span><b>${p}の道</b>${p===c?'<em>続ける</em>':j===2?'<em>いつもと違う道</em>':''}<small>${F.PATH[p].d}</small>${pathFx(p,lv)}<small>生まれる発明「${F.PATH[p].inv[i]}」</small></span></button>`}).join('')}</div><p class="sub" style="margin-top:12px">道は次の分かれ道で変えられます。前の道の発明は残り、強みも少しだけ残ります。</p>`+acts([['close','あとで決める','alt']]),()=>{const f=afterPath;afterPath=null;if(f)f();else if(queue.length)queue.shift()()})}
/* 結末 */
function endCard(){const EL=F.endList(s).filter(n=>s.era>=Math.min(8,F.END[n].from||8));if(!EL.length)return '';const w=s.won,r=(n,l,ok)=>`<div class="card"><h3>${n}<small>${ok?'到達':''}</small></h3>${ok?'':`<ul class="need">${l.map(x=>`<li class="${x[2]?'ok':''}"><span>${x[0]}</span><b>${x[1]}</b></li>`).join('')}</ul>`}</div>`;
  return `<h2 class="sec">この文明の行き先</h2><p class="lead">どれか1つに着けば、その周はクリアです。着いたあとも続けられます。</p>`+(s.era<8?'':r('星の船',[['「星の船」を盤面に置いて打ち上げる',w?'済':'まだ',w]],w))+EL.map(n=>r(n,F.END[n].need(s),(s.ends||[]).includes(n))).join('')}
const ENDT={世界をつなぐ交易網:['朝、どこかの港で荷が下ろされる。夕方には、その品が別の海を渡っている。','いつからか、地図の線は国境ではなく、船と列車の通り道を指すようになった。','争う理由がなくなったわけではない。ただ、皆が互いの台所を知ってしまったのだ。'],諸国連邦:['議場の椅子は、わざと全部ちがう形で作られた。座り心地の悪さを、忘れないために。','旗は一枚も降ろされなかった。ただ、並べて立てる場所が決まった。','最初の議題は、子どもたちが何語で遊ぶか、だった。答えは出なかった。子どもたちは、もう遊び始めていた。'],天下統一:['地図から、国境の線が消えた。描く者の手が、しばらく迷った。','ひとつの旗の下で、百の言葉が話されている。命令は一日で届き、返事には三日かかる。','王座の間には、かつての国々の印が並べて掛けられた。消すのではなく、覚えておくために。'],緑の星:['街を歩くと、足音より先に鳥の声が聞こえる。','いちどは減らした森を、人は自分の手で戻した。誰かひとりの手柄ではないので、銅像は建たなかった。','星へ行く船の設計図は、まだ机の引き出しにある。急ぐ理由が、なくなっただけだ。']};
function endSheet(n){sheet(`${pic('scenes',{緑の星:'green',世界をつなぐ交易網:'network',諸国連邦:'union',天下統一:'realm'}[n],'wide')}<h2>${n}</h2>${ENDT[n].map(p=>`<p>${p}</p>`).join('')}<p><b>あなたが築いたのは「${title()}」。</b></p>${F.epilogue(s).filter(p=>!/船には|出発の日|残る人々/.test(p)).map(p=>`<p>${esc(p)}</p>`).join('')}${sum()}<h3 style="margin-top:16px">歴史</h3>${annals()}`+acts([...(AI.has()?[['write','AIに歴史書を書いてもらう','alt']]:[]),['cont','このまま文明を続ける'],...(s.w2?[['news','世界の歩みを見る','alt']]:[]),['new','新しい文明を始める','alt']]))}
function works(){const l=F.canWork(s),d=s.works||[];return `<h2 class="sec">大事業</h2><button class="card" data-act="works"><h3>${l.length?`${l.length}つ着工できる`:d.length?'次の着工を待つ':'まだ着工できない'}<small>完成 ${d.length}/${Object.keys(F.WORK).length}</small></h3><p>${d.length?d.join('、'):'巨石や灌漑などの発明を見つけると、長く残る大仕事に挑めます。'}</p></button>`}
function workSheet(msg){const l=F.canWork(s),d=s.works||[];sheet(`<h2>大事業</h2><p class="sub">4段階で完成し、効果はずっと続きます。行動も盤面の枠も使わず、1手に1段まで進められます。<br>${s.workT===s.turn?'この手はもう進めました。　':''}資材 ${num(s.mat)}</p>${msg?`<p><b>${msg}</b></p>`:''}<div class="pick">${l.map(p=>{const c=F.workCost(s,p),w=s.workAt?.[p]||0;return `<button data-act="work:${p}" ${s.workT===s.turn||s.mat<c?'disabled':''}>${pic('works',p,'ic')}<span>${p}<small>${F.WORK[p].d}</small><span class="fx">${wfx(p)}</span><span class="steps">${[0,1,2,3].map(i=>`<i class="${i<w?'on':''}"></i>`).join('')}</span></span><span>資材${c}</span></button>${w?s.way?.[p]?`<p class="sub way">工法：「${esc(s.way[p].n)}」</p>`:'':(W=>W.length?`<div class="bar scroll way"><span>工法</span>${W.map(x=>`<button class="chip ${s.way?.[p]?.n===x.n?'on':''}" data-act="way:${p}:${esc(x.n)}">${esc(x.n)}：${x.d}</button>`).join('')}</div>`:'')(F.wayList(s,p))}`}).join('')||'<p>今着工できる大事業はありません。</p>'}</div>${d.length?`<h3 style="margin-top:16px">完成</h3>${d.map(p=>`<p><b>${p}</b></p><div class="fx">${wfx(p)}</div>`).join('')}`:''}`+acts([['close','閉じる','alt']]))}
function govSheet(){const cd=s.turn<s.govAt;
  sheet(`<h2>政治のかたち</h2><p class="sub">変えると安定が${F.govCost(s)}下がり、5手のあいだ次は変えられません。関わる発明を見つけると、選べる形が増えます。</p><div class="pick">${F.govs(s).map(g=>`<button data-act="setgov:${g}" class="${g===s.gov?'on':''}" ${cd&&g!==s.gov?'disabled':''}>${pic('govs',g,'ic')}<span>${g}${g===s.gov?'（今）':''}<small>${F.GOV[g].d}</small><span class="fx" style="text-align:left">${fxTxt(g)}</span></span></button>`).join('')}</div>`+acts([['close','閉じる','alt']]))}
function civSheet(i,msg){const c=s.civs[i],o=F.options(s,c),cd=c.cd>s.turn;
  sheet(`${pic('civs',c.n,'ic')}<h2>${c.n}</h2><p class="sub">${c.t}。${F.TR[c.t].d}</p>${msg?`<p><b>${esc(msg)}</b></p>`:''}<div class="fx"><span>${E[Math.floor(c.era)].n}</span><span>${F.relT(c.rel)} ${Math.round(c.rel)}</span>${c.pact?'<span>交易協定</span>':''}${c.ally?'<span>同盟</span>':''}</div><p class="sub">手元の資材 ${num(s.mat)}${cd?`　次の交渉まで${c.cd-s.turn}手`:''}</p><div class="pick">${o.map(x=>`<button data-act="deal:${i}:${x.k}" ${x.ok?'':'disabled'}><span>${esc(x.t)}${!x.ok&&!cd&&x.why?`<small>${x.why}</small>`:''}</span><span>${x.v}</span></button>`).join('')}</div>`+acts([['close','閉じる','alt']]))}
function eventSheet(){const e=F.EV[s.event];if(!e)return;const L={食:'食料',資:'資材',知:'知識',安:'安定',環:'環境',人:'人口',友:e[3][0]==='@'?s.civs[s.evCiv].n+'の友好':'他文明との関係',技:'技術を学ぶ'};
  sheet(`${pic('events',F.evPic(e[0]),'wide')}<h2>${e[0]}</h2><p>${F.evName(s,e[4])}</p><div class="pick">${F.choices(s).map((c,i)=>`<button data-act="evt:${i}" ${c.ok?'':'disabled'}><span>${c.t}<small>${Object.keys(c.o).map(k=>L[k]+(k==='技'?'':sg('食資知'.includes(k)?c.o[k]*c.k:c.o[k]))+(k==='人'?'%':'')).join('　')}</small></span></button>`).join('')}</div>`)}
function go(t){if(t==='board'&&tab==='board')sub='内政';tab=t;if(t==='board')$('#v-board').scrollTop=0;if(t!=='board'){moving=null;placing=null}render()}

/* 合成 */
let mix=false; /* AIと自由に混ぜている間だけ true */
async function fuse(a,b,free){
  if(busy)return;const lim=F.limited(s),mx=mix;msgBtns=[];
  if(mx&&meta.air[F.key(a,b)]===0){res=null;shown=null;msg='その2つの答えは、AIにも見えなかった組み合わせだ。別の相手を選ぼう。';snd.miss();render();return}
  sel=[a,b];shown=null;res=null;mix=false;
  const r=F.attempt(s,a,b,free);
  if(r.r==='spent'){sel=[a];msg='この手の試作は使い切った。時を進めると、また3回まで外せる。候補はこのまま残る。';snd.miss();render();return}
  if(r.r==='new'){found(r.n,a,b)}
  else if(r.r==='known'){res=r.n;msg=`「${r.n}」。もう知っている組み合わせだ。`;snd.tap();done()}
  else if(r.r==='locked'&&r.era==='dip'){msg=`「${r.n}」は、ほかの国に伝わる技だ。${N[r.n].dip.k==='秘伝'?'盟約を結ぶか、従えると伝わる':'盟友との合作で取り組める'}。`;snd.miss();done()}
  else if(r.r==='locked'&&r.era==='path'){msg=`「${r.n}」は、${N[r.n].path}の道を行く文明だけが生み出せる。`;snd.miss();done()}
  else if(r.r==='locked'&&r.era==='far'){msg=`何かが生まれかけた。だが、今の文明の色からは縁遠い。印〈${tags(r.n)||'なし'}〉`;snd.miss();done()}
  else if(r.r==='locked'){msg=`この世界では、「${r.n}」がまだ見当たらない。他文明から学ぶか、${E[r.era].n}を待とう。`;snd.miss();done()}
  else if(r.r==='sealed'){const e=F.earlyCheck(s,r.n);if(!e.why){msg=(r.first?'何かが見えた。':'')+`${E[N[r.n].era].n}の${e.find?'大地の恵み':'発明'}だ。`+(e.ok?(e.find?'今でも見つけられる。':`基盤は整っている。知識${e.know}で、時代を先取りできる。`):`先取りには${lackText(e)}。`);msgBtns=e.ok?[['early:'+r.n,e.find?'見つけ出す':'時代を先取りする'],['proph:'+r.n,'基盤を見る']]:[['proph:'+r.n,'基盤を見る']];tone(330,.6,0,'sine');done();save();return}msg=r.first?`何かが見えた。だが、この時代の人にはまだ早い。${E[N[r.n].era].n}になったら花開く予言として封じた。`:'封じられた予言だ。時代が追いつくのを待とう。';tone(330,.6,0,'sine');done()}
  else{
    snd.miss();const k=F.key(a,b);if(lim){if(mx&&AI.has()){render();await askAI(a,b);return}
      msg='結びつかなかった。'+(r.clue?'手がかり：'+r.clue:'');done();save();return}
    msg=F.missText(s,a,b);
    if(AI.has()&&!(k in meta.air)){if(meta.auto){render();await askAI(a,b);return}msgBtns=[['ai','AIに可能性を問う']]}
    else if(meta.air[k]===0)msg+=' AIにも答えは見えなかった。';
    done();
  }
  save();
}
/* 外れたときは1つ目を選んだままにし、相手だけ続けて試せるようにする */
let shown=null;
/* 足りない基盤を短い言葉にする */
function lackText(e){return 'あと、'+e.L.filter(l=>!l.ok).map(l=>l.t==='技の土台'?`${l.tags.length?'〈'+l.tags.map(t=>TN[t]).join('〉か〈')+'〉の印':'〈'+l.cat+'〉の発明'}を、いま働いているものに${l.lack}つ`:l.t==='知識'?`知識${l.lack}`:l.t==='社会の規模'?'もう少しの人口':l.t==='先取りの余地'?'時代が追いつくこと（同時に3つまで）':'材料のつながり').join('と、')+'が要る'}
function prophSheet(n){const x=N[n],e=F.earlyCheck(s,n);
  sheet(`<h2>封じられた予言</h2><p class="sub">${E[x.era].n}・${CN[x.cat]}${x.tags.length?`・印 ${tags(n)}`:''}</p><p><b>「${esc(x.d)}」</b></p>${e.why?`<p>${e.why}${E[x.era].n}になれば、ひとりでに花開きます。</p>`:`<p>基盤が整えば、時代を待たずに${e.find?'見つけられます':'実現できます'}。待っていれば、${E[x.era].n}にひとりでに花開きます。</p><div class="req" style="background:var(--g);color:#fff"><ul>${e.L.map(l=>`<li class="${l.ok?'ok':''}"><span>${l.ok?'◎':'・'} ${l.t}${l.tags?`<br><small>いま働いている${l.tags.length?'〈'+l.tags.map(t=>TN[t]).join('〉か〈')+'〉の印の発明':'〈'+l.cat+'〉の発明'}</small>`:''}</span><b>${l.v||(l.ok?'あり':'なし')}</b></li>`).join('')}</ul></div>${e.find?'':`<p class="sub" style="margin-top:10px">時代が追いつくまで、置く費用は1.5倍、安定は1つにつき3下がります。追いつくと不利は消え、安定と知識が少し増えます。${e.ok&&s.know>=F.lore(s)&&s.know-e.know<F.lore(s)?'<br><b>払うと、次の時代に要る知識の蓄えを下回ります。</b>':''}</p>`}`}`
   +acts([...(e.why?[]:[['early:'+n,e.find?'見つけ出す':`時代を先取りする（知識${e.know}）`,'',!e.ok]]),['close','閉じる','alt']]))}
function done(){const [a,b]=sel;shown=[a,b];const lim=F.limited(s);sel=N[a]&&(lim?!s.sealed[F.R[F.key(a,b)]]&&F.open(s).has(a):openSet().has(a))?[a]:[];if(sel.length&&!lim)msgBtns=[...msgBtns,['clr',`「${esc(a)}」をやめる`]];render()}
/* 生まれた発明が、どの分野でどう働くか */
const joins=n=>{if(!s.f3)return '';const l=F.lineOf(n),o=[];if(l)o.push(`${l[0]}の「${l[1]}」に加わった。`);if(F.slots(n).length&&s.era>0)o.push(`軍の${F.slots(n).map(z=>F.ROW[['w','g','s'].indexOf(z)]).join('・')}に置ける。`);if(F.X.sited(n))o.push('盤面に置ける。');return o.join('')},
  after1=n=>[...(!s.f3||F.X.sited(n)?[['put:'+n,'盤面に置く']]:F.lineOf(n)||F.slots(n).length?[['field:'+(F.lineOf(n)?.[0]||'軍事'),(F.lineOf(n)?.[0]||'軍事')+'を見る']]:[]),['info:'+n,'詳しく']];
function found(n,a,b,ai){
  const w1=s.w2?F.claimFirsts(s).includes(n):false;
  if(!meta.tips.includes('craft'))meta.tips.push('craft');
  fresh.add(n);meta.seen[n]=1;res=n;sel=[a,b];msg=(w1?'世界で初めての発明だ。':'')+N[n].d+(joins(n)?'\n'+joins(n):'')+(F.marks(s,n).length?`　印 ${tags(n)}`:'');msgBtns=after1(n);snd.found();render();sel=[];save();
}
async function askAI(a,b){
  busy=true;sel=[a,b];shown=null;msg='AIが、ありえた歴史を探している…';msgBtns=[];render();
  try{
    const x=await AI.invent(a,b,s.era),k=F.key(a,b);
    if(!x){meta.air[k]=0;msg='AIにも、この2つの答えは見えなかった。'}
    else{
      if(!N[x.n]){meta.ai.push(x);F.addAI(x)}
      F.addAIRecipe(a,b,x.n);meta.air[k]=x.n;busy=false;await fuse(a,b,true);return;
    }
  }catch(e){
    const c=e?.code;if(c==='not_granted'||c==='none'){AI.stop();msg='AI合成は使えない状態です。手作りの発明だけで最後まで遊べます。'}
    else{meta.auto=false;msg=c==='rate_limited'?'AIが混み合っています。少し待ってからもう一度どうぞ。':'AIの答えを受け取れませんでした。もう一度試せます。';msgBtns=[['ai','もう一度問う']]}
  }
  busy=false;last=[a,b];render();sel=[];save();
}
let last=null;
function pick(n){
  if(busy)return;res=null;msgBtns=[];shown=null;
  if(sel.length===1){last=[sel[0],n];fuse(sel[0],n)}
  else if(F.limited(s)){sel=[n];const c=F.partners(s,n),o=F.open(s).get(n),q=F.clue(s,n);
    msg=!c?`「${n}」から生まれる新しい発明は、今は見当たらない。`:q?'手がかり：'+q:o.h.length?`「${n}」と何を合わせる？ この中に、新しい発明につながる相手がいる。`:`「${n}」と何を合わせる？ この中に、先の時代が見える相手がいる。`;
    if(!c&&!AI.has())sel=[];snd.tap();render()}
  else{sel=[n];const k=openSet().get(n)||0;const om=omen(n);msg=k?`「${n}」には、今の手持ちで試せる新しい合成が${k}通り残っている。${om?'先の時代の気配もする。':''}`:om?`「${n}」から、先の時代の気配がする。`:`「${n}」から生まれる新しい発明は、今の手持ちでは見当たらない。`;snd.tap();render()}
}

/* 札 */
/* 系譜を、小さな駒の列で見せる */
function lineHTML(n,t){const l=F.lineage(s,n);if(l.path.length<3)return '';return `<h3 style="margin-top:14px">${t||`「${l.path[0]}」からの道のり`}</h3><p class="sub">${l.path.length-1}段の発明を重ねて、ここへたどり着いた。関わった発明は${l.all}。</p><div class="line">${l.path.map(x=>`<span class="ln" style="--c:var(--c${N[x].cat})">${art(x)}<small>${esc(x)}</small></span>`).join('<i>›</i>')}</div>`}
function info(n,extra=[]){
  const x=N[n],rc=x.rec.filter(r=>s.tried[F.key(...r)]);const i=s.board.findIndex(c=>c&&c.n===n),m=i>=0?F.mult(s,i):1;
  sheet(big(n,`${E[x.era].n}・${CN[x.cat]}${x.ai?'・AIが生んだ発明':x.path?`・${x.path}の道の発明`:x.dip?`・${x.dip.ty}の${x.dip.k}`:''}`)+`${s.early?.[n]&&x.era>s.era?'<p><b>時代を先取りした発明</b><br>時代が追いつくまで、置く費用は1.5倍、安定は3下がります。</p>':''}<p>${esc(x.d)}</p>${globalThis.FS_NOTE?.[n]?`<p class="note"><b>${x.era>9?'いまの研究では':'史実では'}</b>${esc(FS_NOTE[n])}</p>`:''}<div class="fx">${fxs(n,m)}</div>`
   +`<p class="sub">${F.kind(n)?`${s.f3&&joins(n)?joins(n)+'<br>':''}種類：${uic(KI[F.kind(n)])}${F.kind(n)}${F.slots(n).length?`　装備：${F.slots(n).map(z=>`${F.SLOT[z]}（${F.GEAR[n][z].k}。${F.GEAR[n][z].d}）`).join('、')}`:''}<br>`:''}印：${x.tags.length?tags(n):'なし'}${m>1?`　結びつきと土地で ${m.toFixed(1)}倍`:''}${i>=0?F.pairs(s).filter(p=>p.i===i||p.j===i).map(p=>`<br>組：「${esc(p.n)}」の力が働いている`).join(''):''}${rc.length?`<br>作り方：${rc.map(r=>esc(r.join('＋'))).join('、')}`:''}</p>`+(s.own.includes(n)?lineHTML(n):'')+acts([...(s.tl>0&&s.own.includes(n)&&F.routes(s,n).length?[['tailor1:'+n,`仕立てる（あと${s.tl}回）`,'alt']]:[]),...extra,['close','閉じる','alt']]));
}
let pf='',ps=0;
function picker(i){
  placing=null;const used=new Set(s.board.filter(Boolean).map(c=>c.n)),keys=new Set(E[s.era].keys);
  const nbs=F.nb(i,s.board.length).filter(j=>s.board[j]).map(j=>s.board[j].n);
  let l=F.recommend(s,i,pf);
  const cr=s.crisis?F.CR[s.crisis.n].tags:[];
  const ld=F.LAND[F.land(s,i)],base=F.net(s);
  sheet(`<h2>何を置く？</h2><p class="sub">ここは${ld.n}。〈${ld.tags.map(t=>TN[t]).join('〉〈')}〉が2割増し。数字は、置いたときの毎手の変化<br>行動 残り${s.ap}　資材 ${num(s.mat)}</p><div class="bar scroll">${[['','おすすめ'],['施設','施設'],...cr.map(t=>[t,TN[t]+'（危機対策）']),...Object.entries(ST)].map(([k,t])=>`<button class="chip ${pf===k?'on':''}" data-pf="${k}">${t}</button>`).join('')}</div>`
   +(l.slice(0,60).map(n=>{const c=F.cost(s,n),k=nbs.filter(b=>F.X.link(s,b,n)>0).length,pr=F.X.pairAt(s,n,i);return `<button class="row ${c>s.mat||s.ap<1?'no':''}" data-put="${esc(n)}" style="--c:var(--c${N[n].cat})">${art(n)}<span><b>${esc(n)}${F.isSite?.(n)?`　<em class="st">${F.kind(n)}の施設</em>`:''}</b><small class="dl">${dT(F.putDiff(s,i,n,base))}</small><small>印 ${tags(n)||'なし'}${pr?`　<b>組「${esc(pr.n)}」</b>`:''}${(F.kataAt?.(s,n,i)||[]).map(k=>`　<b class="kn">${meta.kata?.[k]?`型「${k}」`:'新しい型'}</b>`).join('')}</small></span><span class="c">資材${c}${k?`<br>結び${k}`:''}${F.fits(s,n,i)?'<br>合う土地':''}</span></button>`}).join('')||'<p>当てはまる発明がありません。</p>')+acts([['close','やめる','alt']]));
  ps=i;
}
/* 型ができたら知らせる */
function kataCheck(){if(!F.kataFound)return;const l=[...F.kataFound(s),...F.wazas(s).filter(n=>n&&!meta.kata?.[n])];if(!l.length)return;const nw=l.filter(n=>!meta.kata?.[n]);meta.kata??={};for(const n of l)meta.kata[n]=1;const n=nw[0]||l[0],K=F.KATA[n]||F.WAZA[n];snd.found();toast(`型「${n}」。${K.d}`)}
function put(i,n){
  const old=s.board[i];if(old){if(s.ap<1&&old.t!==s.turn){toast('行動が残っていません。時を進めましょう。');return false}const c=s.mat+(old.t===s.turn?old.c:0);if(F.cost(s,n)>c){toast('資材が足りません。');return false}F.remove(s,i)}
  const r=F.place(s,i,n);
  if(r==='ok'){fresh.delete(n);snd.put();placing=null;kataCheck();save();render();return true}
  toast(r==='ap'?'行動が残っていません。時を進めましょう。':r==='mat'?'資材が足りません。':'そこには置けません。');return false;
}
function slot(i){
  if(moving!=null){F.swap(s,moving,i);moving=null;snd.put();kataCheck();save();render();return}
  if(placing){if(s.board[i])replaceSheet(i,placing);else put(i,placing);return}
  const c=s.board[i];if(!c)return picker(i);
  info(c.n,[...(F.canRaise?.(s,i)?[['raise:'+i,`増築する（資材${num(F.raiseCost(s,i))}）`,'',s.mat<F.raiseCost(s,i)]]:[]),['swap:'+i,'別の発明に置き換える'],['move:'+i,'場所を移す（行動なし）','alt'],['rm:'+i,c.t===s.turn?'取り消す（資材と行動が戻る）':'外す（行動なし）','alt']]);
}
function replaceSheet(i,n){sheet(`<h2>置き換えますか？</h2><p>「${esc(s.board[i].n)}」を外して「${esc(n)}」を置きます。外した発明は手元に残り、また置けます。</p>`+acts([['rep:'+i,'置き換える'],['close','やめる','alt']]))}
function crisisSheet(){const n=s.crisis.n,q=F.rates(s),d=F.defence(s,n,q),c=F.CR[n];
  const own=s.own.filter(x=>(!F.X.sited||F.X.sited(x))&&!s.board.some(b=>b&&b.n===x)&&N[x].tags.some(t=>c.tags.includes(t))).sort((a,b)=>N[b].era-N[a].era).slice(0,4);
  sheet(`${pic('crises',n,'wide')}<h2>${n}の兆し</h2><p>${c.t}</p><p><b>あと${s.crisis.in}手。備え ${Math.min(100,Math.round(d.p/d.need*100))}%</b></p><p>〈${c.tags.map(t=>TN[t]).join('〉〈')}〉の印を持つ発明を置くと備えになります。新しい時代の発明ほど、また隣と結ばれているほど効きます。${n==='反乱'?'安定が高いほど起こりにくくなります。':''}${c.env?'環境の回復も効きます。':''}</p>${own.length?`<div class="grid">${own.map(x=>tok(x,{t:1,a:`data-want="1"`})).join('')}</div>`:'<p class="sub">手元に使えるものがありません。合成で探してみましょう。</p>'}${prepHTML()}`+acts([['close','わかった']]))}
/* 盤面に置かずに使う、1つだけの手当て */
function prepHTML(){const l=F.prepList(s),p=s.prep?.c===s.crisis?.n?s.prep:null;return l.length?`<h3 style="margin-top:14px">手当てを1つ選ぶ</h3><p class="sub">盤面に置かなくても使えます。災いが来るまで替えられます。</p><div class="pick">${l.map(x=>`<button class="${p?.n===x.n?'on':''}" data-act="prep:${esc(x.n)}"><span>${esc(x.n)}${p?.n===x.n?'　使う':''}<small class="fx"><span class="plus">備え+${Math.round(x.h*100)}%</span><span class="plus">${x.x}</span></small></span></button>`).join('')}</div>`:''}
function reqSheet(){sheet(`<h2>${s.era<9?E[s.era+1].n+'への条件':s.era===10?'新しい星に降り立つ条件':'星へ旅立つ条件'}</h2><div class="req" style="background:var(--g);color:#fff">${reqList(F.gate(s))}</div>${radar()}`+acts([['close','閉じる','alt']]))}
function riddleSheet(n){const q=F.riddle(s,n),x=N[n];
  sheet(`<h2>まだ見ぬ発明</h2><p class="sub">${E[x.era].n}・${CN[x.cat]}${x.tags.length?`・印 ${tags(n)}`:''}</p><p><b>「${esc(x.d)}」</b></p>${F.isFar(s,n)?`<p>今の文明の色からは縁遠い発明です。次の時代までに〈${x.tags.map(t=>TN[t]).join('〉か〈')||'どれか'}〉の印をいちばん多くするか、ほかの国から伝わると、作れるようになります。</p>`:q.lk?'<p>この世界では、まだ材料が見当たらない。</p>':!q.r?'<p>今の手持ちでは、まだ材料が足りない。ほかの発明を先に探そう。</p>':q.lv===1?'<p>材料は、もう手元にそろっている。</p>':q.lv===2?`<p>片方は<b>「${esc(q.r[0])}」</b>。もう片方は〈${CN[N[q.r[1]].cat]}〉のどれか。</p>`:`<p><b>「${esc(q.r[0])}」と「${esc(q.r[1])}」</b>を合わせてみよう。</p>`}`
   +acts([...(q.r&&q.lv<3?[['ridl:'+n,`${q.lv===1?'片方の材料':'もう片方の材料'}を思い出す（知識${q.c}）`,'',s.know<q.c]]:[]),...(q.r&&q.lv===3?[['fuse:'+q.r.join('+'),'この2つを合成する']]:[]),['close','自分で考える','alt']]))}
function hintSheet(got){
  if(got){const h=got;sheet(`<h2>ひらめき</h2><p>${h.lv===1?`まだ見ぬ発明の気配：<br><b>「${esc(N[h.n].d)}」</b>`:h.lv===2?`「${esc(N[h.n].d)}」<br><b>片方は「${esc(h.r[0])}」。</b>もう片方は〈${CN[N[h.r[1]].cat]}〉のどれか。`:`<b>「${esc(h.r[0])}」と「${esc(h.r[1])}」を合わせてみよう。</b>`}</p>`+acts([...(h.lv===3?[['fuse:'+h.r.join('+'),'この2つを合成する']]:[...(h.lv===2&&F.limited(s)?[['first:'+h.r[0],`「${esc(h.r[0])}」の相手を選ぶ`]]:[]),['hint','さらに考える',h.lv===2&&F.limited(s)?'alt':'']]),['close','合成に戻る','alt']]));return}
  const h=F.hint(s);if(!h){const w=E[s.era].keys.filter(n=>!s.own.includes(n));sheet(`<h2>ひらめき</h2><p>今の手持ちで作れる歴史の発明は、すべて見つけました。${w.length?'':'鍵はそろっています。分野の目安と人口、知識を整えて、次の時代を目指しましょう。'}</p>`+acts([['close','閉じる','alt']]));return}
  sheet(`<h2>ひらめきを待つ</h2><p>知識を使って、${h.lv===1?'まだ見つけていない発明の手がかりを得ます。':h.lv===2?'材料の片方を思い出します。':'組み合わせの答えにたどり着きます。'}</p>${h.lv>1?`<p class="sub">「${esc(N[h.n].d)}」</p>`:''}<p><b>必要な知識 ${h.c}</b>（手元 ${Math.floor(s.know)}）${s.know-h.c<F.lore(s)&&s.know>=F.lore(s)?'<br><span class="sub">使うと、次の時代に要る知識の蓄えを下回ります。</span>':''}</p>`+acts([['buy','知識を使う','',s.know<h.c],['close','自分で考える','alt']]));
}
/* 推移：人口・安定・環境を、同じ横軸の3段で見せる */
function chart(){
  const h=s.hist||[];if(h.length<3)return '<p class="sub">数手進めると、ここに推移のグラフが現れます。</p>';
  const W=340,P=62,x=i=>6+i/(h.length-1)*(W-12),lp=h.map(d=>Math.log10(Math.max(1,F.people(d[1])))),lo=Math.floor(Math.min(...lp)),hi=Math.ceil(Math.max(...lp)+.01);
  const rows=[['人口',i=>(lp[i]-lo)/(hi-lo),num(10**hi)+'人',num(10**lo)+'人'],['安定',i=>h[i][2]/100,'100','0'],['環境',i=>h[i][3]/100,'100','0']];
  const cut=h.map((d,i)=>i&&d[4]!==h[i-1][4]?i:0).filter(Boolean);
  return `<div id="chart" tabindex="0" aria-label="人口、安定、環境の推移"><p id="cr" class="sub">なぞると、その時の値が見えます。縦線は時代の変わり目です。</p>${rows.map(([n,f,a,b])=>`<div class="cl"><b>${n}</b><small>上端${a}　下端${b}</small></div><svg viewBox="0 0 ${W} ${P}" preserveAspectRatio="none">${cut.map(i=>`<line class="cut" x1="${x(i)}" x2="${x(i)}" y1="0" y2="${P}"/>`).join('')}<line class="base" x1="0" x2="${W}" y1="${P-1}" y2="${P-1}"/><polyline points="${h.map((_,i)=>x(i).toFixed(1)+','+(P-3-f(i)*(P-7)).toFixed(1)).join(' ')}"/><line class="now" y1="0" y2="${P}" x1="-9" x2="-9"/></svg>`).join('')}</div>`;
}
function scrub(e){const c=e.target.closest?.('#chart');if(!c)return;const h=s.hist,b=c.querySelector('svg').getBoundingClientRect(),t=(e.clientX-b.left)/b.width,i=Math.max(0,Math.min(h.length-1,Math.round((t*340-6)/328*(h.length-1)))),d=h[i];
  c.querySelectorAll('.now').forEach(l=>{const x=6+i/(h.length-1)*328;l.setAttribute('x1',x);l.setAttribute('x2',x)});$('#cr').textContent=`${yr(d[0])}（${E[d[4]].n}）　人口${num(F.people(d[1]))}　安定${d[2]}　環境${d[3]}`}
document.addEventListener('pointermove',scrub);document.addEventListener('pointerdown',scrub);
function achSheet(){sheet(`<h2>記録</h2><p class="sub">${meta.ach.length}/${F.ACH.length} 達成</p><ul class="achs">${F.ACH.map(a=>`<li class="${meta.ach.includes(a[0])?'ok':''}"><b>${meta.ach.includes(a[0])?a[0]:'？？？'}</b><span>${a[1]}</span></li>`).join('')}</ul>${meta.endings.length?`<p><b>たどり着いた文明</b><br>${meta.endings.join('、')}</p>`:''}`+acts([['close','閉じる','alt']]))}
function ach(){const l=F.checkAch(s,meta.ach);if(l.length){meta.ach.push(...l);toast(`記録達成「${l[0]}」${l.length>1?`ほか${l.length-1}つ`:''}`);snd.found()}}
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
/* 今日の大地：日付から決まる、誰にとっても同じ条件 */
function daily(){let h=7;for(const c of today())h=Math.imul(h,31)+c.charCodeAt(0)>>>0;const w=Object.keys(F.WORLD),d=['標準','標準','過酷'];return {seed:(h^0x9e3779b9)>>>0,world:w[h%w.length],diff:d[(h>>>5)%3]}}
function dailySheet(){const d=daily(),b=meta.daily[today()];sheet(`${pic('worlds',d.world,'ic')}<h2>今日の大地</h2><p><b>${d.world}・${d.diff}</b></p><p>${F.WORLD[d.world].d}${F.WORLD[d.world].h}</p><p class="sub">日付ごとに、土地も災いも相手も決まっています。同じ日なら、誰が遊んでも同じ条件です。</p><p>${b?`今日の最短：<b>${b}手</b>で星へ`:'まだ今日の記録はありません。'}</p>`+acts([['daily','保存枠に空きがあれば、そこで始める'],['close','閉じる','alt']]))}
function slotSheet(){slots[cur]=s;sheet(`<h2>保存枠</h2><p class="sub">3つの文明を並行して育てられます。発明の記録と実績は共通です。</p><div class="pick">${slots.map((x,i)=>`<button data-act="slot:${i}" class="${i===cur?'on':''}"><span>${i+1}　${x?`${E[x.era].n}${i===cur?'（今）':''}<small>${x.world}・${x.diff}　${x.turn}手　発明${x.own.length}${x.over?'　滅亡':x.won?'　星へ到達':x.ends?.length?'　結末に到達':''}${x.day?'　今日の大地 '+x.day:''}</small>`:'空き<small>新しい文明を始める</small>'}</span></button>`).join('')}</div>`+acts([['close','閉じる','alt']]))}
function toSlot(i){if(i===cur)return shut();save();cur=i;s=slots[i];fresh.clear();sel=[];mix=false;shown=null;res=null;msg='';msgBtns=[];moving=placing=null;queue=[];onClose=null;shut();if(!s){s=null;newSheet()}else{fix();tab='board';save();render();if(s.over)overSheet()}}
let nw={world:'大河のほとり',diff:'標準'};
function newSheet(relic){nw.relic=relic??nw.relic;const p=(o,k,a)=>`<div class="pick">${Object.keys(o).map(n=>`<button data-act="${a}:${n}" class="${nw[k]===n?'on':''}">${pic('worlds',n,'ic')}<span>${n}<small>${o[n].d?o[n].d+'<br>':''}${o[n].h}</small></span></button>`).join('')}</div>`;const y=dlg.open?$('#sheet').scrollTop:0;
  sheet(`<h2>どこから始める？</h2>${nw.relic?`<p><b>受け継ぐもの：${esc(nw.relic)}</b></p>`:''}<h3>大地</h3>${p(F.WORLD,'world','nw')}<h3 style="margin-top:16px">きびしさ</h3>${p(F.DIFF,'diff','nd')}`+acts([['begin','この大地で始める'],...(s&&!s.over?[['close','やめる','alt']]:[])]),!s?()=>{const j=slots.findIndex(x=>x);if(j>=0){cur=j;s=slots[j];render()}else start()}:s.over?()=>overSheet():null);$('#sheet').scrollTop=y}
function copyText(){return `FROM STONE「${title()}」\n${s.world}・${s.diff}　${E[s.era].n}　${s.turn}手　発明${s.own.length}\n`+s.log.filter(l=>l.k!=='inv').map(l=>`${yr(l.y)}　${l.t}`).join('\n')}
function annals(){return chart()+ `<h3 style="margin-top:14px">年表</h3><ul class="ann">${s.log.map(l=>`<li class="${l.k}"><span>${yr(l.y)}</span><span>${esc(l.t)}</span></li>`).join('')}</ul>`}
const TAGEND={食:'実りの文明',水:'水とともに生きた文明',火:'炎を絶やさぬ文明',工:'つくる者たちの文明',商:'海と道の商業文明',学:'問いつづけた文明',信:'祈りの文明',兵:'盾と剣の文明',医:'いのちを守る文明',動:'止まらない機械の文明'};
function title(){const t=F.rates(s).tag,k=Object.keys(t).sort((a,b)=>t[b]-t[a])[0];return F.pathName(s)||(s.env>=75?'緑の星の文明':TAGEND[k]||'名もなき文明')}
/* 文明の姿：5分野の広がり。点線は、前に築いた文明 */
function radar(){if(!s.f3)return '';const v=F.shape(s),K=F.KINDS,o=meta.shape,R=62,C=[110,92],pt=(i,r)=>{const a=-Math.PI/2+i*Math.PI*2/5;return [C[0]+Math.cos(a)*r*R,C[1]+Math.sin(a)*r*R]},poly=l=>l.map((x,i)=>pt(i,Math.min(1.5,Math.max(.06,x))/1.5).map(q=>q.toFixed(1)).join(',')).join(' ');
  return `<figure class="radar"><svg viewBox="0 0 220 176" role="img" aria-label="文明の姿：${K.map((f,i)=>f+Math.round(v[i]*100)+'%').join('、')}">${[1,.667,.333].map(r=>`<polygon class="rg ${r===.667?'gl':''}" points="${K.map((_,i)=>pt(i,r).map(q=>q.toFixed(1)).join(',')).join(' ')}"/>`).join('')}${o?`<polygon class="ro" points="${poly(o)}"/>`:''}<polygon class="rv" points="${poly(v)}"/>${K.map((f,i)=>{const [x,y]=pt(i,1.2);return `<text x="${(x+[0,24,6,-6,-24][i]).toFixed(0)}" y="${(y+(i===0?2:4)).toFixed(0)}">${f} ${Math.round(v[i]*100)}</text>`}).join('')}</svg><figcaption>文明の姿。太い線が時代の目安${o?'、点線は前に築いた文明':''}</figcaption></figure>`}
function sum(){return radar()+`<div class="sum"><div>時代<b>${s.era+1}/${s.era>9?11:10}</b></div><div>手数<b>${s.turn}</b></div><div>発明<b>${s.own.length}</b></div></div>`}
let bookText='';
async function writeBook(){
  if(busy)return;busy=true;const back=()=>({close:true});
  sheet(`<h2>歴史書</h2><p id="bk" style="white-space:pre-wrap">筆を執っています…</p>`+acts([['close','閉じる','alt']]));
  try{const t=await AI.history(s,title(),x=>{const e=$('#bk');if(e)e.textContent=x});bookText=t;if($('#bk')){$('#bk').textContent=t;$('#sheet .act').outerHTML=acts([['copybook','コピーする'],['close','閉じる','alt']])}}
  catch(e){if($('#bk'))$('#bk').textContent=e?.code==='rate_limited'?'AIが混み合っています。少し待ってからどうぞ。':'今は書けませんでした。年表は手元に残っています。'}
  busy=false;
}
function winSheet(){const t=title(),d=Math.round(2000-s.year);sheet(`${pic('scenes','win','wide')}<h2>石から、星へ</h2><p>最初の石を打ち合わせた日から、${Math.round(s.year+12000).toLocaleString()}年。星の船は、静かに大地を離れた。</p><p><b>あなたが築いたのは「${t}」。</b></p>${F.epilogue(s).map(p=>`<p>${esc(p)}</p>`).join('')}<p>${d>0?`史実の現代より${d}年早い旅立ちだった。`:`史実の現代より${-d}年あとの旅立ちだった。`}</p>${sum()}${lineHTML('星の船')}<h3 style="margin-top:16px">歴史</h3>${annals()}`+acts([...(AI.has()?[['write','AIに歴史書を書いてもらう','alt']]:[]),['beyond','星間時代へ進む'],...(s.w2?[['news','世界の歩みを見る','alt']]:[]),['cont','このまま現代を続ける','alt'],['new','新しい文明を始める','alt']]))}
function beyondSheet(){sheet(`<h2>星間時代へ</h2><p>船は、長い旅の途中にある。月に街が生まれ、火星に灯りがともる。</p><p>新しい発明27種と、もうひとつの結末が待っています。盤面は${E[10].slots}枠に広がります。</p>`+acts([['beyond','進む'],['close','まだ現代にとどまる','alt']]))}
function win2Sheet(){sheet(`${pic('scenes','win2','wide')}<h2>石から、また石へ</h2><p>扉が開くと、知らない風が吹きこんできた。</p><p>子どもがひとり、列を離れて駆けていく。足もとの石を拾い、しばらく眺め、もうひとつの石に打ちつけた。</p><p>乾いた音がして、鋭い縁が生まれる。</p><p><b>「見て。何か、できた」</b></p><p>あの日と同じ音が、新しい空に響いた。</p>${sum()}${lineHTML('新しい大地','はじまりから、ここまで')}<h3 style="margin-top:16px">歴史</h3>${annals()}`+acts([...(AI.has()?[['write','AIに歴史書を書いてもらう','alt']]:[]),['cont','この星で暮らし続ける'],['new','新しい文明を始める','alt']]))}
function overSheet(){const c=s.board.filter(x=>x&&N[x.n].era<=3&&N[x.n].era<=s.era).map(x=>x.n);const o=(c.length?c:s.own.filter(n=>N[n].era===0&&!globalThis.FS_BASE.includes(n))).sort((a,b)=>N[b].era-N[a].era).slice(0,4);
  sheet(`${pic('scenes','ruin','wide')}<h2>文明は滅びた</h2><p>${s.over}</p>${sum()}<p><b>遺跡から1つだけ、次の文明が受け継ぎます。</b>最初から手元にあり、一度だけ資材なしで置けます。</p><div class="grid">${o.map(n=>tok(n,{t:1,a:'data-relic="1"'})).join('')}</div>`+acts([...(s.w2?[['news','世界の歩みを見る','alt']]:[]),['new','何も受け継がずに始める','alt'],['ann','年表を見る','alt']]),()=>overSheet())}
function menu(){sheet(`<h2>メニュー</h2>`+acts([['ann','歴史と推移'],['dailys','今日の大地','alt'],['slots',`保存枠（${cur+1}番を使用中）`,'alt'],['ach','記録','alt'],['help','遊び方','alt'],['snd',`音：${meta.sound?'あり':'なし'}`,'alt'],...(AI.has()&&!F.limited(s)?[['auto',`AI合成：${meta.auto?'外れたら自動で問う':'毎回ボタンで問う'}`,'alt']]:[]),['ask','最初から始める','alt'],['close','閉じる','alt']])+`<p class="sub" style="margin-top:14px">今の大地 ${s.world}（${s.diff}）<br>周回 ${meta.runs}　星へ到達 ${meta.wins}${meta.wins2?`　新しい大地 ${meta.wins2}`:''}　見つけたことのある発明 ${Object.keys(meta.seen).length}${AI.has()?'<br>AI合成は、あなたのClaudeの利用枠を使います。':''}</p><claude-share></claude-share>`)}
function help(){sheet(`<h2>遊び方</h2><p><b>合成</b>　駒をひとつ選ぶと、合わせる相手の候補が出ます。必ずどれかは当たりで、外せるのは1手に3回まで。外すたびに手がかりが増え、当たれば回数は減りません。もう新しい発明を生まない駒は一覧から外れ、図鑑と盤面で使えます。行き詰まったら「ひらめき」を使えます。</p><p><b>5つの分野</b>　発明するだけで、産業・学術・社会は自動的に育ちます。古い発明も土台として働き続けます。手で並べるのは、内政の盤面と、軍だけです。次の時代へ進むには、5つのうち2つを時代の目安まで育てます。</p><p><b>内政の盤面</b>　内政の発明と、市場や大学などの施設を置きます。置くには行動1と資材が必要。施設は、その分野ぜんたいを助けます。同じ印が隣り合うと強くなります。</p><p><b>産業</b>　力を入れる流れを2つ選べます。上流が育っていると、下流も勢いづきます。</p><p><b>学術</b>　重点研究を1つ選ぶと、その枝が伸びやすくなり、手がかりが届きます。</p><p><b>社会</b>　政治のかたち1つと、制度3つまで。制度は、これまでの行いから生まれます。</p><p><b>印の受け継ぎ</b>　合わせる相手の右上の字が、生まれる発明に移る印です。同じ発明でも、相手しだいで性格が変わります。同じ印が重なると◎になり、結びつきが1.6倍です。</p><p><b>組</b>　隣り合う2つから生まれる発明を知っていて、それが盤面に無いとき、その発明の力の一部が働きます。1つの駒が組めるのは1組だけです。</p><p><b>種類</b>　発明は、軍事・内政・産業・学術・社会の5つに分かれます。合成の画面で種類を選ぶと、それが生まれる駒だけが並びます。内政は災いの手当てに、産業は大事業の工法にも使えます。学術が育つと、ひらめきが安くなります。社会は、対話で相手の心に響きます。</p><p><b>軍と戦</b>　左翼・中央・右翼の3列で戦い、2列を取れば勝ちです。新しさより相性が効きます。強い装備ほど兵站を多く使い、足りないと全体が弱ります。平和なうちは自動で並び、戦の間は1手に1か所だけ動かせます。相手も、前の戦いを見て直してきます。</p><p><b>仕立て</b>　時代が進むたびに2回、別の作り方で印を足すか替えられます。</p><p><b>文明の色</b>　いま働いている発明に、いちばん多い印です。色に近い発明が候補に出やすくなり、色に合わない発明の一部は縁遠くなります。縁遠い発明は、色が変わる、ほかの国から伝わる、時代の足踏みが続く、のどれかで作れるようになります。</p><p><b>時を進める</b>　食料が人口を上回れば人が増え、足りないと減ります。安定が尽きるか人が絶えると滅びます。</p><p><b>危機</b>　3手前に兆しが見えます。対応する印を増やして備えましょう。</p><p><b>大事業</b>　「世界」から着工。資材を注ぐと1手に1段ずつ進み、4段階で完成します。行動は使わず、効果がずっと続きます。</p>${s.w2?'<p><b>世界の一手</b>　1手に1回、「世界」で使えます。土地を拓く、対話する、盟約を結ぶ、従える、戦う。ほかの国も自分で発明し、争い、消えていきます。何もしない鎖国も、ひとつの道です。</p><p><b>対話</b>　手持ちの発明を見せます。相手の事情、気質、過去で結果が変わり、教えた技で相手は本当に強くなります。</p><p><b>交易と資源</b>　交易がひらくと、毎手の収入と、相手の土地の資源が自動で届きます。戦になると途絶えます。</p><p>戦に大敗しても滅びず、属国になって続き、独立を目指せます。</p>':'<p><b>世界</b>　政治のかたちを選び、出会った文明と交易や同盟ができます。</p><p><b>地図</b>　「世界」で、となりの土地を拓けます。</p>'}<p><b>道</b>　鉄器時代・中世・産業革命で、文明の道を1つ選びます。道ごとに強み・弱み・専用の発明があり、次の分かれ道で変えられます。</p><p><b>結末</b>　星の船のほかにも、いくつかの行き先があります。条件は近づくと「世界」に出ます。</p><p><b>予言</b>　先の時代の発明は、まず予言として見えます。同じ印の発明、知識、人口という基盤が整えば、2時代先まで先取りできます。待っていても、その時代に花開きます。</p>`+acts([['tips','はじめの案内をもう一度見る','alt'],['close','閉じる']]))}
/* 終わった文明の姿を、次の周で見比べられるように残す */
function keep(){if(s?.f3&&(s.won||s.over||s.ends?.length))meta.shape=F.shape(s)}
function start(relic,opt={}){keep();meta.runs++;s=F.fresh(opt.seed||(Math.random()*4e9)>>>0,relic,opt);if(opt.day)s.day=opt.day;fresh.clear();sel=[];mix=false;shown=null;res=null;msg='';msgBtns=[];moving=placing=null;queue=[];tab='craft';word=filter='';save();render();if(relic)toast(`「${relic}」を受け継いだ`)}

/* 前の時代のふりかえり */
function recap(w){const all=Object.values(N).filter(x=>x.era===w.e&&!x.ai&&!x.path&&!x.dip),got=all.filter(x=>s.own.includes(x.n)),h=(s.hist||[]).filter(d=>d[4]===w.e),a=h[0],b=h[h.length-1],good=s.log.filter(l=>l.e===w.e&&l.k==='good').length,bad=s.log.filter(l=>l.e===w.e&&l.k==='bad').length;
  return `<div class="recap"><h3>${E[w.e].n}のふりかえり</h3><div class="sum"><div>手数<b>${w.t}</b></div><div>発明<b>${got.length}/${all.length}</b></div><div>災い<b>${good+bad?`${good}勝${bad}敗`:'なし'}</b></div></div>${a&&b&&h.length>1?`<p class="sub">人口 ${num(F.people(a[1]))}人から${num(F.people(b[1]))}人へ。${got.length<all.length?'見逃した発明は、今からでも作れます。':'この時代の発明を、すべて見つけました。'}</p>`:''}</div>`}
/* 星の船のほかの結末に着いたとき */
function ended(n){meta.wins++;meta.best=9;const t=title();if(!meta.endings.includes(t))meta.endings.push(t);if(!meta.endings.includes(n))meta.endings.push(n);save();render();snd.era();endSheet(n)}
function turn(stay){
  if(busy||s.over)return;moving=placing=null;if(s.event!=null)return eventSheet();
  if(!stay&&F.gate(s).ok&&!(s.era===9&&s.won)&&!s.won2){
    const was={e:s.era,t:s.turn-s.eraTurn+(s.era?0:1)},x=F.advance(s);snd.era();
    if(x.win&&s.era===10){meta.wins2=(meta.wins2||0)+1;save();render();win2Sheet();return}
    if(x.win){if(s.day&&!(meta.daily[s.day]<=s.turn))meta.daily[s.day]=s.turn;meta.wins++;meta.best=9;const t=title();if(!meta.endings.includes(t))meta.endings.push(t);save();render();winSheet();return}
    x.got.forEach(n=>{fresh.add(n);meta.seen[n]=1});meta.best=Math.max(meta.best,s.era);save();render();
    const dr=x.drift,back=(dr?.back||[]).length,d=Math.round(x.diff),era=()=>sheet(`${pic('eras',s.era,'wide')}<h2>${E[s.era].n}</h2><p>${d>20?`史実より約${d}年早く、`:d<-20?`史実より約${-d}年遅れて、`:'ほぼ史実どおりに、'}新しい時代が始まった。</p><p>${s.board.length>(E[s.era-1]?.slots||0)?`内政の盤面が${s.board.length}枠に広がり、`:''}新しい発明が生まれるようになります。</p>${s.f3?`<p><b>${[,'軍を並べ、産業の重点を選べるようになった。','学術の重点研究と、軍の前列が開いた。','軍の中列と、制度の席が増えた。',,'軍の後列と、3つ目の制度の席が開いた。'][s.era]||''}</b></p>`:''}${dr?`<p><b>文明の色は〈${TN[F.hues(s)[0]?.[0]]||'まだ無い'}〉</b><br>${dr.got.length?`色に合わない発明${dr.got.length}つが縁遠くなった。`:''}${back?`縁遠かった${back}つに手が届くようになった。`:''}仕立てが${F.TAILOR}回できる。</p>`:''}${recap(was)}${x.caught?.length?`<p><b>時代が追いついた：${x.caught.map(esc).join('、')}</b><br>先取りの不利が消え、安定と知識が増えた。</p>`:''}${x.got.length?`<p><b>予言が花開いた</b></p><div class="grid">${x.got.map(n=>tok(n,{t:1,c:'pop'})).join('')}</div>${x.rest?`<p class="sub">残る予言${x.rest}つは、これから1手に1つずつ花開きます。</p>`:''}`:''}${s.era===1&&s.w2?`<p><b>はじまりの気風：${s.w2.origin}</b><br>${F.ORIGIN[s.w2.origin].d}<br>${F.ORIGIN[s.w2.origin].h}。この気風は、最後まで続きます。</p>`:''}`+acts([['close','歩き出す']]));if(F.pathDue(s)!=null)pathSheet(era);else era();return;
  }
  const ev=F.endTurn(s);ev.forEach(e=>{if(e.k==='bloom'){fresh.add(e.n);meta.seen[e.n]=1}});save();render();
  if(s.over){snd.bad();overSheet();return}
  const en=ev.find(e=>e.k==='end');if(en)return ended(en.n);
  const mt=ev.find(e=>e.k==='meet');if(mt){const i=s.civs.findIndex(c=>c.n===mt.c);show(()=>{snd.found();sheet(`${pic('civs',mt.c,'ic')}<h2>${mt.c}と出会った</h2><p>地平線の向こうに、知らない煙が上がっている。${s.civs[i].t}で知られる人々だ。</p><p>「世界」の画面から、贈り物や交易ができます。</p>`+acts([['civ:'+i,'話してみる'],['close','今は見送る','alt']]))})}
  if(ev.some(e=>e.k==='event')){show(eventSheet);if(s.w2)WU.after(ev);return}
  const wd=s.w2&&!ev.some(e=>e.c&&e.k!=='meet')&&WU.after(ev);
  const h=ev.filter(e=>e.c&&e.k!=='meet');if(wd&&!h.length)return;if(h.some(e=>e.k==='warn')){snd.bad();crisisSheet()}
  else if(h.length){h[0].k==='bad'?snd.bad():snd.found();sheet(`${pic('crises',h[0].c,'wide')}<h2>${h[0].c}</h2><p>${esc(h[0].t)}</p>`+acts([['close','続ける']]))}
  else{const o=ev.find(e=>e.t&&e.k!=='meet');if(o)toast(o.t);else if(!mt)tone(200,.1)}
  if(s.w2&&h.length)WU.after(ev);
}

/* 入力 */
const A={close:shut,katas:()=>katasSheet(),raise(i){const n=s.board[+i]?.n,r=F.raise(s,+i);if(r!=='ok')return toast(r==='mat'?'資材が足りません。':'この手では、もう増築できません。');snd.put();save();render();shut();toast(`「${n}」が${s.board[+i].l+1}段目になった`)},retry(){if(!F.retry(s))return toast('知識が足りません。');snd.found();save();render()},relief(){sheet(`<h2>暮らしを立て直す？</h2><p>新しいものを追う手を止め、畑を休ませ、祭りを開き直します。</p><div class="fx"><span class="minus">知識−${Math.floor(s.know/2)}</span><span class="plus">安定+18</span><span class="plus">食料+${Math.round(s.pop*1.5)}</span><span class="plus">停滞が16手ぶん和らぐ</span></div>`+acts([['rebuild','立て直す'],['close','まだ進む','alt']]))},rebuild(){if(!F.rebuild(s))return;snd.era();save();render();shut();toast('もう一度、歩き出そう')},prep(n){if(F.prepare(s,n)){snd.put();save();render();crisisSheet()}},way(v){const i=v.indexOf(':'),p=v.slice(0,i);if(F.setWay(s,p,v.slice(i+1))){snd.put();save();workSheet(`「${p}」の工法が決まった。`)}},tailors:()=>tailorsSheet(),tailor1:n=>tailorSheet(n),tailor(v){const k=v.lastIndexOf(':'),n=v.slice(0,k);if(!F.tailor(s,n,v.slice(k+1)))return;snd.found();save();render();shut();toast(`「${n}」の印は ${tags(n)}`)},path:()=>pathSheet(null),take(p){const n=F.takePath(s,p);if(!n)return;meta.paths[p]=(meta.paths[p]||0)+1;snd.era();save();render();const f=afterPath;afterPath=null;onClose=null;if(f)f();else shut();toast(`「${n}」を合成できるようになった`)},settle(i){const r=F.settle(s,+i);if(r==='ok'){snd.put();save();render();shut();toast(F.mapCells(s)[+i].f?`${F.mapCells(s)[+i].f}を手に入れた`:'新しい地を拓いた')}},proph:n=>prophSheet(n),early(n){const r=F.realize(s,n);if(!r)return prophSheet(n);const d=N[n];shut();tab='craft';shown=null;res=n;sel=[];fresh.add(n);meta.seen[n]=1;msg=(r.find?'時代より早く見つけた。':r.y>=100?`史実より約${r.y.toLocaleString()}年早い発明だ。`:'時代に先んじた発明だ。')+d.d;msgBtns=after1(n);snd.era();save();render()},ridl(n){if(F.buyRiddle(s,n)){save();render();snd.found();riddleSheet(n)}},clr(){sel=[];shown=null;res=null;msg='';msgBtns=[];mix=false;word='';$('#find').value='';render()},mix(){if(sel.length!==1)return;mix=true;msg=`「${sel[0]}」と混ぜる相手を、手持ちすべてから選べます。答えはAIが考え、試作を1回使います。`;msgBtns=[];render()},first(n){shut();tab='craft';sel=[];mix=false;pick(n)},slots:slotSheet,slot:i=>toSlot(+i),dailys:dailySheet,daily(){slots[cur]=s;let i=slots.findIndex(x=>!x);if(i<0)i=slots.findIndex(x=>x.over);if(i<0){toast('保存枠がいっぱいです。どれかを終えてから始められます。');return}save();cur=i;onClose=null;queue=[];shut();start(null,{...daily(),day:today()})},beyond(){shut();const g=F.beyond(s);if(!g)return;g.forEach(n=>{fresh.add(n);meta.seen[n]=1});snd.era();tab='craft';save();render();toast('星間時代が始まった')},tip(k){if(!meta.tips.includes(k))meta.tips.push(k);save();render()},tips(){meta.tips=[];save();shut();render();toast('案内をもう一度出します')},write:writeBook,copybook(){navigator.clipboard?.writeText(bookText).then(()=>toast('歴史書をコピーした'),()=>toast('コピーできませんでした'))},works:()=>workSheet(),work(p){const r=F.work(s,p);if(r==='ok'||r==='done'){r==='done'?snd.era():snd.put();save();render();workSheet(r==='done'?`「${p}」が完成した。${F.WORK[p].d}`:'')}else toast(r==='ap'?'この手はもう進めました。':'資材が足りません。')},think(){if(F.think(s)){snd.found();save();render()}},idea(){const w=F.swapIdea(s);if(w)put(w.i,w.n)},gov:govSheet,setgov(g){if(g===s.gov)return shut();if(F.setGov(s,g)){snd.era();save();render();shut();toast(`「${g}」が始まった`)}},
 civ:i=>civSheet(+i),deal(v){const [i,k]=v.split(':'),r=F.deal(s,s.civs[i],k);if(!r)return;if(r.learn&&s.own.includes(r.learn)){fresh.add(r.learn);meta.seen[r.learn]=1}k==='demand'?snd.bad():snd.found();save();render();civSheet(+i,r.r)},
 evt(i){const e=F.EV[s.event][0],r=F.choose(s,+i);if(!r)return;snd.put();if(r.learnt){fresh.add(r.learnt);meta.seen[r.learnt]=1}save();render();sheet(`<h2>${e}</h2><p>${r.r}</p>${r.learnt?`<p><b>「${esc(r.learnt)}」を学んだ。</b></p>`:''}`+acts([['close','時は流れる']]))},ach:achSheet,nw(n){nw.world=n;newSheet()},nd(n){nw.diff=n;newSheet()},begin(){const o={...nw};onClose=null;queue=[];shut();nw.relic=null;start(o.relic,{world:o.world,diff:o.diff})},
 copy(){navigator.clipboard?.writeText(copyText()).then(()=>toast('年表をコピーした'),()=>toast('コピーできませんでした'))},
 ann:()=>sheet(`<h2>${s.world}の歴史</h2>${annals()}`+acts([...(AI.has()&&s.log.length>20?[['write','AIに歴史書を書いてもらう']]:[]),['copy','年表をコピーする','alt'],['close','閉じる','alt']]),s?.over?()=>overSheet():null),help,hint:()=>hintSheet(),
 buy(){const h=F.buyHint(s);if(h){save();render();snd.found();hintSheet(h)}},snd(){meta.sound=!meta.sound;save();menu()},auto(){meta.auto=!meta.auto;save();menu()},
 ask:()=>sheet(`<h2>最初から始めますか？</h2><p>今の文明は失われます。見つけた発明の記録とAIの発明は残ります。</p>`+acts([['new','新しい文明を始める'],['close','やめる','alt']])),
 new(){onClose=null;queue=[];nw.relic=null;newSheet()},cont(){shut();toast('文明は続いていく')},ai(){if(last&&!busy)askAI(...last)},
 put(n){shut();placing=n;tab='board';sub='内政';render()},info:n=>info(n),swap:i=>picker(+i),move(i){shut();moving=+i;render()},rm(i){F.remove(s,+i);shut();save();render()},
 rep(i){const n=placing;shut();if(!put(+i,n)){placing=null;render()}},fuse(r){shut();tab='craft';last=r.split('+');mix=false;fuse(...last,true)}};
document.addEventListener('click',e=>{
  const rg=e.target.closest('.map2 [data-r]');if(rg)return WU.cell(+rg.dataset.r);
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.act){const [k,...v]=d.act.split(':');A[k]?.(v.join(':'));return}
  if(b.id==='turn')return turn();if(b.id==='stay')return turn(true);if(b.id==='menuBtn')return menu();if(b.id==='goal')return goalAct?.();
  if(d.tab)return go(d.tab);
  if(d.f!==undefined){filter=d.f;s.aim=d.f[0]==='@'?d.f.slice(1):null;drawInv();craft();return}
  if(d.pf!==undefined){pf=d.pf;return picker(ps)}
  if(d.put){if(put(ps,d.put))shut();return}
  if(d.m!==undefined)return cellSheet(+d.m);if(d.q)return riddleSheet(d.q);if(d.p)return prophSheet(d.p);
  if(d.relic){onClose=null;queue=[];return newSheet(d.n)}
  if(d.want){shut();placing=d.n;tab='board';sub='内政';return render()}
  if(d.i!==undefined)return slot(+d.i);
  if(d.s!==undefined){if(d.n)info(d.n);else if(sel.length)A.clr();return}
  if(d.n){if(b.closest('#inv'))pick(d.n);else if(b.closest('#v-book'))info(d.n)}
});
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('.tok'))e.preventDefault()});

const WU=globalThis.FSWORLD({get s(){return s},seek(z){filter='@'+z;s.aim=z;sel=[];mix=false;word='';go('craft');toast(`${F.SLOT[z]}に使えるものが生まれる駒`);const e=$('#filt .on');e?.scrollIntoView({block:'nearest',inline:'center'});$('#inv .tok')?.scrollIntoView({block:'center'})},uic,ZI,esc,num,acts,sheet,tok,pic,yr,TN,toast,shut,save,render,snd,show,fresh(n){if(n){fresh.add(n);meta.seen[n]=1}},end:ended});Object.assign(A,WU.A);
const FU=globalThis.FSFIELD({get s(){return s},esc,num,acts,sheet,tok,dT,TN,ST,uic,KI,ZI,toast,shut,save,render,snd,govFx:fxTxt,kataCheck:()=>kataCheck(),known:n=>!!meta.kata?.[n],field(f){sub=f;go('board')}});Object.assign(A,FU.A,{field(f){sub=f;moving=placing=null;render();$('#v-board').scrollTop=0}});globalThis.FSDUEL=FU.duel;
/* 起動 */
let local=null;try{local=JSON.parse(localStorage.getItem(LS))}catch{}
if(!unpack(local))start();else{s.seed0??=1;render()}
if(s.over)overSheet();
AI.ready.then(()=>render());
const born=local?.at||0;
/* 別の端末の続きを受け取る。この端末でまだ何もしていなければ、そのまま引き継ぐ。
   両方に進みがあれば、消さずに空いている保存枠へ入れる */
let tries=0;
async function sync(){
  const d=await AI.pull();if(!d){if(tries++<3)setTimeout(sync,20000);return}
  if(!d.s||d.at<=born){save();return}
  const idle=s.turn===(local?.s?.turn||1)&&s.own.length===(local?.s?.own?.length||6)&&cur===(local?.cur||0);
  if(idle){clearTimeout(pushT);shut();unpack(d);try{localStorage.setItem(LS,JSON.stringify(d))}catch{}fresh.clear();render();if(s.over)overSheet();else toast('続きから始めます');return}
  slots[cur]=s;const mine=new Set(slots.filter(Boolean).map(x=>x.seed0)),far=[d.s,...(d.slots||[])].filter(x=>x&&!mine.has(x.seed0));
  for(const x of far){const k=slots.findIndex(y=>!y);if(k>=0){const here=s;s=x;fix();slots[k]=s;s=here}}
  for(const k of ['ach','endings','tips'])meta[k]=[...new Set([...(meta[k]||[]),...(d.meta?.[k]||[])])];meta.seen={...d.meta?.seen,...meta.seen};
  save();if(far.length)toast('別の端末の文明を保存枠に入れました');
}
sync();
globalThis.FSUI={get s(){return s},render,fill};
})();
