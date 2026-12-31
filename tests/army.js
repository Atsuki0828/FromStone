/* 軍事の盤面（v3.0）の検査。 node tests/army.js 回数 */
const {play,F,V,av,pct}=require('./nations.js');const {N,E}=F,A3=F.army3,assert=require('assert'),RUNS=+process.argv[2]||20,cp=s=>JSON.parse(JSON.stringify(s));
const kit=e=>new Set(Object.keys(F.GEAR).filter(n=>N[n].era<=e&&!N[n].dip&&!N[n].path));
/* --- 規則 --- */
{const c={T:['平原','平原','平原'],sea:false,def:false,era:4},g=(...l)=>[...l,...Array(9-l.length).fill(null)],r=(a,b,x={})=>A3.clash({g:a,st:'守る'},{g:b,st:'守る'},{...c,...x});
 assert(r(g('槍'),g('騎馬'))[0]>1.05,'槍は、時代が離れていても騎馬に勝つ');assert(r(g('騎馬'),g('弓'))[0]>1.1);assert(r(g('弓'),g('槍'))[0]>1.1);assert(r(g('鉄の剣'),g('石斧'))[0]<1.2,'新しいだけでは大差にならない');
 const a=g('鉄の剣','騎馬','弩','城壁','盾の陣','柵','犬','軍隊','太鼓'),b=g('弩','鉄の剣','騎馬','城壁','盾の陣','柵','犬','軍隊','太鼓');r(a,b,{era:5}).forEach((x,i)=>assert(Number.isFinite(x)&&x>0));const p=r(a,b,{era:5}),q=r(b,a,{era:5,def:true});p.forEach((x,i)=>assert(Math.abs(x*q[i]-1)<1e-9,'双方から見て同じ'));
 for(let e=1;e<=10;e++){const k=A3.plain(kit(e),e);assert(k.filter(Boolean).length===new Set(k.filter(Boolean)).size,'重複なし');k.forEach((n,i)=>assert(!n||F.armyOpen(null,i,e)))}
 const s=play(2,'開拓',{max:24}),w=s.w2,k=V.alive(w).find(k=>w.na[k].met);w.wars=[];s.era=4;s.own=[...new Set([...s.own,'槍','弓','柵','城壁','騎馬','犬','軍隊','荷車'])];F.autoArmy(s);
 assert(F.troops(s).length>=4);F.move3(s,0,'槍');F.move3(s,1,'騎馬');assert(F.army(s).g[0]==='槍'&&F.army(s).g[1]==='騎馬','戦の前は自由');assert(!F.move3(s,0,'城壁'),'用途が違う');assert(!F.move3(s,0,'戦車'));const g0=F.army(s).g;F.move3(s,0,'騎馬');assert(F.army(s).g[0]==='騎馬'&&F.army(s).g[1]==='槍','入れ替え');assert(new Set(F.troops(s)).size===F.troops(s).length);
 V.war(s,k,0,'');assert(F.move3(s,2,'弓')||F.army(s).g[2]==='弓');F.army(s).at=s.turn;assert(!F.move3(s,1,'弓'),'戦の間は1手に1か所');s.turn++;assert(F.setForm(s,'包む')&&!F.setForm(s,'突破'));s.turn++;const b0=[...F.army(s).g];F.staffMove(s,k);assert(b0.filter((n,i)=>n!==F.army(s).g[i]).length<=2);
 for(const i of V.alive(w))for(const n of F.foeArmy(s,i).g)assert(!n||V.has(w.na[i]).has(n),'持たない装備');console.log('規則 OK')}
/* --- 同じ状況で、並べ方だけを変えて戦う --- */
const best=(s,k)=>{const m=A3.moves(A3.kit(s),F.army(s).g,s.era);let b=null;const v0=F.outlook3(s,k).p;for(const x of m){const v=F.outlook3(s,k,false,x.g).p;if(v>v0+.01&&(!b||v>b.v))b={v,x}}if(b){F.army(s).g=b.x.g;F.army(s).at=s.turn}};
const P={強い順のまま:{},始めに構えて使い回す:{form:1},参謀に任せる:{form:1,mv:(s,k)=>F.staffMove(s,k)},自分で毎手1か所:{form:1,mv:best}},T={};let n=0,ov=0,all=0;
for(let i=1;i<=RUNS*3;i++){const s0=play(i,'開拓',{max:18+i%30}),w0=s0.w2;if(s0.over||w0.lord!=null||s0.era<2)continue;w0.wars=[];const k=V.alive(w0).filter(k=>w0.na[k].met&&V.adj(s0,0).has(k)&&w0.na[k].era>=1).sort((a,b)=>Math.abs(1-V.power(s0,a)/V.power(s0,0))-Math.abs(1-V.power(s0,b)/V.power(s0,0)))[0];if(!k)continue;n++;
 /* 国力をそろえる：並べ方の差だけを見る */
 w0.na[k].era=s0.era;w0.na[k].ar=null;const pw=V.power;for(const q in P){const s=cp(s0),w=s.w2;w.na[k].t=-20;for(const c of w.na)c.ally=false;w.na[k].vig*=Math.max(.2,pw(s,0)*1.0/pw(s,k));
  if(P[q].form){const f=Object.keys(F.FORM).map(st=>[st,F.outlook3(s,k,false,F.formPlan(s,st,k).g,st).p]).sort((a,b)=>b[1]-a[1])[0][0];F.setForm(s,f,k);F.army(s).au=false}
  if(i%2)V.war(s,k,0,'国境を広げる');else V.war(s,0,k,'国境を広げる');let t=0,up=0;const l=V.cellsOf(w,0).length;while(V.warOf(w,0,k)&&t<6&&!s.over){P[q].mv?.(s,k);const x=V.warOf(w,0,k);s.crisis=null;s.w2.req=null;const g=w.na[k].vig;w.na[k].vig*=pw(s,0)/pw(s,k);F.endTurn(s);w.na[k].vig=g;s.event=null;t++;if(x.rep?.win)up++;if(x.rep){all++;if(!x.rep.sure)ov++}}
  if(t)(T[q]??=[]).push({up:up/t,l:V.cellsOf(w,0).length-l,p:s.pop})}}
console.log('戦',n);for(const q in T)console.log(q.padEnd(10,'　'),'勝った手',Math.round(av(T[q].map(x=>x.up))*100)+'%','土地',av(T[q].map(x=>x.l)).toFixed(2));console.log('偶然で逆になった戦い',Math.round(ov/all*100)+'%');
/* 画面の見込みが、実際の勝ち負けと合っているか */
{const B={};for(let i=1;i<=RUNS*2;i++){const s0=play(i,['開拓','鎖国'][i%2],{max:18+i%30,diff:'過酷'});if(s0.over||s0.era<2||s0.w2.lord!=null)continue;s0.w2.wars=[];for(const k of V.alive(s0.w2).filter(k=>s0.w2.na[k].met).slice(0,3)){const s=cp(s0);if(i%4<2)V.war(s,k,0,'');else V.war(s,0,k,'');const x=V.warOf(s.w2,0,k),p=F.outlook3(s,k,x.a===0).p,b=p>.6?'有利':p>.42?'五分':'不利';s.w2.req=null;s.crisis=null;F.endTurn(s);if(x.rep)(B[b]??=[]).push(x.rep.win?1:0)}}
console.log('見込みと勝ち',Object.entries(B).map(([b,l])=>`${b} ${l.length}回 ${Math.round(av(l)*100)}%`).join('　'));if(B.有利?.length>8&&B.不利?.length>8)assert(av(B.有利)>av(B.不利)+.25,'見込みが合っていない')}
