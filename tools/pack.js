/* 公開用の組み立て。 node tools/pack.js 出力先
   数百枚の画像を art/pack.json 1つにまとめ、起動後に読み込む。画像が届くまでは漢字の印で遊べる */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'dist');
require('../art/manifest.js');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'art'),{recursive:true});fs.mkdirSync(path.join(out,'src'));
fs.copyFileSync(path.join(root,'index.html'),path.join(out,'index.html'));
for(const f of fs.readdirSync(path.join(root,'src')))fs.copyFileSync(path.join(root,'src',f),path.join(out,'src',f));
const rows=[];for(const k in FS_ART)for(const n in FS_ART[k]){const p=path.join(root,FS_ART[k][n]);rows.push(JSON.stringify({k,n,t:'image/'+path.extname(p).slice(1),b:fs.readFileSync(p).toString('base64')}))}
fs.writeFileSync(path.join(out,'art/pack.json'),'[\n'+rows.join(',\n')+'\n]');
fs.writeFileSync(path.join(out,'art/manifest.js'),`/* tools/pack.js が作る。画像を1つのファイルから取り出す */
globalThis.FS_ART={tokens:{},eras:{},works:{},govs:{},crises:{},scenes:{}};
fetch('art/pack.json').then(r=>r.json()).then(l=>{for(const x of l){const s=atob(x.b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);(FS_ART[x.k]??={})[x.n]=URL.createObjectURL(new Blob([a],{type:x.t}))}globalThis.FSUI?.render();globalThis.FSUI?.fill?.()}).catch(()=>{});
`);
console.log(rows.length+'枚',(fs.statSync(path.join(out,'art/pack.json')).size/1e6).toFixed(1)+'MB');
