"""世界の仕組みが無い周（v1）の保存でも、今の画面と手番が動くか。 python3 tests/old_save.py"""
import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=0
    for era in (1,4,8):
      pg=await b.new_page(viewport={'width':390,'height':780});er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(700)
      await pg.evaluate("""e=>{const s=FSUI.s,N=FS.N;for(const k of ['w2','mk','far','tl','eq','way','prep'])delete s[k];s.era=e;s.own=Object.keys(N).filter(n=>N[n].era<e&&!N[n].path&&!N[n].dip);s.board=Array(FS.E[e].slots).fill(null);s.own.slice(-8).forEach((n,i)=>s.board[i]={n,t:1,c:5});s.pop=FS.E[e].pop;s.food=200;s.turn=40;s.eraTurn=35;s.crisis={n:'干ばつ',in:2};const d=JSON.parse(localStorage['fromstone.v1']);d.s=s;localStorage['fromstone.v1']=JSON.stringify(d)}""",era)
      await pg.goto('about:blank');await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(700);assert not await pg.evaluate("!!FSUI.s.w2")
      async def clear():
        for _ in range(20):
          while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
          if not await pg.evaluate("document.querySelector('#dlg').open"):
            await pg.wait_for_timeout(50)
            if not await pg.evaluate("document.querySelector('#dlg').open"): return
          await pg.locator('#sheet .act button:not([disabled]),#sheet .pick button:not([disabled]),#sheet [data-relic]').last.click()
      for t in range(14):
        for x in ('board','craft','world','book'): await pg.click(f'nav [data-tab={x}]');await clear()
        await pg.click('#goal');await clear();await pg.click('#turn');await pg.wait_for_timeout(40);await clear()
        if await pg.evaluate("!!FSUI.s.over"): break
      print('時代',era,'→',await pg.evaluate("[FSUI.s.era,FSUI.s.turn,FSUI.s.over]"),'エラー',er);bad+=len(er)
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
