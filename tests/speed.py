"""終盤の操作の重さを、4倍遅い端末の想定で測る。 python3 tests/speed.py URL"""
import asyncio,sys
from playwright.async_api import async_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8123/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True);pg=await c.new_page();await pg.goto(U);await pg.wait_for_timeout(3000)
    cd=await c.new_cdp_session(pg);await cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
    print(await pg.evaluate('''async()=>{const s=FSUI.s,N=FS.N;s.era=9;s.own=Object.keys(N).filter(n=>N[n].era<=9);s.board=Array(20).fill(null);s.own.slice(180,200).forEach((n,i)=>s.board[i]={n,t:0,c:1});s.pop=400;s.know=900;s.mat=900;
      const paint=()=>new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q))),out=[];document.querySelector('nav [data-tab=craft]').click();await paint();await new Promise(r=>setTimeout(r,1500));
      const t=async(n,f)=>{const a=performance.now();f();await paint();out.push(n+' '+(performance.now()-a).toFixed(0)+'ms');await new Promise(r=>setTimeout(r,300))};
      await t('駒1を押す',()=>document.querySelectorAll('#inv .tok')[3].click());await t('駒2を押す',()=>document.querySelectorAll('#inv .tok')[9].click());
      await t('盤面へ',()=>document.querySelector('nav [data-tab=board]').click());await t('合成へ',()=>document.querySelector('nav [data-tab=craft]').click());await t('図鑑へ',()=>document.querySelector('nav [data-tab=book]').click());return out.join('  ')}'''));await b.close()
asyncio.run(main())
