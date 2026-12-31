/* 選んだことが返ってくる出来事（v3.4）の検査。 node tests/events.js */
const {play,F}=require('./nations.js');const {N,E}=F,assert=require('assert');let n=0;const names=new Set();
for(const e of F.EV){assert(!names.has(e[0]),'題が重なる '+e[0]);names.add(e[0]);if(e[3][0]!=='#')continue;n++;const t=e[3].slice(1),k=['制度','重点','研究','型','姿'].find(x=>t.startsWith(x)),v=t.slice(k.length);assert(k,e[0]);
 assert({制度:()=>F.LAW[v],重点:()=>F.LINES.産業[v],研究:()=>F.LINES.学術[v]!=null,型:()=>F.KATA[v],姿:()=>F.KINDS.includes(v)}[k](),'名前が無い '+e[3]);
 const s=F.fresh(7);s.era=Math.max(e[1],5);if(s.era>e[2])s.era=e[2];s.turn=s.eraTurn=40;s.own=Object.keys(N).filter(x=>N[x].era<=s.era);s.board=Array(E[s.era].slots).fill(null);assert(!F.evNeed(s,e[3])||k==='姿',e[0]);
 if(k==='制度'){s.f3.law=[{n:v,t:1}]}else if(k==='重点'){s.f3.i=[v];s.f3.it=1}else if(k==='研究'){s.f3.a=v;s.f3.at=1}else if(k==='型')F.KATA[v].l.slice(0,F.KATA[v].k).forEach((x,i)=>s.board[i]={n:x,t:0,c:1});else{F.shape=()=>F.KINDS.map(f=>f===v?9:1)}
 assert(F.evNeed(s,e[3]),'起きない '+e[0]);const i=F.EV.indexOf(e);s.event=i;s.food=s.mat=s.know=9e4;for(const c of F.choices(s))assert(c.ok&&c.r.length>4);assert(F.choose(s,0).r)}
console.log('選択の返り',n,'種 OK　出来事ぜんたい',F.EV.length);
