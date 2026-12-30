"""大地ごとに、画面のボタンだけで最後まで遊ぶ。 python3 tests/worlds_ui.py 大地の番号 [きびしさ]"""
import asyncio,sys,random
from playwright.async_api import async_playwright
W=int(sys.argv[1]);D=sys.argv[2] if len(sys.argv)>2 else '標準'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));R=random.Random(W+7)
    await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(300)
    await pg.click('#menuBtn');await pg.click('[data-act=ask]');await pg.click('[data-act=new]');await pg.locator('[data-act^="nw:"]').nth(W).click();await pg.click(f'[data-act="nd:{D}"]');await pg.click('[data-act=begin]')
    over=False;hit=0
    async def clear():
      nonlocal over,hit
      for _ in range(12):
        if not await pg.evaluate("document.querySelector('#dlg').open"):
          await pg.wait_for_timeout(45)
          if not await pg.evaluate("document.querySelector('#dlg').open"):return
        t=await pg.inner_text('#sheet')
        if '襲われた' in t: hit+=1
        if '文明は滅びた' in t: over=True;return
        for q in ('[data-act^="take:"]','[data-act^="ans:"]:not([disabled])','[data-act^="evt:"]:not([disabled])','[data-act=beyond]','[data-act=cont]'):
          o=pg.locator('#sheet '+q);n=await o.count()
          if n: await o.nth(R.randrange(n) if 'evt' in q or 'take' in q or 'ans' in q else 0).click();break
        else: await pg.locator('#sheet [data-act=close]').last.click()
    for t in range(170):
      for _ in range(4):
        r=await pg.evaluate("(()=>{const s=FSUI.s;if(FS.limited(s)){const f=FS.focus(s);if(!FS.trials(s)||!f.length)return null;const a=f[Math.floor(Math.random()*f.length)],c=FS.partners(s,a),l=c.l.filter(b=>!c.x.includes(b));return [a,Math.random()<.5?l[Math.floor(Math.random()*l.length)]:l.find(b=>{const n=FS.R[FS.key(a,b)];return n&&!s.own.includes(n)})]}const w=FS.ways(s);return w.length?w[Math.floor(Math.random()*Math.min(6,w.length))].r:null})()")
        if not r:break
        await pg.click('nav [data-tab=craft]')
        await pg.evaluate("document.querySelector('#tri [data-act=clr]')?.click()")
        for n in r: await pg.evaluate("n=>document.querySelector('#inv .tok[data-n=\"'+n+'\"]').click()",n)
      await pg.click('nav [data-tab=board]')
      for _ in range(3):
        x=pg.locator('#v-board [data-act=idea]')
        if not await x.count():break
        await x.click();await clear()
      if t%2: 
        await pg.click('nav [data-tab=world]');await pg.click('[data-act=works]');w=pg.locator('#sheet [data-act^="work:"]:not([disabled])')
        if await w.count(): await w.first.click()
        await clear()
      if t%2:
        v=pg.locator('#v-world [data-act^="cell:"]:not([disabled])')
        if await v.count():
          await v.first.click();d=pg.locator('#sheet [data-act^="settle2:"]:not([disabled])')
          if await d.count(): await d.click()
          await clear()
      await pg.click('#turn');await pg.wait_for_timeout(25);await clear()
      if over or er or await pg.evaluate('!!FSUI.s.won2'):break
    print(await pg.evaluate("[FSUI.s.world,FSUI.s.diff,'時代'+FSUI.s.era,FSUI.s.turn+'手','発明'+FSUI.s.own.length,'事業'+(FSUI.s.works||[]).length].join(' ')"),'滅亡' if over else '2つ目の結末' if await pg.evaluate('!!FSUI.s.won2') else '途中','被害',hit,'エラー',er);await b.close()
asyncio.run(main())
