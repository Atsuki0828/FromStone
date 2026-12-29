/* 風景の描画。約束: FSScene.draw(el, view) が el の中身を描き直す。
   view = {era, people(人数), env(0-100), stab(0-100), placed:[発明名], crisis:null|危機名, seed} */
(()=>{
const W=400,H=150,G=112;
const r=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
const p=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* 家。x は左端、y は地面、s は大きさ。光は左から */
const B=[
 (x,y,s)=>p(`M${x} ${y}L${x+9*s} ${y-15*s}L${x+18*s} ${y}Z`,'#b98754')+p(`M${x+9*s} ${y-15*s}L${x+18*s} ${y}H${x+10*s}Z`,'#8a5c35')+p(`M${x+6*s} ${y}L${x+9*s} ${y-7*s}L${x+12*s} ${y}Z`,'#3b2318'),
 (x,y,s)=>r(x+2*s,y-7*s,16*s,7*s,'#c79a63')+r(x+12*s,y-7*s,6*s,7*s,'#a27745')+p(`M${x-1*s} ${y-6*s}Q${x+10*s} ${y-24*s} ${x+21*s} ${y-6*s}Z`,'#8d6b3a')+r(x+8*s,y-5*s,4*s,5*s,'#3b2a1a'),
 (x,y,s)=>r(x,y-13*s,19*s,13*s,'#d9b27c')+r(x+13*s,y-13*s,6*s,13*s,'#b48a58')+r(x-1*s,y-15*s,21*s,3*s,'#c29a66')+r(x+3*s,y-9*s,3*s,4*s,'#5b3d26')+r(x+8*s,y-7*s,4*s,7*s,'#5b3d26'),
 (x,y,s)=>r(x,y-11*s,20*s,11*s,'#b9b3a6')+r(x+14*s,y-11*s,6*s,11*s,'#928c81')+p(`M${x-2*s} ${y-11*s}L${x+10*s} ${y-20*s}L${x+22*s} ${y-11*s}Z`,'#7a5a43')+r(x+8*s,y-7*s,4*s,7*s,'#3f342c'),
 (x,y,s)=>r(x,y-12*s,22*s,12*s,'#efe4d0')+[2,7,12,17].map(i=>r(x+i*s,y-12*s,3*s,12*s,'#cdbfa8')).join('')+p(`M${x-2*s} ${y-12*s}L${x+11*s} ${y-19*s}L${x+24*s} ${y-12*s}Z`,'#c4603d'),
 (x,y,s)=>r(x,y-14*s,16*s,14*s,'#efe6d3')+p(`M${x} ${y-14*s}L${x+16*s} ${y}M${x+16*s} ${y-14*s}L${x} ${y}M${x} ${y-7*s}H${x+16*s}`,'none',`stroke="#6b4a33" stroke-width="${1.3*s}"`)+p(`M${x-2*s} ${y-14*s}L${x+8*s} ${y-27*s}L${x+18*s} ${y-14*s}Z`,'#7b4a3a'),
 (x,y,s)=>r(x,y-22*s,14*s,22*s,['#d98a6a','#e3c17a','#8fb0b4'][Math.round(x)%3])+p(`M${x} ${y-22*s}V${y-25*s}H${x+3*s}V${y-28*s}H${x+11*s}V${y-25*s}H${x+14*s}V${y-22*s}Z`,'#f4ead8')+[5,12].map(i=>r(x+3*s,y-(i+5)*s,3*s,4*s,'#3b4a55')+r(x+8*s,y-(i+5)*s,3*s,4*s,'#3b4a55')).join(''),
 (x,y,s)=>r(x,y-15*s,25*s,15*s,'#a5563f')+p(`M${x} ${y-15*s}V${y-21*s}L${x+8*s} ${y-15*s}V${y-21*s}L${x+16*s} ${y-15*s}V${y-21*s}L${x+25*s} ${y-15*s}Z`,'#5f3a30')+r(x+19*s,y-34*s,4*s,22*s,'#7b4032')+[3,9,15].map(i=>r(x+i*s,y-10*s,3*s,5*s,'#f1cf87')).join(''),
 (x,y,s)=>r(x,y-34*s,16*s,34*s,'#cdb792')+r(x+11*s,y-34*s,5*s,34*s,'#a48d69')+r(x+3*s,y-39*s,10*s,5*s,'#cdb792')+[6,13,20,27].map(i=>[2,6,11.5].map(j=>r(x+j*s,y-(i+3)*s,2.4*s,4*s,'#55606b')).join('')).join(''),
 (x,y,s)=>r(x,y-52*s,15*s,52*s,'#7fb2dc')+r(x+10*s,y-52*s,5*s,52*s,'#4f84b8')+[8,16,24,32,40].map(i=>r(x,y-i*s,15*s,1.2*s,'#d9ecfb')).join('')+r(x+7*s,y-60*s,1.2*s,8*s,'#dfeaf4')];
/* 盤面に置くと風景に立つ目印 */
const L={
 焚き火:(x,y)=>p(`M${x} ${y}h12l-2-3h-8z`,'#5b3a26')+p(`M${x+2} ${y-2}q-1-7 4-12q5 5 4 12z`,'#ff9b3d')+p(`M${x+4} ${y-2}q0-4 2-7q3 3 2 7z`,'#ffe08a'),
 巨石:(x,y)=>r(x,y-20,6,20,'#a49c92')+r(x+16,y-20,6,20,'#8a837a')+r(x-2,y-25,26,6,'#b9b1a6'),
 神殿:(x,y)=>p(`M${x} ${y}h36v-6h-6v-6h-6v-6h-12v6h-6v6h-6z`,'#dcbf8c')+p(`M${x+22} ${y}h14v-6h-6v-6h-6v-6h-2z`,'#b8965f')+r(x+15,y-14,6,14,'#6b4a2f'),
 墳墓:(x,y)=>p(`M${x} ${y}l22-30l22 30z`,'#e3c587')+p(`M${x+22} ${y-30}l22 30h-16z`,'#b9955a'),
 帆船:(x,y)=>p(`M${x} ${y+9}h24l-5 6h-14z`,'#6b4327')+r(x+11,y-10,1.5,20,'#4b2f1c')+p(`M${x+13} ${y-9}q12 7 0 16z`,'#fbf1dd'),
 水道橋:(x,y)=>r(x,y-22,58,5,'#d8cbb6')+[0,14,28,42,54].map(i=>r(x+i,y-18,4,18,'#c2b49d')).join(''),
 円形劇場:(x,y)=>p(`M${x} ${y}v-14q18-8 36 0v14z`,'#dccbb0')+[4,11,18,25,31].map(i=>p(`M${x+i} ${y}v-7q1.500-3 3 0v7z`,'#8d7a63')).join(''),
 城:(x,y)=>r(x,y-24,34,24,'#b7bac2')+r(x-4,y-36,10,36,'#cfd2d8')+r(x+28,y-36,10,36,'#989ca8')+p(`M${x-6} ${y-36}l7-12l7 12zM${x+26} ${y-36}l7-12l7 12z`,'#3e5d95')+p(`M${x+13} ${y}v-9q4-5 8 0v9z`,'#3b3f4a'),
 風車:(x,y)=>p(`M${x+4} ${y}l2-24h8l2 24z`,'#efe6d3')+p(`M${x+3} ${y-24}q7-8 14 0z`,'#8a4d38')+`<g transform="translate(${x+10} ${y-24})"><g class="spin">${[0,90,180,270].map(a=>r(-1.500,-18,5,16,'#d8c8a8',`transform="rotate(${a})"`)).join('')}</g></g>`,
 大聖堂:(x,y)=>r(x,y-22,32,22,'#d9d3c8')+r(x,y-38,9,38,'#e6e1d7')+r(x+23,y-38,9,38,'#bdb6aa')+p(`M${x-1} ${y-38}l5.500-16l5.500 16zM${x+22} ${y-38}l5.500-16l5.500 16z`,'#55617d')+`<circle cx="${x+16}" cy="${y-13}" r="4" fill="#4b78b8"/>`,
 工場:(x,y)=>B[7](x,y,1.4),
 鉄道:(x,y)=>r(x-20,y+3,90,1.500,'#4a3a30')+r(x,y-8,17,9,'#2f3640')+r(x+3,y-14,4,7,'#2f3640')+r(x+20,y-6,15,7,'#a63d2d')+r(x+38,y-6,15,7,'#a63d2d'),
 発電所:(x,y)=>p(`M${x} ${y}q5-14 3-28h14q-2 14 3 28z`,'#d5d2cb')+p(`M${x+22} ${y}q5-14 3-28h14q-2 14 3 28z`,'#b9b5ac'),
 摩天楼:(x,y)=>r(x,y-62,16,62,'#c6b694')+r(x+11,y-62,5,62,'#9c8b68')+r(x+3,y-72,10,10,'#c6b694')+r(x+7,y-84,2,12,'#8d7d5c'),
 風力発電:(x,y)=>r(x+9,y-40,2,40,'#eef3f7')+`<g transform="translate(${x+10} ${y-40})"><g class="spin">${[0,120,240].map(a=>p('M-1 0L0-20L1.500 0Z','#fff',`transform="rotate(${a})"`)).join('')}</g></g>`,
 ロケット:(x,y)=>p(`M${x+4} ${y-6}v-26q5-12 10 0v26z`,'#f5f7fa')+p(`M${x+10} ${y-6}v-32q3 3 4 6v26z`,'#ccd5de')+p(`M${x+4} ${y-14}l-5 10h5zM${x+14} ${y-14}l5 10h-5z`,'#d8432f'),
 星の船:(x,y)=>p(`M${x} ${y-70}q22-16 48-3q-22 14-48 3z`,'#f4f8ff')+p(`M${x+4} ${y-68}q20 8 44-5q-22 14-44 5z`,'#a9c3e6')+r(x-10,y-71,9,2,'#ffe28a')};
function draw(el,v){
  const e=v.era,E=FS_ERAS[e],img=globalThis.FS_ART?.eras?.[e];
  const foul=Math.max(0,(55-v.env)/55),gr=mix(['#9d7a45','#86963f','#a59a55','#8c8a55','#a48e58','#6f9050','#7b9a58','#86784f','#99925a','#6f9a68'][e],'#7a6a50',foul*.8);
  let h=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${mix(E.sky[1],'#8d8375',foul*.7)}"/><stop offset="1" stop-color="${mix(E.sky[0],'#b5a68f',foul*.7)}"/></linearGradient></defs>`+r(0,0,W,H,'url(#sk)');
  if(img)h+=`<image href="${img}" width="${W}" height="${H}" preserveAspectRatio="xMidYMax slice"/>`;
  else{
    h+=`<circle cx="318" cy="38" r="17" fill="#fff4d6" opacity=".9"/>`;
    h+=p(`M0 92Q40 56 78 74T150 60T235 78T312 56T400 80V150H0Z`,mix(E.sky[1],gr,.35))+p(`M0 102Q60 78 120 94T250 88T400 98V150H0Z`,mix(E.sky[0],gr,.65));
    h+=p(`M0 ${G-4}Q100 ${G-12} 210 ${G-5}T400 ${G-8}V150H0Z`,gr)+p('M400 124Q300 118 220 130T0 128V150H400Z',mix('#4d9db0','#6f6a58',foul))+p('M400 129Q300 124 225 135T60 134Q200 142 400 134Z','#fff','opacity=".22"');
  }
  const tn=Math.round(v.env/9);
  for(let i=0;i<tn;i++){const x=(i*97+31+v.seed%23)%392,y=G-7+(i*13)%7,s=.7+(i%3)*.18;h+=r(x-1,y-5*s,2.500,6*s,'#5a4029')+(e<2||i%2?p(`M${x-7*s} ${y-4*s}L${x} ${y-20*s}L${x+7*s} ${y-4*s}Z`,'#4c6b35')+p(`M${x} ${y-20*s}L${x+7*s} ${y-4*s}H${x}Z`,'#38532a'):`<circle cx="${x}" cy="${y-10*s}" r="${7*s}" fill="#5d7f3d"/>`+p(`M${x} ${y-17*s}a${7*s} ${7*s} 0 0 1 0 ${14*s}z`,'#466430'))}
  const n=Math.min(15,2+Math.floor(Math.log10(Math.max(30,v.people)/30)*2.1));
  const pos=[150,176,124,204,98,232,262,290,318,346,372,164,218,276,332];
  const list=[];for(let i=0;i<n;i++)list.push([pos[i],G+(i%3)*4-2,Math.max(0,e-(i%4===3?2:i%3===2?1:0)),.85+(i%3)*.13]);
  const mk=v.placed.filter(x=>L[x]).slice(-6),mp=[250,300,190,345,110,225];
  h+=mk.map((m,i)=>L[m](mp[i],m==='帆船'?G+14:G-4)).join('');
  h+=list.sort((a,b)=>a[1]-b[1]).map(([x,y,k,s])=>B[k](x,y,s)).join('');
  /* 最初の家の跡地 */
  if(e<3)h+=B[0](44,G+4,1.15);
  else if(e<7)h+=[0,5,11,16].map(i=>`<ellipse cx="${48+i}" cy="${G+4-(i%2)*2}" rx="2.600" ry="1.800" fill="#d8cdbb"/>`).join('');
  else h+=r(38,G-11,34,15,'#f3ead8')+[41,48,55,62,67].map(i=>r(i,G-11,3,15,'#cfc1a8')).join('')+p(`M35 ${G-11}L55 ${G-21}L75 ${G-11}Z`,'#e6d9c0')+p(`M55 ${G-21}L75 ${G-11}H55Z`,'#c5b698')+r(34,G+3,42,2.500,'#b9ab91');
  if(foul>.15)h+=[80,190,300].map((x,i)=>`<ellipse cx="${x}" cy="${46+i*9}" rx="62" ry="9" fill="#75695c" opacity="${(foul*.55).toFixed(2)}"/>`).join('');
  if(v.crisis==='襲来')h+=[330,344,358,372].map(x=>r(x,G-32,1.200,20,'#2b1d18')+p(`M${x+1} ${G-32}l9 3l-9 4z`,'#b3261e')).join('');
  if(v.crisis==='寒波')h+=Array.from({length:26},(_,i)=>`<circle cx="${(i*149+i*i*7)%400}" cy="${(i*53+i*i*3)%118}" r="1.700" fill="#fff"/>`).join('');
  if(v.crisis==='干ばつ')h+=r(0,0,W,H,'#e08a2e','opacity=".22"');
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${E.n}の風景">${h}</svg>`;
}
globalThis.FSScene={draw};
})();
