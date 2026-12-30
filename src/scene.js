/* 絵柄: 石に顔料を差した民芸調。風景は400×150、地面112、川124。
   境目の約束: FSScene.draw(el, view) は el の中身だけを描き直す。 */
(()=>{
const W=400,H=150,G=112,INK='#49362b';
const r=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
const p=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const c=(x,y,rr,f,e='')=>`<circle cx="${x}" cy="${y}" r="${rr}" fill="${f}" ${e}/>`;
const ell=(x,y,rx,ry,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
const stroke=(f=INK,w=.72)=>`stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const line=(d,f=INK,w=.7)=>p(d,'none',stroke(f,w));
const shape=(d,f,w=.72)=>p(d,f,stroke(INK,w));
const box=(x,y,w,h,f,rad=.5)=>r(x,y,w,h,f,`rx="${rad}" ${stroke()}`);
const group=(x,y,s,body,attrs='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${attrs}>${body}</g>`;
const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const shadow=(w=22)=>ell(w*.43,1.2,w*.58,2.3,'#49362b','opacity=".17"');
const windowRow=(w,y,n=3,fill='#685141')=>Array.from({length:n},(_,i)=>box(3+i*(w-6)/n,y,2.5,3.5,fill,.3)).join('');
/* 遠目にも時代を区別できる10種類。立体の右面だけ一段暗くし、影を足す。 */
const HOUSES=[
 ()=>shadow(20)+shape('M-1 0Q3-10 10-17L21 0Z','#b98652')+shape('M10-17L21 0H13Z','#795335')+shape('M6 0L9-8L13 0Z','#4e3428')+line('M3-4L9-15M14-12L18-3','#e6b36e',.65),
 ()=>shadow(23)+box(1,-9,20,9,'#d9af73')+shape('M15-9H21V0H15Z','#a57648')+shape('M-2-8Q3-19 11-20Q20-18 24-8Z','#c19a52')+line('M1-9Q11-15 22-9M5-12L8-17M16-17L20-12','#89673b',.8)+box(8,-7,5,7,'#5a3a29',.4),
 ()=>shadow(24)+box(0,-14,23,14,'#e4be83')+shape('M16-14H23V0H16Z','#bd8c57')+box(-1,-16,25,3,'#c99c61')+box(9,-8,5,8,'#61432f')+windowRow(20,-11,2)+line('M2-5H8M16-5H21','#b98d59',.7),
 ()=>shadow(23)+box(1,-12,22,12,'#bcb5aa')+shape('M16-12H23V0H16Z','#8f897c')+shape('M-2-12L11-23L26-12Z','#9d6948')+shape('M11-23L26-12H16Z','#714d38')+box(8,-8,5,8,'#54463b')+windowRow(22,-10,2)+line('M2-4H8M15-4H22','#8e8578'),
 ()=>shadow(26)+box(0,-14,25,14,'#e8dbbf')+shape('M18-14H25V0H18Z','#bfae8c')+[3,8,13,18].map(i=>box(i,-14,2.5,14,'#d3c4a7',.3)).join('')+shape('M-2-14L12-23L27-14Z','#bb6443')+shape('M12-23L27-14H17Z','#893f34')+line('M4-16L12-20L20-16','#efc09a',.8),
 ()=>shadow(20)+box(0,-17,20,17,'#e9deba')+shape('M14-17H20V0H14Z','#c2b08e')+line('M1-17L19-1M19-17L1-1M0-9H20','#75513a',1.25)+shape('M-3-17L10-31L23-17Z','#a7553e')+shape('M10-31L23-17H16Z','#713d37')+box(8,-9,4.5,9,'#594137')+box(4,-15,3,3,'#6d8b93'),
 ()=>shadow(19)+box(1,-25,17,25,'#d8a477')+shape('M13-25H18V0H13Z','#ad7856')+shape('M0-25V-29H4V-33H15V-29H19V-25Z','#eddaae')+windowRow(18,-20,3,'#4d6469')+windowRow(18,-11,3,'#4d6469')+box(7,-5,4,5,'#79513e'),
 ()=>shadow(29)+box(0,-15,28,15,'#b15e49')+shape('M21-15H28V0H21Z','#88443b')+shape('M-1-15V-23L9-15V-23L18-15V-23L29-15Z','#6e4b41')+box(22,-36,5,19,'#8e4f3d')+line('M22-31H27','#d19875',.9)+windowRow(26,-11,4,'#f2c97f')+line('M2-4H20','#d08865'),
 ()=>shadow(20)+box(0,-37,20,37,'#d1b98c')+shape('M14-37H20V0H14Z','#a38b65')+box(4,-43,13,7,'#cead7b')+box(8,-49,5,6,'#a78f69')+[8,16,24,32].map(y=>windowRow(18,-y,3,'#617380')).join('')+box(7,-6,5,6,'#574c40'),
 ()=>shadow(20)+shape('M0 0V-49L5-54H16L20-49V0Z','#82b6cd')+shape('M14-54L20-49V0H14Z','#427e9a')+shape('M2-48L6-51H10V-2H2Z','#b4d8d9')+[8,16,24,32,40].map(y=>line(`M1-${y}H19`,'#d9edec',.9)).join('')+line('M11-54V-63','#e9e8d2',1.1)+box(7,-7,5,7,'#33576a'),
 ()=>shadow(28)+shape('M0 0V-8Q14-30 28-8V0Z','#8cb4c9')+shape('M14-22Q25-17 28-8V0H20V-7Q19-16 14-22Z','#5e7a9f')+shape('M2-8Q7-19 13-20L12-8Z','#c1dfdf',.45)+line('M0-8H28M14-22V-8M7-18L8-8M21-18L20-8','#e4e6df',.65)+box(3,-6,6,6,'#536b89')+box(12,-6,5,6,'#e6cf9b')+box(21,-6,4,6,'#536b89')
];
/* 目印：小さな建物や道具。建物より少し太い線を使う。 */
const MARKS={
 焚き火:()=>shadow(15)+shape('M0-1L12-5L15-2L3 2Z','#896340')+shape('M1-4L13 0L12 2L0-1Z','#bb8150')+shape('M3-3Q0-12 7-17Q6-11 11-9L13-4Z','#d55d35')+shape('M6-3Q4-8 8-11L11-3Z','#f5bd60'),
 巨石:()=>shadow(27)+shape('M0 0L1-22L8-24L9 0Z','#a6a096')+shape('M17 0L18-23L25-21L26 0Z','#8d877d')+shape('M-2-25L26-27L29-21L0-20Z','#d0c7b5')+line('M3-18L7-5M20-18V-5','#777168'),
 神殿:()=>shadow(33)+shape('M0 0H34V-6H29V-12H24V-18H10V-12H5V-6H0Z','#d9b47b')+shape('M23-18H24V-12H29V-6H34V0H26Z','#aa8357')+box(14,-15,6,15,'#604630')+line('M2-5H12M7-11H12','#f2d49a',1),
 墳墓:()=>shadow(40)+shape('M0 0L20-31L40 0Z','#d8b879')+shape('M20-31L40 0H27Z','#aa8351')+line('M7-9H29M12-17H24','#b7955e'),
 帆船:()=>shadow(25)+shape('M-1 1H26L21 8H5Z','#925735')+line('M12 1V-21','#60402e',1.7)+shape('M14-20Q29-9 14 0Z','#f2dcaf')+shape('M10-18L2-1H10Z','#b7cdd2')+line('M2 4H22','#cf985f',.8),
 水道橋:()=>shadow(47)+box(0,-22,48,5,'#d9c5a7')+[0,12,24,36,44].map(i=>box(i,-18,4,18,'#c7b397',.2)).join('')+[2,14,26,38].map(i=>line(`M${i} -12q4-7 8 0`,'#9a8269',.75)).join(''),
 円形劇場:()=>shadow(36)+shape('M0 0V-15Q18-24 36-15V0Z','#d7bea1')+shape('M23-20Q33-18 36-15V0H23Z','#b29a7f')+[4,11,18,25,31].map(i=>shape(`M${i} 0v-7q1.5-3 3 0v7z`,'#7f6755',.4)).join('')+line('M2-11Q18-17 34-11','#f5ddbc',.9),
 城:()=>shadow(39)+box(3,-23,34,23,'#b9b8ad')+box(-2,-36,12,36,'#dbd5c4')+box(30,-36,12,36,'#9f9d94')+shape('M-4-36L4-48L12-36Z','#566a8e')+shape('M28-36L36-48L44-36Z','#455875')+shape('M14 0v-10q6-7 12 0v10z','#50483c')+line('M5-42V-51L15-49L5-46','#a64e40',.9),
 風車:()=>shadow(17)+shape('M3 0L5-25H13L16 0Z','#e0caa3')+shape('M10-25H13L16 0H11Z','#bda37f')+shape('M3-25L9-31L16-25Z','#92543d')+box(7,-8,4,8,'#6c4b39')+`<g transform="translate(9 -24)"><g class="spin">${[0,90,180,270].map(a=>shape('M-1 0L-2-18L4-18L3 0Z','#e3cba3',.6).replace('<path ',`<path transform="rotate(${a})" `)).join('')}${c(0,0,2,'#ad7046',stroke())}</g></g>`,
 大聖堂:()=>shadow(31)+box(0,-23,32,23,'#d9c6a6')+box(0,-38,9,38,'#e6d5b8')+box(23,-38,9,38,'#bba78b')+shape('M-1-38L4.5-54L10-38Z','#596c88')+shape('M22-38L27.5-54L33-38Z','#4a5771')+c(16,-15,4.8,'#6aa4bd',stroke())+line('M13-15H19M16-18V-12','#e9c97a',.8)+shape('M13 0V-7Q16-12 19-7V0Z','#6f5343'),
 工場:()=>HOUSES[7](),
 鉄道:()=>line('M-10 4H65','#6f5540',1.8)+box(0,-10,20,11,'#41494b')+box(3,-17,5,7,'#6d5650')+box(24,-8,15,9,'#b95b45')+box(42,-8,15,9,'#b95b45')+[5,15,28,36,46,54].map(i=>c(i,1,2.4,'#53483c',stroke())).join('')+line('M1-4H18','#cda65e',.8),
 発電所:()=>shadow(39)+shape('M0 0Q6-13 3-29H16Q14-13 20 0Z','#d5c6af')+shape('M21 0Q27-13 24-29H37Q35-13 41 0Z','#b5aa9a')+ell(9.5,-29,6.5,2.2,'#8d8275',stroke())+ell(30.5,-29,6.5,2.2,'#8d8275',stroke()),
 摩天楼:()=>HOUSES[8](),
 風力発電:()=>shadow(19)+box(8,-39,2.5,39,'#e5dbbb')+`<g transform="translate(9 -39)"><g class="spin">${[0,120,240].map(a=>shape('M-1 0L-2-18L2-23L3 0Z','#f3e9cf',.55).replace('<path ',`<path transform="rotate(${a})" `)).join('')}${c(0,0,2,'#88aeb7',stroke())}</g></g>`,
 ロケット:()=>shadow(20)+shape('M4-7V-31Q10-47 16-31V-7Z','#e9e2d5')+shape('M11-41Q16-35 16-31V-7H11Z','#b1b9b9')+shape('M4-18L-1-8V-4L4-7ZM16-18L21-8V-4L16-7Z','#b85b45')+c(10,-27,2.7,'#5d8fa8',stroke())+line('M7-5L10 0L13-5','#dcac58',1.4),
 月の街:()=>group(0,0,.82,HOUSES[10]())+group(21,0,.72,HOUSES[10]()),
 火星の家:()=>shadow(23)+shape('M0 0V-9Q8-21 18-14L23-6V0Z','#bb846d')+shape('M14-15L23-6V0H16Z','#895d63')+box(5,-8,6,8,'#e6cda1')+box(14,-9,4,4,'#8ebacc')+line('M18-15V-22L23-24','#ddc5ad',1),
 軌道工場:()=>group(0,-24,1,box(0,-12,28,20,'#bdc6c6')+box(-8,-9,8,14,'#698ea8')+box(28,-9,8,14,'#698ea8')+line('M-8-2H0M28-2H36M7-12V8M18-12V8','#e2e6da',.75)+c(14,-2,5,'#6f90ad',stroke())),
 人工重力:()=>group(0,-15,.9,ell(15,-8,15,8,'#c0c5bf',stroke())+ell(15,-8,10,5,'#666c91',stroke())+box(12,-22,6,17,'#b9c7c4')+line('M0-8H30M15-1V5','#ddd7b0',.7)),
 海に浮かぶ街:()=>shadow(28)+shape('M-1 2H29L23 7H5Z','#5d91a8')+group(4,0,.73,HOUSES[10]()),
 光の帆:()=>group(0,-34,1,shape('M12-10L30 0L12 12L-4 0Z','#e6d7c2')+line('M-4 0H30M12-10V12','#8b8eb1',.9)+box(9,-3,8,6,'#86b3c5')),
 世代の船:()=>group(0,-44,1,shape('M0 0Q13-13 43-9L48 4Q16 14 0 0Z','#b9cfd0')+[11,22,33].map(x=>ell(x,1,3,8,'#81a5b7',stroke())).join('')+line('M3 0L45 0','#ede4bb',1)),
 火星の森:()=>group(0,0,.86,HOUSES[10]())+[7,11,15].map((x,i)=>shape('M'+x+'-6L'+(x+2)+'-13L'+(x+4)+'-6Z','#789e73',.35)).join(''),
 宇宙昇降機:()=>shadow(23)+box(5,-6,12,6,'#9eabc4')+line('M11 0L13-72','#b7d2da',1.5)+ell(13,-56,10,3,'#a7bdce',stroke())+box(11,-43,5,10,'#ead0a2'),
 新しい大地:()=>shadow(22)+shape('M1 0L5-8L11-11L20-4L22 0Z','#a49cb6')+shape('M6-8L11-11L16-6L10-3Z','#c8bdd3')+c(10,-15,3,'#d2ccda',stroke('#6d638e',.55)),
 星の船:()=>group(0,-45,1,shape('M0 0Q23-19 48-2Q25 12 0 0Z','#dce4d7')+shape('M3 0Q25 12 48-2L30 5Z','#95afba')+shape('M13-5Q24-15 34-5Z','#69a1ba')+line('M-9 0L-2 0','#f0c864',2)),
};
/* 完成した大事業。既存のview.worksが未定義の旧版でも描画できる。 */
const WORKS={
 巨石の環:()=>shadow(27)+[0,7,15,23].map((i,k)=>box(i,-10-(k%2)*4,5,10+(k%2)*4,k%2?'#b6afa1':'#9c9788',.5)).join('')+shape('M2-16L25-16L23-12H4Z','#d6cbb6'),
 大灌漑網:()=>shadow(28)+shape('M0 0L29 0L24-15L5-15Z','#94a46b')+[3,12,21].map(x=>line('M'+x+' -1l3-13','#6a9ead',1.8)).join('')+line('M0-6H28','#d8ba72',.8),
 大金字塔:()=>group(0,0,.92,MARKS.墳墓())+shape('M30 0L39-15L48 0Z','#cfae72'),
 空中の庭:()=>shadow(34)+shape('M0 0H34V-6H28V-12H23V-18H11V-12H6V-6H0Z','#d3b08b')+[4,12,21].map((x,i)=>group(x,-6-i*3,.5,tree(0,0,1,i))).join(''),
 果てなき城壁:()=>shadow(44)+Array.from({length:6},(_,i)=>box(i*7,-8-(i%2)*2,8,8+(i%2)*2,'#bca98c',.2)).join('')+[0,14,28,42].map(x=>box(x,-15,6,15,'#d3c4a9',.2)).join(''),
 世界の書庫:()=>shadow(31)+box(0,-17,31,17,'#ded0ae')+shape('M-2-17L15-26L33-17Z','#bc7050')+[5,13,21].map(x=>box(x,-14,5,10,'#8f6d4e')).join('')+line('M7-11H9M16-11H18M23-11H26','#e0bd7c',1),
 帝国の道:()=>shadow(38)+shape('M0 0H38L28-12H11Z','#b8a487')+line('M5-4H33M9-8H29M17 0L18-12M27 0L23-12','#ddcdb0',.7),
 天を突く聖堂:()=>group(0,0,.84,MARKS.大聖堂())+line('M14-35V-48L18-48','#b49e78',.7),
 海をつなぐ運河:()=>shadow(37)+shape('M0 0H37L31-12H8Z','#b0a47e')+shape('M12 0H25L23-12H15Z','#6ba4b8')+box(7,-10,5,10,'#c8aa84')+box(25,-10,5,10,'#c8aa84'),
 世界一周:()=>shadow(24)+c(12,-12,12,'#79a9b7',stroke())+shape('M5-20L13-22L17-19L14-15L18-10L10-5L4-11Z','#8fa369',.4)+line('M1-10Q15-4 23-15','#e9dcb5',1.2),
 知の総覧:()=>shadow(29)+shape('M1 0V-14Q7-19 15-14Q22-19 28-14V0Q20-4 15 0Q9-4 1 0Z','#e8d6ab')+line('M15-14V0M4-11L11-10M19-10L25-11','#ac8963',.8),
 大陸横断鉄道:()=>group(0,0,.72,MARKS.鉄道()),
 病の根絶:()=>shadow(25)+box(1,-15,23,15,'#d7c8ae')+shape('M-1-15L12-24L26-15Z','#82a6a3')+box(8,-9,8,9,'#6d857a')+line('M10-12H14M12-14V-10','#efe2b8',1),
 全国送電網:()=>shadow(36)+[2,18,34].map(x=>line('M'+(x-4)+' 0L'+x+' -22L'+(x+4)+' 0M'+(x-6)+' -17H'+(x+6),'#827f74',.7)).join('')+line('M-4-17Q10-13 12-17T28-17T40-17','#795f4d',.8),
 緑の長城:()=>shadow(40)+[0,8,16,24,32].map((x,i)=>tree(x,0,.55,i)).join(''),
 気候の約束:()=>shadow(24)+c(12,-12,11,'#7fa6b9',stroke())+shape('M5-18Q10-23 16-19L20-13L15-8L7-10Z','#8da56b',.4)+shape('M4-2Q0-9 8-8L13-2Z','#628b58')+shape('M13-2Q22-10 24-4L18 0Z','#9eaa65'),
 世界の両替所:()=>shadow(29)+box(0,-13,29,13,'#dfbe87')+shape('M-2-13L14-25L31-13Z','#a97043')+shape('M9 0V-7Q14-14 19-7V0Z','#77503b')+[2,23].map(x=>box(x,-9,5,6,'#ccb16c')).join('')+line('M0-13H29','#ebcc8e',1),
 石の街並み:()=>shadow(39)+group(0,0,.61,HOUSES[3]())+group(12,0,.80,HOUSES[3]())+group(27,0,.55,HOUSES[3]())+line('M2 0H37','#9b826a',1),
 天への塔:()=>shadow(22)+shape('M5 0L10-53H15L18 0Z','#99bdcc')+shape('M12-53H15L18 0H14Z','#5191aa')+[6,16,26,36,46].map(y=>line('M8-'+y+'H16','#e4e6d1',.7)).join('')+c(12,-56,3,'#f2d393',stroke())+line('M12-59V-70','#d9e6e8',.9),
};
const previous=new WeakMap();
const TREES=['#8b9550','#74905a','#59774f','#697e54'];
function tree(x,y,s,k){return group(x,y,s,shadow(12)+box(5,-8,2.5,8,'#82583d')+(k%2===0?shape('M-1-5L6-23L13-5Z',TREES[k%4])+shape('M6-23L13-5H6Z','#4a6340'):shape('M0-6Q-5-12 2-17Q1-25 8-24Q16-25 16-17Q23-12 17-6Z',TREES[k%4])+shape('M10-24Q16-25 16-17Q23-12 17-6H10Z','#527348'))+line('M3-10L6-16','#a2ad68',.65));}
function person(x,y,s,k,e){const colors=['#ce9569','#8bada5','#c3af68','#ba755d'];const cloth=colors[(k+e)%colors.length];return group(x,y,s,ell(0,.5,3,1,'#4d3629','opacity=".17"')+line('M-1.4-3L-2 0M1.4-3L2 0','#584136',.9)+shape('M-1.8-9L2-9L3-3H-3Z',cloth,.55)+line('M-2-8L-3.5-5M2-8L3.5-5','#75523e',.6)+c(0,-11,2.1,'#e0ae82',stroke(INK,.55))+p('M-2-11Q0-14 2-11L2-12Q0-15-2-12Z','#664031'));}
/* 文明の道。左から順に並べるのではなく、空いている前列に棟ごとに置く。
   鉄器・中世・産業革命の分かれ道を境に工法を変え、現代と星間にも対応。 */
const DISTRICTS={
 海洋(e){
  const quay=box(0,-3,34,4,e<7?'#be8a58':'#a9b5b8')+
   [2,14,28].map(x=>box(x,-4,3,11,'#795138')).join('')+line('M1-2H32','#f5d599');
  const cargo=e<7?group(4,-2,1.08,MARKS.帆船()):
   line('M7-3L13-32L21-3M10-16H18L12-25M2-25L13-34L37-25H2M31-25V-13',INK,1.6)+
   box(1,-28,37,3,e===10?'#93dce4':'#e5a548')+box(8,-24,10,7,'#cf8740')+box(26,-14,10,7,'#b75539');
  const beacon=shadow(19)+shape('M1 0L5-28H14L18 0Z','#f5e4c1')+
   shape('M11-28H14L18 0H13Z','#b59c83')+shape('M3-12L4-19H15L16-12Z',e===10?'#4388ae':'#c84b31')+
   box(2,-30,15,3,'#776454')+box(4,-38,11,8,'#ffc858')+line('M7-37V-32','#fff8cc',2)+
   shape('M1-38L9-44L18-38Z','#ac513a')+box(7,-7,4,7,INK);
  return [quay+cargo,group(0,0,e<5?.7:e<7?.91:1.12,beacon)];
 },
 商業(e){
  const cloth=e>=9?'#26877e':'#bd4e30';
  const market=shadow(29)+box(2,-16,2,16,INK)+box(25,-16,2,16,INK)+
   shape('M-2-13L4-23H25L31-13Z',cloth)+
   [4,12,20].map(x=>shape('M'+x+'-13l2-10h3l1 10z','#ffe6b8',.45)).join('')+
   box(1,-6,27,6,'#bb8147')+[6,13,20].map((x,i)=>c(x,-8,3,['#d5552e','#f2b344','#8ea54c'][i],stroke())).join('');
  const store=shadow(28)+box(0,-17,28,17,'#dfb579')+shape('M0-17L14-27L28-17Z','#944832')+
   box(6,-13,16,13,'#835336')+line('M7-12L21 0M21-12L7 0','#daab69',1.3);
  const hall=shadow(24)+shape('M0 0V-26H4V-31H8V-36H16V-31H20V-26H24V0Z',e>=9?'#498989':'#b96038')+
   line('M1-24H23M1-14H23M10-32H14','#ffe1a2',1.5)+windowRow(24,-21,3,'#ffe4aa')+
   shape('M7 0V-7Q12-15 17-7V0Z',INK)+(e>=7?c(12,-27,3,'#f9d065',stroke()):'');
  return e<5?[market,store]:[market,store,hall];
 },
 学問(e){
  const tower=shadow(18)+box(0,-31,18,31,'#efe0bd')+box(13,-31,5,31,'#b69978')+
   windowRow(16,-24,2)+windowRow(16,-15,2)+box(-2,-34,22,4,'#63608b')+
   (e<5?shape('M-3-34L9-43L21-34Z','#62547d'):
    shape('M1-35A16 16 0 0 1 17-51V-35Z','#d69a42')+line('M3-36L17-49M8-35L17-43','#765329',1));
  const dome=shadow(30)+box(0,-16,30,16,'#e2d6ba')+windowRow(29,-11,4,'#4e5f75')+
   shape('M0-16A15 15 0 0 1 30-16Z','#699eb4')+shape('M15-31Q24-26 22-16H30Q29-29 15-31Z','#496588')+
   line('M2-17H28M6-21Q7-26 12-27','#e2efed',1.5)+
   group(16,-28,1,shape('M-2-1L16-15L20-9L2 4Z',e===10?'#a9ebef':'#e2b267')+line('M15-16L21-8',INK,2.5));
  return [WORKS.世界の書庫(),e<7?tower:dome];
 },
 農業(e){
  const fields=shadow(36)+[0,1,2].map(i=>group(6-i*3,6*i-12,.7+i*.15,
   shape('M0 0L4-7Q13-12 32-7L36 0Z','#788842')+
   shape('M4-7Q13-13 32-7Q21-1 4-7Z',i===1?'#96c8b6':'#e9c357'))).join('');
  const fruit=tree(0,0,1,1)+[3,10,13,6].map((x,i)=>c(x,-15+(i%2?3:-3),2,'#e56d36',stroke(INK,.45))).join('');
  const glass=shape('M0 0V-14L15-25L30-14V0Z','#abd8d2')+group(9,-1,.68,fruit)+
   line('M0-14H30M6-14V0M15-25V0M24-14V0','#fff2d1',1.3);
  const buildings=[fields,e>=7?glass:fruit];
  if(e>=5)buildings.push(e>=9?MARKS.風力発電():MARKS.風車());
  return buildings;
 },
 城塞(e){
  const stone=e<5?'#c19a70':e<7?'#d7c7ab':'#9ca9af';
  const fort=shadow(34)+box(0,-15,34,15,stone)+[0,8,16,24,30].map(x=>box(x,-19,4,5,stone,0)).join('')+
   line('M0-11H34M0-6H34M5-11V-6M28-11V-6','#806f5b')+shape('M11 0V-7Q17-15 23-7V0Z',INK)+
   (e>=7?line('M13-5H21M13-3H21M13-1H21','#c48c52',1):'');
  const roof=e<5?'M-2-27L8-32L18-27Z':e<7?'M-3-27L8-43L19-27Z':'M-3-27V-32H19V-27Z';
  const watch=shadow(16)+box(1,-27,14,27,stone)+box(11,-27,4,27,'#817269')+
   box(-1,-27,18,9,stone)+box(3,-24,10,3,INK)+shape(roof,e===10?'#66bfc9':'#974530')+
   line('M8-32V-51',INK,1.4)+shape('M8-51Q14-53 23-48L19-46L23-43Q16-46 8-43Z','#cb4932');
  return [fort,group(0,0,e<5?.76:1,watch)];
 }
};
function crisis(type){
 if(type==='襲来')return group(340,108,1,Array.from({length:4},(_,i)=>group(i*12,0,.9,line('M0 0V-26','#6f4333',1.3)+shape('M1-26L10-22L1-18Z','#b65743')+person(0,0,.8,i,3))).join(''));
 if(type==='寒波')return r(0,0,W,H,'#c9dce8','opacity=".15"')+Array.from({length:28},(_,i)=>c((i*149+i*i*7)%400,(i*53+i*i*3)%122,1+(i%3)*.35,'#fcf7ed','opacity=".9"')).join('');
 if(type==='干ばつ')return r(0,0,W,H,'#d59651','opacity=".18"')+[20,75,140,212,305,365].map((x,i)=>line(`M${x} ${115+i%3}l4 2-3 3m3-3 5 1`,'#90643e',.8)).join('');
 if(type==='疫病')return r(0,0,W,H,'#777d60','opacity=".13"')+[70,205,325].map((x,i)=>group(x,100+i%2*8,1,ell(0,-10,13,8,'#9e9f77','opacity=".33"')+line('M-2-10H2M0-12V-8','#e7d7b2',1.4))).join('');
 if(type==='反乱')return [150,215,300].map((x,i)=>group(x,112+i%2*4,1,line('M0 0V-21','#5a382e',1.2)+shape('M1-21L12-18L1-14Z','#ba6b44')+person(-3,0,.9,i,5))).join('');
 if(type==='土砂崩れ')return group(9,105,1.15,shape('M-7 6L6-12L22-5L37 5Z','#a77950')+shape('M5 4L9-3L17 1L20 6Z','#886247')+shape('M27 6L31 0L39 7Z','#b09b79'))+r(0,0,W,H,'#b38a5d','opacity=".08"');
 if(type==='大火')return r(0,0,W,H,'#903d35','opacity=".22"')+[112,234,324].map((x,i)=>group(x,100+i%2*5,1,ell(7,-31,20,8,'#a35b4b','opacity=".42"')+ell(4,-21,13,10,'#9b5746','opacity=".42"')+shape('M-5 0Q-11-13 0-21Q0-11 8-18Q15-6 11 0Z','#d36437',.4)+shape('M0 0Q-2-9 3-12L9 0Z','#efb262',.35))).join('');
 if(type==='蝗害')return r(0,0,W,H,'#a18359','opacity=".13"')+Array.from({length:45},(_,i)=>{const x=75+(i*73)%300,y=17+(i*19+i*i)%43;return line('M'+x+' '+y+'l2 1 2-2m-2 2 2 1','#615045',.65)}).join('');
 if(type==='恐慌')return r(0,0,W,H,'#716d69','opacity=".18"')+[120,254,338].map((x,i)=>group(x,108+i%2*3,.7,box(-4,-11,11,11,'#76624d')+line('M-3-7L6-3M-3-3L6-7','#c2a681',1.1))).join('');
 return '';
}
function draw(el,v){
 const e=Math.max(0,Math.min(10,FS_ERAS.length-1,v.era|0)),E=FS_ERAS[e],img=globalThis.FS_ART?.eras?.[e],seed=Math.abs(v.seed|0);
 const env=Math.max(0,Math.min(100,Number(v.env)||0)),foul=Math.max(0,(55-env)/55);
 const gr=mix(['#a67d4f','#839457','#a5a06a','#8d8c71','#a08d66','#73916b','#729a67','#8b8064','#9c9863','#77a17b','#8c809d'][e],'#89765b',foul*.7);
 let h=r(0,0,W,H,E.sky[0]);
 if(img)h+=`<image href="${img}" width="${W}" height="${H}" preserveAspectRatio="xMidYMax slice"/>`;
 else h+=c(318,34,17,E.sky[0])+p('M0 92Q40 56 78 74T150 60T235 78T312 56T400 80V150H0Z',mix(E.sky[1],gr,.35))+p('M0 102Q60 78 120 94T250 88T400 98V150H0Z',mix(E.sky[0],gr,.65))+p('M0 112H400V150H0Z',gr)+p('M0 122Q180 126 400 122V131Q180 135 0 131Z','#73a5a9');
 // 高人口の近代以降は、遠景と中景にも建物。地面104〜116を維持し、影の濃さで奥行きを出す。
 const pop=Math.max(1,Number(v.people)||1),city=e>=7?Math.max(0,Math.min(1,(Math.log10(pop)-3)/4)):0;
 if(city>.12){
  const backN=5+Math.floor(city*17),spacing=396/backN;
  for(let i=0;i<backN;i++){const x=i*spacing+(seed%7)*.4,y=104+i%2;const s=.45+(i%4)*.08;
    const k=e===10?10:Math.max(7,e-(i%4===2?1:0));h+=group(x,y,s,HOUSES[k](),'opacity=".66"');}
  if(city>.55){const midN=5+Math.floor(city*9),sp=396/midN;for(let i=0;i<midN;i++){const x=5+i*sp,y=107+i%2;const s=.64+(i%3)*.07;
    const k=e===10?10:Math.max(7,e-(i%3===1?1:0));h+=group(x,y,s,HOUSES[k](),'opacity=".83"');}}
 }
 const tn=Math.round(env/11);
 for(let i=0;i<tn;i++){const x=(i*97+31+seed%23)%392,y=G-8+(i*13)%8,s=.52+(i%3)*.16;
   h+=e===10?group(x,y,.48,shape('M-1 0Q-2-13 7-14Q16-13 15 0Z','#a9c5c8',.55)+shape('M1-1L4-7L7-1L10-9L13-1Z','#78986b',.4)):tree(x,y,s,i+e);}
 // 人口に応じた集落、ランドマーク、住民は前後関係を揃える。
 const mark=(Array.isArray(v.placed)?v.placed:[]).filter(x=>Object.prototype.hasOwnProperty.call(MARKS,x)).slice(-6);
 const mp=[83,136,250,328,188,286], used=[];
 const actors=[];
 const works=(Array.isArray(v.works)?v.works:[]).filter(n=>Object.prototype.hasOwnProperty.call(WORKS,n));
 const workCenters=[];
 // 大事業は後列に置く。数が増えたら家の数を間引き、建造物の輪郭が隠れにくいようにする。
 if(works.length){const ws=Math.min(.92,Math.max(.54,8.5/works.length));const margin=works.length<=7?65:45,spacing=(390-margin)/Math.max(1,works.length);
   for(let i=0;i<works.length;i++){const x=margin+spacing*(i+.12),y=104+i%2*3;actors.push([y,group(x,y,ws,WORKS[works[i]]())]);workCenters.push(x+10*ws);}}
 const candidates=[72,103,134,165,196,227,258,289,320,351,371];
 for(let i=0;i<mark.length;i++){const m=mark[i];let x=mp[i];if(works.length&&m!=='帆船'){
    const dist=q=>Math.min(...workCenters.concat(used).map(z=>Math.abs(z-q)),200);
    x=candidates.filter(q=>!used.includes(q)).sort((a,b)=>dist(b)-dist(a))[0]??x;
   }
   const y=m==='帆船'?122:G-2+(i%2)*2;const ms=m==='水道橋'?.73:(works.length>=10?.78:1);
   actors.push([y,group(x,y,ms,MARKS[m]())]);if(m!=='帆船')used.push(x);}
 if(Object.prototype.hasOwnProperty.call(DISTRICTS,v.path)){
  const occupied=workCenters.concat(used.map(x=>x+12));
  if(mark.includes('帆船'))occupied.push(mp[mark.indexOf('帆船')]+12);
  DISTRICTS[v.path](e).forEach((body,i)=>{
   // 密集時も発明の目印と重なりにくくし、両端が切れる縦長画面では中央を優先。
   const score=x=>Math.min(42,...occupied.map(z=>Math.abs(z-x-12)))-Math.abs(x-[150,240,300][i])*.07;
   const x=candidates.slice(0,-2).reduce((a,b)=>score(a)>=score(b)?a:b);
   const y=v.path==='海洋'&&i===0?119:G+2;
   actors.push([y,group(x,y,.95,body,'class="fs-district"')]);
   occupied.push(x+12);used.push(x);
  });
 }
 const positions=[150,176,124,204,98,232,262,290,318,346,372,164,218,276,332,69];
 const n=Math.min(16,Math.max(2,2+Math.floor(Math.log10(Math.max(30,Number(v.people)||30)/30)*2.6)+Math.floor(e*.55)+Math.floor(city*4)));
 let count=0;for(let i=0;i<positions.length&&count<n;i++){const x=positions[(i+seed%3)%positions.length];if(used.some(u=>Math.abs(x-u)<21)||workCenters.some(u=>Math.abs(x-u)<(works.length>7?13:18)))continue;const y=G+(i%3)*2-3,k=Math.max(0,e-(i%4===3?2:i%3===2?1:0)),s=.72+(i%3)*.13;actors.push([y,group(x,y,s,HOUSES[k]())]);count++;}
 if(e<3)actors.push([G+4,group(44,G+3,1.02,HOUSES[0]())]);
 else if(e<7)actors.push([G+4,group(44,G+3,1.04,[0,5,11,16].map(i=>ell(i,0,2.6,1.8,'#d7c7a8',stroke('#816d57',.5))).join(''))]);
 else actors.push([G+3,group(38,G+3,1,HOUSES[4]())]);
 const pn=Math.min(12,Math.max(2,2+Math.floor(Math.log2(Math.max(1,Number(v.people)||1)/15))));
 for(let i=0;i<pn;i++){const x=33+(i*47+seed%19)%330,y=G+1+i%3*1.4;actors.push([y,person(x,y,.69+(i%3)*.08,i,e)]);}
 h+=actors.sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('');
 if(foul>.15)h+=r(0,0,W,H,'#8b765c',`opacity="${(foul*.17).toFixed(2)}"`)+[80,190,300].map((x,i)=>ell(x,46+i*9,62,9,'#75695c',`opacity="${(foul*.36).toFixed(2)}"`)).join('');
 h+=crisis(v.crisis);
 const old=previous.get(el);previous.set(el,e);
 const cls=old!==undefined&&old!==e?' class="fs-era-rise"':'';
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${E.n}の風景"${cls}>${h}</svg>`;
}
globalThis.FSScene={draw,max:10};
})();
