/* 自動プレイの共通の手：産業の重点・重点研究・制度を、遊び方に合わせて決める（v3.0） */
const F=FS,WANT={海洋:[['船','工芸'],'自然',['開かれた港','同業組合','公衆衛生']],商業:[['工芸','陸路'],'技術',['同業組合','開かれた港','発明の褒美']],学問:[['動力','工芸'],'人文',['学びの義務','発明の褒美','祭りの暦']],農業:[['造り','工芸'],'医学',['検地','森の掟','共同備蓄']],城塞:[['金属','動力'],'軍学',['兵役','物見の役所','共同備蓄']]};
module.exports=(s,style)=>{if(!s.f3||s.era<1)return;{const r=F.raiseIdea?.(s);if(r)F.raise(s,r.i)}const w=WANT[style||F.path(s)],p=w?w[0]:F.pushIdea(s);
  if(!s.f3.i.length||style&&w[0].some(l=>!s.f3.i.includes(l)))for(const l of p)if(!s.f3.i.includes(l))F.setPush(s,l);
  if(!s.f3.a&&s.era>=2)F.setStudy(s,w?w[1]:'技術');
  if(F.laws(s).length<F.lawSeats(s)){const o=F.lawIdea(s),x=w&&w[2].find(n=>o.some(y=>y.n===n))||o.find(y=>y.v>0)?.n;if(x)F.setLaw(s,x)}};
