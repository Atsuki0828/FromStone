/* もしもの世界・難易度・記録（実績）。world.js の割り込みに重ねる */
(()=>{
const F=globalThis.FS,{N,E}=F,X=F.X;
/* tag=印の強化  stat=収入の倍率  lvl=水準  cr=危機の起こりやすさ  lock=[発明,手に入る時代] meet=出会う時代 */
const WORLD={
 大河のほとり:{d:'水と土に恵まれた、はじまりの土地。',h:'特別な条件はありません。'},
 絶海の島々:{d:'どちらを向いても、水平線。',h:'〈水〉が3割強い。資材は1割少なく、他文明との出会いが遅い。',tag:{水:.3},stat:{mat:-.1},meet:[2,3,5]},
 鉄なき大地:{d:'山をどれだけ掘っても、赤い石が出てこない。',h:'鉄鉱石は中世まで見つからない。他文明から学べば早く手に入る。〈学〉と〈商〉が15%強い。',tag:{学:.15,商:.15},lock:['鉄鉱石',5]},
 獣なき大地:{d:'森は静かで、足跡ひとつない。',h:'獣は古代帝国まで現れず、牧畜や馬が遅れる。〈食〉が2割強い。',tag:{食:.2},lock:['獣',4]},
 凍てつく大地:{d:'夏は、ひと月しか続かない。',h:'食料が12%少なく、寒波が多い。〈火〉が35%強い。',tag:{火:.35},stat:{food:-.12},cr:{寒波:3,干ばつ:.3}},
 火の山の島:{d:'地面はあたたかく、ときどき唸る。',h:'資材が3割多い。環境が下がりやすく、土砂崩れが多い。',stat:{mat:.3},lvl:{env:-9},cr:{土砂崩れ:3}},
 群雄の平原:{d:'どの丘にも、誰かの旗が立っている。',h:'早くから3つの文明と隣り合い、みな警戒している。〈兵〉が25%強い。',tag:{兵:.25},cr:{襲来:2.5},meet:[1,1,1],rel:-22}};
const DIFF={穏やか:{need:.7,eat:.92,stab:5,calm:22,h:'危機がやわらぎ、食料に余裕がある。'},標準:{need:1.1,eat:1,stab:-1,calm:15,h:'備えれば乗り越えられる。'},過酷:{need:1.75,eat:1.1,stab:-7,calm:12,h:'危機が重く、不満もたまりやすい。停滞すれば滅びに近づく。'}};
const W=s=>WORLD[s.world]||WORLD.大河のほとり,D=s=>DIFF[s.diff]||DIFF.標準;
const old={init:X.init,mult:X.mult,rates:X.rates};
X.init=s=>{s.world??='大河のほとり';s.diff??='標準';old.init(s);const w=W(s);s.civs.forEach((c,i)=>{if(w.meet)c.meet=w.meet[i];if(w.rel)c.rel+=w.rel});s.hist=[]};
X.mult=(s,n)=>{let m=old.mult(s,n);const t=W(s).tag;if(t)for(const g of N[n].tags)m+=t[g]||0;return m};
X.rates=(s,t)=>{const l={...old.rates(s,t)},w=W(s);for(const k in w.stat||{})t[k]*=1+w.stat[k];l.stab=(l.stab||0)+(w.lvl?.stab||0)+D(s).stab;l.env=(l.env||0)+(w.lvl?.env||0);return l};
X.eat=s=>D(s).eat;X.need=s=>D(s).need;X.calm=s=>D(s).calm;X.weight=(s,n)=>W(s).cr?.[n]??1;
X.locked=(s,n)=>{const l=W(s).lock;return l&&l[0]===n&&s.era<l[1]?l[1]:0};

/* 記録。各手の終わりと時代の変わり目に確かめる */
const on=(s,n)=>s.board.some(c=>c&&c.n===n),cnt=(s,t)=>s.board.filter(c=>c&&N[c.n].tags.includes(t)).length;
const ACH=[
['火を囲む','焚き火を発明する',s=>s.own.includes('焚き火')],
['百の知恵','1つの文明で100の発明を見つける',s=>s.own.length>=106],
['二百の知恵','1つの文明で200の発明を見つける',s=>s.own.length>=206],
['星に届く手','星の船を打ち上げる',s=>s.won],
['早足の文明','史実より20年以上早く星へ旅立つ',s=>s.won&&s.winYear<=1980],
['七十手の旅','70手以内に星へ旅立つ',s=>s.won&&s.winTurn<=70],
['緑の星','環境80以上で星へ旅立つ',s=>s.won&&s.winEnv>=80],
['過酷を越えて','難易度「過酷」で星へ旅立つ',s=>s.won&&s.diff==='過酷'],
['鉄がなくても','「鉄なき大地」で星へ旅立つ',s=>s.won&&s.world==='鉄なき大地'],
['獣がいなくても','「獣なき大地」で星へ旅立つ',s=>s.won&&s.world==='獣なき大地'],
['氷の果てに','「凍てつく大地」で星へ旅立つ',s=>s.won&&s.world==='凍てつく大地'],
['旗の海をぬけて','「群雄の平原」で星へ旅立つ',s=>s.won&&s.world==='群雄の平原'],
['また石へ','星間時代の果てに、新しい大地へ降り立つ',s=>!!s.won2],
['友だち三人','3つの文明すべてと同盟を結ぶ',s=>s.civs?.length&&s.civs.every(c=>c.ally)],
['孤高','同盟も協定もなしで現代に着く',s=>s.era===9&&s.civs?.every(c=>!c.ally&&!c.pact)],
['備えあれば','危機を続けて5回、無傷で乗り越える',s=>(s.streak||0)>=5],
['灰の中から','滅びた文明の遺跡を受け継いで古代帝国に着く',s=>s.heir&&s.era>=4],
['予言者','予言を同時に5つ抱える',s=>Object.keys(s.sealed).length>=5],
['祈りの都','〈信〉の発明を6つ同時に置く',s=>cnt(s,'信')>=6],
['機械じかけ','〈動力〉の発明を7つ同時に置く',s=>cnt(s,'動')>=7],
['知の塔','〈学〉の発明を9つ同時に置く',s=>cnt(s,'学')>=9],
['固い結び目','盤面の結びつきを15本にする',s=>F.links(s).length>=15],
['古きを温ねて','現代の盤面に旧石器時代の発明を置く',s=>s.era===9&&s.board.some(c=>c&&N[c.n].era===0)],
['満ち足りた人々','安定95以上にする',s=>s.stab>=95],
['政治の実験室','1つの文明で6種の政治を試す',s=>(s.govSeen||[]).length>=6]];
F.checkAch=(s,have)=>ACH.filter(a=>!have.includes(a[0])&&a[2](s)).map(a=>a[0]);
const turn=X.turn;
X.turn=(s,ev)=>{turn(s,ev);(s.hist??=[]).push([Math.round(s.year),+s.pop.toFixed(1),Math.round(s.stab),Math.round(s.env),s.era]);if(s.hist.length>300)s.hist.splice(1,1);
  if(ev.some(e=>e.k==='good'))s.streak=(s.streak||0)+1;if(ev.some(e=>e.k==='bad'&&e.c))s.streak=0};
const mig=X.migrate;X.migrate=s=>{mig(s);s.world??='大河のほとり';s.diff??='標準';s.hist??=[]};
Object.assign(F,{WORLD,DIFF,ACH});
})();
