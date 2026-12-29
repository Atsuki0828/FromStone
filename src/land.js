/* 土地（枠ごとの地形）と大事業。worlds.js の後に重ねる */
(()=>{
const F=globalThis.FS,{N,E,SC}=F,X=F.X;
const LAND={川:{tags:['水','食'],n:'川辺'},山:{tags:['工','火'],n:'山すそ'},森:{tags:['信','医'],n:'森'},野:{tags:['食','兵'],n:'平野'},海:{tags:['商','水'],n:'海辺'},丘:{tags:['学','信'],n:'丘'},道:{tags:['商','動'],n:'辻'}};
const BAG={大河のほとり:'川川野野森山海丘道',絶海の島々:'海海海海森山丘川道',鉄なき大地:'野野丘丘森川海道道',獣なき大地:'川川野森森山丘海道',凍てつく大地:'森森山山丘海川野道',火の山の島:'山山山海海森丘川道',群雄の平原:'野野野道道丘川森山'};
const LB=.2;
/* 種から決まる。枠が増えても、前の枠の地形は変わらない */
function land(s,i){const bag=[...(BAG[s.world]||BAG.大河のほとり)];let h=((s.seed0||1)^((i+1)*2654435761))>>>0;h=Math.imul(h^h>>>15,2246822507)>>>0;h=(h^h>>>13)>>>0;return bag[h%bag.length]}
const fits=(s,n,i)=>LAND[land(s,i)].tags.some(t=>N[n].tags.includes(t));

/* 大事業：4段階。行動は使わず、1手に1段まで資材を注げる。築き終えると効果が続く。盤面の枠は使わない */
const P={
 巨石の環:{need:'巨石',d:'夏至の朝、光がまっすぐ中央に差し込む。',tag:{信:.1},lvl:{stab:2}},
 大灌漑網:{need:'灌漑',d:'千の水門が、同じ朝に開く。',tag:{食:.08}},
 大金字塔:{need:'墳墓',d:'何世代もが、同じ頂を目指して石を運ぶ。',lvl:{stab:5}},
 空中の庭:{need:'庭園',d:'街の上に、もうひとつの森が浮かぶ。',lvl:{env:7}},
 果てなき城壁:{need:'城壁',d:'山の背を、石の竜が這っていく。',help:{襲来:.3}},
 世界の書庫:{need:'図書館',d:'港に着いた船の書物は、すべて写される。',tag:{学:.1}},
 帝国の道:{need:'街道',d:'どの村からも、都まで石畳が続く。',tag:{商:.1}},
 天を突く聖堂:{need:'大聖堂',d:'鐘の音が、谷を三つ越えて届く。',lvl:{stab:6}},
 海をつなぐ運河:{need:'運河',d:'山を割り、二つの海を出会わせる。',tag:{商:.06,食:.06}},
 世界一周:{need:'羅針盤',d:'西へ出た船が、東から帰ってくる。',tag:{商:.06},once(s){for(const c of s.civs||[])c.rel=Math.min(100,c.rel+12);s.know+=20*SC[s.era]},o:'全文明の友好+12、知識を得る'},
 知の総覧:{need:'百科事典',d:'百人の書き手が、世界を余さず書きとめる。',tag:{学:.1}},
 大陸横断鉄道:{need:'鉄道',d:'東と西から延びた線路が、荒野で出会う。',stat:{mat:.12}},
 病の根絶:{need:'種痘',d:'最後の村の、最後の一人まで。',help:{疫病:.45},lvl:{stab:2}},
 全国送電網:{need:'発電所',d:'山の水が、海辺の灯りになる。',tag:{動:.14}},
 世界の両替所:{need:'電信',d:'海の向こうの値段が、朝の鐘より早く届く。',tag:{商:.05},help:{恐慌:.4}},
 石の街並み:{need:'コンクリート',d:'木の屋根が、ひとつずつ石とガラスに変わっていく。',help:{大火:.4},lvl:{stab:2}},
 緑の長城:{need:'国立公園',d:'砂漠の縁に、木の帯が伸びていく。',lvl:{env:13}},
 気候の約束:{need:'環境保護',d:'すべての国が、同じ数字を見つめる。',lvl:{env:9,stab:3}},
 天への塔:{need:'宇宙基地',d:'地上から星まで、一本の糸を張る。',tag:{学:.1,動:.1}}};
const PN=Object.keys(P),done=s=>s.works||[];
const canWork=s=>PN.filter(p=>!done(s).includes(p)&&s.own.includes(P[p].need));
const workCost=(s,p)=>Math.round(11*SC[N[P[p].need].era]*(1+N[P[p].need].era*.3));
function work(s,p){
  if(s.over||!canWork(s).includes(p))return 'no';if(s.workT===s.turn)return 'ap';const c=workCost(s,p);if(s.mat<c)return 'mat';
  s.mat-=c;s.workT=s.turn;const w=(s.workAt??={});w[p]=(w[p]||0)+1;
  if(w[p]>=4){delete w[p];(s.works??=[]).push(p);P[p].once?.(s);F.note(s,`大事業「${p}」が完成する。`,'work');return 'done'}return 'ok';
}
const old={mult:X.mult,rates:X.rates,help:X.help};
X.mult=(s,n,i)=>{let m=old.mult(s,n);for(const p of done(s))for(const t of N[n].tags)m+=P[p].tag?.[t]||0;if(i!=null&&fits(s,n,i))m+=LB;return m};
X.rates=(s,t)=>{const l={...old.rates(s,t)};for(const p of done(s)){for(const k in P[p].stat||{})t[k]*=1+P[p].stat[k];for(const k in P[p].lvl||{})l[k]=(l[k]||0)+P[p].lvl[k]}return l};
X.help=(s,c)=>done(s).reduce((a,p)=>a+(P[p].help?.[c]||0),0);
Object.assign(F,{LAND,land,fits,WORK:P,canWork,workCost,work});
F.ACH.push(['土地を読む','盤面のすべての枠を、合う土地に置く（8枠以上）',s=>s.board.length>=8&&s.board.every((c,i)=>c&&fits(s,c.n,i))],['ひとつめの大事業','大事業を完成させる',s=>done(s).length>=1],['七不思議','1つの文明で7つの大事業を完成させる',s=>done(s).length>=7]);
})();
