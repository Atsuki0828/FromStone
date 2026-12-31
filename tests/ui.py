"""画面の通しテスト。 python3 tests/ui.py [保存先]  （http://127.0.0.1:8123 で配信しておく）"""
import asyncio,sys,random
from playwright.async_api import async_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp'
async def play(b,w,h,seed,turns):
  c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=w<800);pg=await c.new_page();errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('response',lambda r:errs.append(f'{r.status} {r.url}') if r.status>=400 and '127.0.0.1' in r.url else None)
  await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(300);R=random.Random(seed);shots=set()
  async def clear():
    for _ in range(16):
      if not await pg.evaluate("document.querySelector('#dlg').open"):
        await pg.wait_for_timeout(45)
        if not await pg.evaluate("document.querySelector('#dlg').open"):return
      t=await pg.inner_text('#sheet h2')
      if len(shots)<40 and t not in shots:
        shots.add(t)
      o=pg.locator('#sheet [data-act^="take:"]')
      if await o.count(): await o.nth(R.randrange(3)).click();continue
      o=pg.locator('#sheet [data-act^="pickm:"]')
      if await o.count() and R.random()<.7: await o.nth(R.randrange(await o.count())).click();continue
      o=pg.locator('#sheet [data-act^="showto:"]:not([disabled])')
      if await o.count(): await o.nth(R.randrange(await o.count())).click();continue
      o=pg.locator('#sheet [data-act^="ans:"]:not([disabled])')
      if await o.count(): await o.nth(R.randrange(await o.count())).click();continue
      o=pg.locator('#sheet [data-act^="evt:"]:not([disabled])')
      if await o.count(): await o.nth(R.randrange(await o.count())).click();continue
      z=pg.locator('#sheet [data-act=begin]')
      if await z.count(): await pg.locator('#sheet [data-act^="nw:"]').nth(R.randrange(7)).click();await pg.locator('#sheet [data-act=begin]').click();continue
      r=pg.locator('#sheet [data-relic]')
      if await r.count(): await r.first.click();continue
      k=pg.locator('#sheet [data-act=beyond]')
      if await k.count(): await pg.screenshot(path=f'{OUT}/win1.png');await k.click();continue
      k=pg.locator('#sheet [data-act=cont]')
      if await k.count(): await pg.screenshot(path=f'{OUT}/win2.png');await k.click();continue
      await pg.locator('#sheet [data-act=close]').last.click()
    raise Exception('札が閉じない')
  for t in range(turns):
    while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
    # 合成：実際に駒を2回押す
    for _ in range(3):
      p=await pg.evaluate("(()=>{const s=FSUI.s;if(FS.limited(s)){if(!FS.trials(s))return null;for(const a of FS.focus(s)){const c=FS.partners(s,a),l=c.l.filter(b=>!c.x.includes(b));return [a,Math.random()<.3?l[0]:l.find(b=>{const n=FS.R[FS.key(a,b)];return n&&!s.own.includes(n)})]}return null}const w=FS.ways(s);return w.length?w[0].r:null})()")
      if not p:break
      await pg.click('nav [data-tab=craft]')
      if await pg.evaluate('FS.limited(FSUI.s)') and await pg.locator('#tri [data-act=clr]').count(): await pg.click('#tri [data-act=clr]')
      for n in p: await pg.locator(f'#inv .tok[data-n="{n}"]').click()
    await pg.click('nav [data-tab=board]')
    for f in ('産業','学術','社会','軍事','内政'):
      if await pg.locator('.ftabs:visible').count() and (R.random()<.3 or f=='内政'):
        await pg.click(f'[data-act="field:{f}"]');v=pg.locator('#v-board [data-act=pushidea],#v-board [data-act^="study:"]:not(.on),#v-board .pick [data-act^="law:"],#v-board [data-act^="staff:"]:not([disabled]),#v-board [data-act^="form:"]:not([disabled])')
        if f!='内政' and await v.count():
          await v.nth(R.randrange(await v.count())).click();z=pg.locator('#sheet [data-act^="lawset:"]')
          if await pg.evaluate("document.querySelector('#dlg').open") and await z.count(): await z.first.click()
          await clear()
    for _ in range(3):
      i=await pg.evaluate("FSUI.s.board.indexOf(null)")
      if i<0 or i%2 or not await pg.evaluate("FSUI.s.ap"):
        x=pg.locator('#v-board [data-act=idea]')
        if not await x.count():break
        await x.click();await clear();continue
      c0=pg.locator(f'#v-board [data-i="{i}"]');filled='empty' not in (await c0.get_attribute('class'));await c0.click()
      if filled: await pg.click(f'[data-act="swap:{i}"]')
      row=pg.locator('#sheet .row:not(.no)')
      if not await row.count(): await clear();break
      await row.first.click();await clear()
    if t%3==1:
      await pg.click('nav [data-tab=world]')
      while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      v=pg.locator('#v-world .nats button:not([disabled])');k=pg.locator('#v-world [data-act^="cell:"]:not([disabled])')
      if await v.count() and (R.random()<.6 or not await k.count()):
        await v.nth(R.randrange(await v.count())).click();d=pg.locator('#sheet [data-act^="talk:"]:not([disabled]),#sheet [data-act^="deed:"]:not([disabled]),#sheet [data-act^="arms:"]:not([disabled])')
        if await d.count():
          await d.nth(R.randrange(await d.count())).click();o=pg.locator('#sheet [data-act^="pickm:"],#sheet [data-act^="eqbest:"]:not([disabled])')
          if await o.count(): await o.nth(R.randrange(await o.count())).click()
        await clear()
      elif await k.count():
        await k.first.click();z=pg.locator('#sheet [data-act^="settle2:"]:not([disabled])')
        if await z.count(): await z.click()
        await clear()
      for a in ('news','miles'): await pg.locator(f'#v-world [data-act={a}]').click();await clear()
      await pg.click('nav [data-tab=board]')
      if await pg.locator('.ftabs:visible').count():
        await pg.click('[data-act="field:社会"]');await pg.click('#v-board [data-act=gov]');g=pg.locator('#sheet [data-act^="setgov:"]:not([disabled])');await g.nth(R.randrange(await g.count())).click();await clear()
    if t%9==7:
      await pg.click('#menuBtn');await pg.click('[data-act=ann]');bb=await pg.locator('#chart svg').first.bounding_box() if await pg.locator('#chart').count() else None
      if bb: await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+20)
      await pg.screenshot(path=f'{OUT}/ann{w}.png');await clear();await pg.click('#menuBtn');await pg.click('[data-act=ach]');await clear()
    if t%9==5: await pg.click('nav [data-tab=book]');await pg.locator('#v-book .tok').last.click();await clear()
    await pg.click('#turn');await pg.wait_for_timeout(30);await clear()
    sw=await pg.evaluate('document.documentElement.scrollWidth')
    if sw>w: errs.append(f'横にはみ出し {sw}>{w} {t}手目')
    if errs or await pg.evaluate('!!FSUI.s.won2'):break
    if t==turns//2: await pg.reload();await pg.wait_for_timeout(200);await clear()
  st=await pg.evaluate("(()=>{const s=FSUI.s;return [s.era,s.turn,s.own.length,!!s.won+'/'+!!s.won2,s.gov,'土地'+FS.w2.cellsOf(s.w2,0).length,(s.ends||[]).join('・')||'-',s.evs.length].join(' ')})()")
  await clear();await pg.screenshot(path=f'{OUT}/play{w}.png');await pg.click('#menuBtn');await pg.click('[data-act=ask]');await pg.click('[data-act=new]');await pg.screenshot(path=f'{OUT}/new{w}.png');await clear()
  assert await pg.evaluate('FSUI.s.turn')==1,'新しい周回が始まらない'
  print(w,'時代 手 発明 勝利 政体 文明 出来事 =',st,'札の種類',len(shots),'エラー',errs);await c.close();return errs
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h,s,t in [(390,780,1,int(sys.argv[2]) if len(sys.argv)>2 else 45),(360,640,2,20),(1200,800,3,15)]: bad+=await play(b,w,h,s,t)
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
