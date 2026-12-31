"""古い版の保存が今の版で開けるか。 python3 tests/save.py 古い版のURL 今の版のURL"""
import asyncio,sys,json
from playwright.async_api import async_playwright
A,B=sys.argv[1:3]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=0
    for era in (0,3,6,9):
      c=await b.new_context(viewport={'width':390,'height':780});pg=await c.new_page();await pg.goto(A);await pg.wait_for_timeout(300)
      sv=await pg.evaluate('''e=>{const s=FSUI.s,N=FS.N;s.era=e;s.own=Object.keys(N).filter(n=>N[n].era<e||N[n].era===0);s.board=Array(FS.E[e].slots).fill(null);s.own.slice(-6).forEach((n,i)=>s.board[i]={n,t:1,c:5});s.pop=FS.E[e].pop;s.food=100;s.turn=40;s.eraTurn=35;s.year=FS.E[e].y;const d=JSON.parse(localStorage.getItem('fromstone.v1'));d.s=s;return JSON.stringify(d)}''',era)
      q=await c.new_page();errs=[];q.on('pageerror',lambda e:errs.append(str(e)));await q.goto(B);await q.evaluate("v=>localStorage.setItem('fromstone.v1',v)",sv);await q.reload();await q.wait_for_timeout(800);await q.evaluate("document.querySelector('#dlg').open&&document.querySelector('#sheet [data-act=close]').click()")
      for t in ('board','craft','world','book'): await q.click(f'nav [data-tab={t}]')
      for _ in range(12):
        await q.click('#turn');await q.wait_for_timeout(40)
        for _ in range(30):
          if not await q.evaluate("document.querySelector('#dlg').open"):
            await q.wait_for_timeout(40) # 次の札が続けて出ることがある
            if not await q.evaluate("document.querySelector('#dlg').open"):break
          x=q.locator('#sheet [data-act^="evt:"]:not([disabled])')
          if await x.count(): await x.first.click();continue
          if await q.locator('#sheet [data-act=cont]').count(): await q.click('#sheet [data-act=cont]');continue
          if await q.locator('#sheet [data-relic]').count(): break
          x=q.locator('#sheet [data-act=close]')
          if not await x.count(): x=q.locator('#sheet .pick button:not([disabled]), #sheet .act button:not([disabled])') # 分かれ道や使者など、選ぶまで閉じない札
          await x.last.click()
        if await q.evaluate('!!FSUI.s.over'):break
      r=await q.evaluate("[FSUI.s.era,FSUI.s.turn,FSUI.s.over,FSUI.s.gov,FSUI.s.world,[FSUI.s.pop,FSUI.s.food,FSUI.s.mat,FSUI.s.stab,FSUI.s.env].every(Number.isFinite)]")
      print('保存の時代',era,'→',r,errs);bad+=len(errs)+(not r[-1])
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
