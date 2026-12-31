/* 合成表・到達できるか・画像一覧の検査。 node tests/check.js */
require('../src/data.js');require('../src/data2.js');require('../src/notes.js');require('../src/data3.js');require('../src/data4.js');require('../src/data5.js');require('../src/data6.js');require('../src/data7.js');require('../src/engine.js');
const {N,R,E,key}=FS;const ks={},bad=[];
const cnt=Array(E.length).fill(0);let nr=0;
const names=globalThis.FS_RAW.trim().split('\n').map(l=>l.split('|')[0]);
if(new Set(names).size!=names.length)bad.push('dup name');
const seenR={};
for(const n in N){cnt[N[n].era]++;(ks[N[n].k]??=[]).push(n);for(const [a,b] of N[n].rec){nr++;if(!N[a]||!N[b])bad.push(n+' unknown '+a+b);const k=key(a,b);if(seenR[k])bad.push('dup recipe '+k+' '+seenR[k]+' '+n);seenR[k]=n}}
for(const k in ks)if(ks[k].length>1)bad.push('kanji '+k+ks[k]);
// reach with era gate
let own=new Set(FS_BASE);
for(let e=0;e<E.length;e++){let c=1;while(c){c=0;for(const n in N)if(!own.has(n)&&N[n].era<=e&&N[n].rec.some(r=>r.every(x=>own.has(x)))){own.add(n);c=1}}
 const miss=Object.keys(N).filter(n=>N[n].era<=e&&!own.has(n));if(miss.length)bad.push('era'+e+' unreach '+miss)}
console.log(names.length,cnt,nr,'recipes');console.log(bad.join('\n')||'OK');

require('../src/notes.js');for(const n in N)if(!FS_NOTE[n])bad.push('史実メモが無い '+n);for(const n in FS_NOTE)if(!N[n])bad.push('史実メモの名前違い '+n);
require('../src/world.js');require('../src/events2.js');require('../src/events3.js');require('../src/events4.js');require('../src/evpics.js');for(const e of FS.EV)if(!FS.evPic(e[0]))bad.push('場面が無い出来事 '+e[0]);
const fs=require('fs'),path=require('path');require('../art/manifest.js');
for(const n in FS_ART.tokens)if(!N[n])bad.push('manifest: 知らない発明 '+n);
for(const u of Object.values(FS_ART).flatMap(o=>Object.values(o)))if(!fs.existsSync(path.join(__dirname,'..',u)))bad.push('manifest: 画像が無い '+u);
if(bad.length){console.log(bad.join('\n'));process.exit(1)}
