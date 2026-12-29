/* AI合成と、別の端末でも続きを遊べる保存。claude.ai 上でだけ働き、無ければ静かに休む */
(()=>{
const F=globalThis.FS,ERA=globalThis.FS_ERAS;
let sample=null,db=null,uid=null,off=false;
const use=async n=>{try{return await globalThis.claude?.use?.(n)||null}catch{return null}};
const ready=(async()=>{sample=await use('sample')})();
const CATS='自技生社文',TAGS='食水火工商学信兵医動',MAIN={食料:'food',資材:'mat',知識:'know',安定:'stab',環境:'env'};
const clean=(v,n)=>String(v??'').replace(/[\s<>&"'|+/\\]/g,'').slice(0,n);
/* AIの返事を、決められた型と上限に収める */
function check(x){
  const n=clean(x?.name,10),k=[...clean(x?.kanji,4)][0]||'？';if(!n)return null;
  const era=Math.max(0,Math.min(10,Math.round(+x.era)||0));
  const tags=[...new Set((Array.isArray(x.tags)?x.tags:[]).map(t=>clean(t,1)).filter(t=>t&&TAGS.includes(t)))].slice(0,2);
  const m=MAIN[x.strong]||'know',w=MAIN[x.weak],fx={[m]:{food:6,mat:6,know:6,stab:7,env:7}[m]};
  if(w&&w!==m)fx[w]={food:-1,mat:-1,know:-1,stab:-3,env:-4}[w];
  return {n,k,era,cat:x.category&&CATS.includes(x.category)?x.category:'文',tags,fx,d:String(x.desc??'').slice(0,60)};
}
async function invent(a,b,era){
  await ready;if(!sample||off)throw {code:'none'};
  const say=n=>{const x=F.N[n];return `${n}（${ERA[x.era].n}、${x.d}）`};
  const v=await sample.json(`あなたは文明発展ゲーム「FROM STONE」の合成係です。2つを組み合わせて生まれるものを1つ決めてください。
A: ${say(a)}
B: ${say(b)}
今の時代: ${era} ${ERA[era].n}
時代の番号: ${ERA.map((e,i)=>i+'='+e.n).join(' ')}
既にある名前: ${Object.keys(F.N).join('、')}

決まり:
- 実在する発明、産物、制度、文化、職業、自然現象から選ぶ。史実や理屈で両方とつながること。
- 既にある名前と同じ意味になるなら、その名前をそのまま name に書く。
- era は史実でそれが広まった時代の番号。
- 実在の個人名、商品名、作品の登場人物は使わない。
- どうしても結びつかないときだけ {"none":true} を返す。
JSONだけを返す:
{"name":"10文字以内","kanji":"それを表す漢字1文字","era":0から10,"category":"自|技|生|社|文 のどれか","tags":["食水火工商学信兵医動 から1〜2文字"],"strong":"食料|資材|知識|安定|環境 のどれか","weak":"同じ選択肢から弱点を1つ、無ければ空","desc":"30文字以内の、情景が浮かぶ一文"}`);
  if(!v||v.none)return null;
  const x=check(v);if(!x||x.n===a||x.n===b)return null;return x;
}
/* 年表から歴史書を書く */
async function history(s,title,onText){
  await ready;if(!sample||off)throw {code:'none'};
  const L=s.log.filter(l=>l.k!=='inv').map(l=>`${Math.round(l.y)}年 ${l.t}`).slice(-90).join('\n');
  const r=await sample(`あなたは架空の文明の歴史家です。次の記録だけをもとに、500字ほどの短い歴史書を日本語で書いてください。
文明の呼び名: ${title} / 大地: ${s.world} / 今の政治: ${s.gov} / 大事業: ${(s.works||[]).join('、')||'なし'}
記録（負の年は紀元前）:
${L}

決まり: 記録にない出来事や国名を足さない。見出しや箇条書きは使わず、3〜5段落の文章にする。大げさな言葉より、具体的な場面を書く。最後の一文は静かに終える。本文だけを返す。`,{onText:({text})=>onText(text)});
  return r.text;
}
/* 保存の同期。1度に1つだけ書く */
let busy=false,next=null,safe=false; /* safe=保存先を一度読めた。読めるまでは決して書かない */
async function push(data){
  if(!db||!uid||!safe)return;next=JSON.stringify(data);if(busy)return;busy=true;
  while(next){const t=next;next=null;try{await db.doc(`data/users/${uid}/save`).set({json:t,at:data.at})}catch{break}}
  busy=false;
}
async function pull(){
  try{const u=await use('user');db=await use('db');if(!u||!db)return null;uid=await u.id();if(!uid)return null;
    const s=await db.doc(`data/users/${uid}/save`).get();if(!s.exists&&s.metadata?.fromCache)return null;const d=s.exists?JSON.parse(s.data().json):null;safe=true;return d}catch{return null}
}
globalThis.FSAI={ready,has:()=>!!sample&&!off,invent,history,check,push,pull,stop(){off=true}};
})();
