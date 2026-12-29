"""見えているボタンを無作為に押し続ける。 python3 tests/monkey.py 回数 種"""
import asyncio,sys,random
from playwright.async_api import async_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 1500;SEED=int(sys.argv[2]) if len(sys.argv)>2 else 1
JS='''([r1,r2,era])=>{const d=document.querySelector('#dlg'),root=d.open?d:document;
 let l=[...root.querySelectorAll('button:not([disabled])')].filter(b=>b.offsetParent&&!(d.open&&!d.contains(b)));
 if(!l.length)return 'ボタンが無い '+(d.open?d.innerText.slice(0,80):'');
 const w=l.map(b=>b.id==='turn'?6:b.dataset.act==='close'?2:b.dataset.tab?1.5:/^(new|ask|begin|slot|daily)/.test(b.dataset.act||'')?.02:1);let x=r1*w.reduce((a,b)=>a+b);let i=0;while((x-=w[i])>0)i++;
 const b=l[i];const n=b.id||JSON.stringify(b.dataset);b.click();
 const s=FSUI.s;if(!s)return '';for(const k of ['pop','food','mat','know','stab','env','year','ap'])if(!Number.isFinite(s[k]))return '数値が壊れた '+k+' '+n;
 if(s.ap<0||s.mat<-1e-6||s.know<-1e-6)return '負の値 '+n+' '+[s.ap,s.mat,s.know];
 const o=s.board.filter(Boolean).map(c=>c.n);if(new Set(o).size!==o.length)return '重複配置 '+n;
 if(document.documentElement.scrollWidth>innerWidth)return '横にはみ出し '+n;return ''}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for k in range(4):
      R=random.Random(SEED*100+k);c=await b.new_context(viewport={'width':[390,360,1200,390][k],'height':780});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(250)
      st=[0,4,7,9][k]
      if st: await pg.evaluate('''e=>{const s=FSUI.s,N=FS.N;s.era=e;s.own=Object.keys(N).filter(n=>N[n].era<=e);s.board=Array(FS.E[e].slots).fill(null);s.pop=FS.E[e].pop;s.food=300;s.mat=300;s.know=300;s.year=FS.E[e].y;s.turn=40;s.eraTurn=40;FSUI.render()}''',st)
      for i in range(N):
        m=await pg.evaluate(JS,[R.random(),R.random(),0])
        if i%7==0: await pg.wait_for_timeout(8)
        if i%400==399: await pg.reload();await pg.wait_for_timeout(200)
        if m or er: bad.append((k,i,m,er[:2]));break
      s=await pg.evaluate("(()=>{const s=FSUI.s;return s?[s.era,s.turn,s.own.length,s.over,JSON.stringify(s).length]:null})()");print('猿',k,'開始時代',st,'→',s,'問題',m or er or 'なし');await c.close()
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
