/* 机上の戦（v3.3）。決まった手数で2列を取る、詰め問題。戦をしなくても、並べ方を考えられる。
   手持ちの装備から問題を作り、必ず解けることを確かめてから出す。
   s.f3.dr={no:通し番号, e:時代, th:題, T:[3], f:{g,st}, g0:始めの並び, g:今の並び, left:残り, max, ok:解いた手, at:出た手}  s.f3.sk=軍の腕前 */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X,G=F.GEAR,A3=F.army3,Z=['w','g','s'];
const EVERY=3,TOP=8,UP=.015;
/* 題：相手の好む戦い方と守り。n 名前 d ひとこと */
const THEME=[
 {n:'馬の波',w:['機動'],g:['盾','鎧'],T:['平原','平原','流域'],d:'地平線が、少しずつ太くなっていく。'},
 {n:'矢の雨',w:['射撃'],g:['柵','塔'],T:['丘陵','森林','丘陵'],d:'丘の上で、弦の音がそろう。'},
 {n:'石の壁',w:['白兵','射撃'],g:['城壁'],T:['山脈','丘陵','平原'],d:'門は閉じたまま、煙だけが上がっている。'},
 {n:'まっすぐな列',w:['白兵'],g:['盾','鎧'],T:['平原','平原','平原'],d:'太鼓に合わせて、同じ歩幅で近づいてくる。'},
 {n:'崩す道具',w:['攻城','白兵'],g:['柵','塹壕'],T:['平原','丘陵','流域'],d:'遠くで、車輪がきしんでいる。'},
 {n:'まだらの軍',w:null,g:null,T:['森林','平原','丘陵'],d:'旗の色が、列ごとに違う。'},
 {n:'鉄の車',w:['装甲','機動'],g:['塹壕','対空'],T:['平原','砂漠','平原'],d:'地面の震えが、椅子の脚から伝わってくる。',e:8},
 {n:'空の影',w:['空','射撃'],g:['対空','城壁'],T:['平原','丘陵','砂漠'],d:'見上げると、もう影が通り過ぎたあとだった。',e:8}];
const roll=(s,...k)=>F.h32(s.seed0||1,'机上',...k);
const pool=(H,z,e)=>[...H].filter(n=>G[n]?.[z]&&!['海','沿岸'].includes(G[n][z].k)&&N[n].era<=e);
const ctx=d=>({T:d.T,sea:false,def:false,era:d.e});
const lanes=(d,g=d.g)=>A3.clash({g,st:'守る',x:9},{...d.f,x:9},ctx(d)).map(x=>x>1);
const won=(d,g)=>lanes(d,g).filter(Boolean).length>=2;
F.drillLanes=d=>A3.clash({g:d.g,st:'守る',x:9},{...d.f,x:9},ctx(d));
/* 何手で解けるか。浅いところは総当たり、その先は見込みのよいものだけを追う */
function solve(d,H,max){let L=[d.g0],seen=new Set([d.g0.join()]);if(won(d,d.g0))return 0;
  for(let k=1;k<=max;k++){const nx=[];for(const g of L)for(const m of A3.moves(H,g,d.e)){if(m.n===null)continue;const id=m.g.join();if(seen.has(id))continue;seen.add(id);if(won(d,m.g))return k;nx.push([A3.chance(A3.clash({g:m.g,st:'守る',x:9},{...d.f,x:9},ctx(d))),m.g])}
    L=nx.sort((a,b)=>b[0]-a[0]).slice(0,k===1?40:14).map(x=>x[1])}return null}
function make(s,no){const e=s.era,H=A3.kit(s),W=pool(H,'w',e);if(e<2||W.length<4)return null;const all=Object.keys(G).filter(n=>!N[n].dip&&!N[n].path&&N[n].era<=e&&N[n].era>=e-4);
  const max=e<4?2:3;let keep=null;
  for(let t=0;t<26;t++){const r=(...k)=>roll(s,no,t,...k),L=THEME.filter(x=>e>=(x.e||2)),th=L[Math.floor(r('題')*L.length)],pick=(z,ks,l)=>{const p=all.filter(n=>G[n][z]&&!['海','沿岸'].includes(G[n][z].k)),q=ks?p.filter(n=>ks.includes(G[n][z].k)):p,o=(q.length>=3?q:[...q,...p]).sort((a,b)=>r(z,a)-r(z,b));return [...new Set(o)].slice(0,3)};
    const f=[pick('w',th.w),pick('g',th.g),pick('s',null)],fg=[0,1,2,3,4,5,6,7,8].map(i=>F.armyOpen(s,i,e)?f[Math.floor(i/3)][i%3]||null:null);
    const mine=['w','g','s'].map(z=>pool(H,z,e).sort((a,b)=>r('己',z,a)-r('己',z,b))),g0=[0,1,2,3,4,5,6,7,8].map(i=>F.armyOpen(s,i,e)?mine[Math.floor(i/3)][i%3]||null:null);
    const d={no,e,th:th.n,T:[...th.T].sort((a,b)=>r('地',a)-r('地',b)),f:{g:fg,st:'守る'},g0,g:[...g0],left:max,max,at:s.turn};if(lanes(d).filter(Boolean).length>=2)continue;const k=solve(d,H,max);if(!k)continue;d.k=k;d.left=d.max=k;if(k>=2)return d;keep??=d}
  return keep}
/* いまの問題。解いてから3手たつか、時代が変わると新しくなる */
F.drill=s=>{const q=s.f3;if(!q||s.over||s.era<2)return null;const d=q.dr;if(d&&d.e===s.era&&!(d.ok&&s.turn-d.ok>=EVERY))return d;const no=(q.dn||0)+1,n=make(s,no);if(!n)return d||null;q.dn=no;q.dr=n;return n};
F.drillTheme=d=>THEME.find(t=>t.n===d.th);
F.drillMove=(s,i,n)=>{const d=F.drill(s);if(!d||d.ok||d.left<=0||!n||!s.own.includes(n)||!G[n]?.[Z[Math.floor(i/3)]]||!F.armyOpen(s,i,d.e))return null;const j=d.g.indexOf(n);if(j===i||j>=0&&Math.floor(j/3)!==Math.floor(i/3))return null;const g=[...d.g];if(j>=0)[g[i],g[j]]=[g[j],g[i]];else g[i]=n;d.g=g;d.left--;
  if(!won(d))return {ok:false,left:d.left};d.ok=s.turn;const know=Math.round(9*SC[s.era]*(1+.12*s.era)*d.k);s.know+=know;s.f3.sk=(s.f3.sk||0)+1;const w=s.w2;if(w)w.pres=(w.pres||0)+.5;return {ok:true,know,up:s.f3.sk<=TOP}};
F.drillReset=s=>{const d=F.drill(s);if(!d||d.ok)return false;d.g=[...d.g0];d.left=d.max;return true};
/* 腕前：1問ごとに軍の強さ+1.5%（8問まで） */
F.skill=s=>UP*Math.min(TOP,s.f3?.sk||0);
const sum=F.lawSum;F.lawSum=(s,k)=>sum(s,k)+(k==='army'?F.skill(s):0);
F.ACH.push(['机上の名将','机上の戦を8問解く',s=>(s.f3?.sk||0)>=8]);
F.drillSolve=solve;F.drillWon=won;
})();
