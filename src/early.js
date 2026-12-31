/* 時代の先取り。基盤が整っていれば、先の時代の発明をいま実現できる。
   s.sealed=見えている予言  s.early=先取りして、まだ時代が追いついていない発明 */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X;
const MAX=3,FAR=2,NO=['星の船','新しい大地'],CN={自:'自然',技:'技術',生:'生業',社:'社会',文:'文化'};
const ahead=s=>Object.keys(s.early||{}).filter(n=>N[n]&&N[n].era>s.era);
const linked=(s,n)=>!!s.sealed[n]||N[n].rec.some(r=>r.every(x=>s.own.includes(x)));
/* 予言 n をいま実現できるか。why=そもそも対象外の理由、L=基盤の一覧 */
F.earlyCheck=(s,n)=>{
  const x=N[n],gap=x.era-s.era,out={n,gap,L:[],ok:false,know:0,find:false};
  if(gap<=0)return {...out,why:'時代が追いついた。まもなく花開く。'};
  if(NO.includes(n))return {...out,why:'この発明だけは、その時代を待たなければならない。'};
  if(X.locked(s,n))return {...out,why:'この世界では、まだ材料が見当たらない。'};
  if(gap>FAR)return {...out,why:`${gap}時代も先の発明だ。先取りできるのは${FAR}時代先まで。`};
  /* 自然のものは発明ではなく発見なので、1時代先なら土台も知識も要らない */
  out.find=x.cat==='自'&&gap===1;
  const L=out.L,pop=Math.ceil(E[s.era].pop*.7);
  L.push({t:'材料のつながり',v:'',ok:linked(s,n)});
  if(!out.find){
    const near=(F.active?.(s)||s.board).filter(c=>c&&(c.w??1)>=.15&&c.n!==n&&(x.tags.length?N[c.n].tags.some(t=>x.tags.includes(t)):N[c.n].cat===x.cat)).length,need=gap===1?2:4;
    out.know=Math.round((gap===1?(s.era?45:20):(s.era?95:45))*SC[s.era]*(s.w2?.75:1));
    L.push({t:'技の土台',tags:x.tags,cat:x.tags.length?'':CN[x.cat],v:`${Math.min(near,need)}/${need}`,ok:near>=need,lack:need-near});
    L.push({t:'知識',v:`${Math.floor(s.know)}/${out.know}`,ok:s.know>=out.know,lack:Math.ceil(out.know-s.know)});
    L.push({t:'先取りの余地',v:`${ahead(s).length}/${MAX}`,ok:ahead(s).length<MAX});
  }
  L.push({t:'社会の規模',v:`${Math.floor(s.pop)}/${pop}`,ok:s.pop>=pop});
  out.ok=L.every(l=>l.ok);return out;
};
/* 実現する。知識を払い、史実より何年早いかを返す */
F.realize=(s,n)=>{
  if(!N[n]||s.over||s.own.includes(n)||N[n].era<=s.era)return null;const e=F.earlyCheck(s,n);if(!e.ok)return null;
  const y=Math.max(0,Math.round((E[N[n].era].y-s.year)/10)*10);
  s.own.push(n);delete s.sealed[n];delete s.hints[n];
  if(!e.find){s.know-=e.know;(s.early??={})[n]=1;s.earlyN=(s.earlyN||0)+1;s.earlyY=Math.max(s.earlyY||0,y)}
  F.note(s,e.find?`早くも「${n}」が見つかる。`:`史実より${y>=100?'約'+y.toLocaleString()+'年':''}早く、「${n}」が生まれる。`,'early');
  return {y,find:e.find};
};
F.ready=s=>Object.keys(s.sealed).filter(n=>N[n]&&F.earlyCheck(s,n).ok);
F.ahead=ahead;
/* 時代が追いついた。不利が消え、小さな褒美が出る */
F.catchUp=s=>{const l=Object.keys(s.early||{}).filter(n=>N[n]&&N[n].era<=s.era);for(const n of l){delete s.early[n];s.stab=Math.min(100,s.stab+4);s.know+=8*SC[s.era]}return l};
const rates=X.rates,mig=X.migrate;
X.rates=(s,t)=>{const l={...rates(s,t)};l.stab=(l.stab||0)-3*ahead(s).length;return l};
X.migrate=s=>{mig(s);s.early??={}};
F.ACH.push(['時代の先駆け','発明を1つ先取りする',s=>s.earlyN>=1],['千年の先回り','史実より1000年以上早く、発明を先取りする',s=>s.earlyY>=1000]);
})();
