/* 公開用の組み立て。 node tools/pack.js 出力先
   数百枚の画像を art/pack.json 1つにまとめ、起動後に読み込む。画像が届くまでは漢字の印で遊べる */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'dist');
require('../art/manifest.js');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'art'),{recursive:true});fs.mkdirSync(path.join(out,'src'));
fs.copyFileSync(path.join(root,'index.html'),path.join(out,'index.html'));
for(const f of fs.readdirSync(path.join(root,'src')))fs.copyFileSync(path.join(root,'src',f),path.join(out,'src',f));
/* 遊びに要る順に分ける。画面の部品（ui）があれば最初に読む */
const G=[...(FS_ART.ui&&Object.keys(FS_ART.ui).length?[['ui']]:[]),['eras','tokens'],['worlds','works','govs','civs'],['crises','scenes','events']];let n=0,mb=0;
const rest=Object.keys(FS_ART).filter(k=>!G.flat().includes(k));if(rest.length)G.push(rest);
G.forEach((ks,i)=>{const rows=[];for(const k of ks)for(const x in FS_ART[k]||{}){const p=path.join(root,FS_ART[k][x]);rows.push(JSON.stringify({k,n:x,t:'image/'+path.extname(p).slice(1),b:fs.readFileSync(p).toString('base64')}))}
  const f=path.join(out,`art/pack-${i+1}.json`);fs.writeFileSync(f,'[\n'+rows.join(',\n')+'\n]');n+=rows.length;mb+=fs.statSync(f).size/1e6});
fs.writeFileSync(path.join(out,'art/manifest.js'),`/* tools/pack.js が作る。画像をまとめたファイルから順に取り出す */
globalThis.FS_ART={tokens:{},eras:{},works:{},govs:{},worlds:{},civs:{},crises:{},scenes:{},events:{}};
(async()=>{for(let i=1;i<=${G.length};i++){for(let t=0;t<3;t++){try{const r=await fetch('art/pack-'+i+'.json');if(!r.ok)throw 0;
  for(const x of await r.json()){const s=atob(x.b),a=new Uint8Array(s.length);for(let j=0;j<s.length;j++)a[j]=s.charCodeAt(j);(FS_ART[x.k]??={})[x.n]=URL.createObjectURL(new Blob([a],{type:x.t}))}
  globalThis.FSUI?.render();globalThis.FSUI?.fill?.();break}catch{await new Promise(r=>setTimeout(r,2000))}}}})();
`);
console.log(n+'枚',mb.toFixed(1)+'MB');
