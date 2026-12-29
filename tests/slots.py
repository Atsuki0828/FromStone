"""保存枠と今日の大地の確認。 python3 tests/slots.py"""
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':780});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(300)
    st=lambda:pg.evaluate("[FSUI.s.world,FSUI.s.turn,FSUI.s.seed0]")
    async def m(a): await pg.click('#menuBtn');await pg.click(f'#sheet [data-act="{a}"]')
    for _ in range(2): await pg.click('#turn');await pg.wait_for_timeout(50)
    a=await st();await m('slots');await pg.screenshot(path='/tmp/sl.png');await pg.click('[data-act="slot:1"]')
    await pg.click('[data-act="nw:火の山の島"]');await pg.click('[data-act=begin]');x=await st();assert x[0]=='火の山の島' and x[1]==1,x
    await m('slots');await pg.click('[data-act="slot:0"]');assert await st()==a,'枠1が変わった'
    await m('dailys');await pg.screenshot(path='/tmp/da.png');await pg.click('[data-act=daily]');d=await st();await pg.reload();await pg.wait_for_timeout(300);assert await st()==d,'再読込で変わった'
    await m('slots');t=await pg.inner_text('#sheet');assert '火の山の島' in t and t.count('手')>=3,t
    await pg.click('[data-act="slot:1"]');assert (await st())[0]=='火の山の島'
    await m('dailys');await pg.click('[data-act=daily]');print(await pg.inner_text('#toast'))
    # 空き枠で「やめる」を押しても壊れない
    await pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('fromstone.v1'));d.slots[2]=null;localStorage.setItem('fromstone.v1',JSON.stringify(d))}");await pg.reload();await pg.wait_for_timeout(200)
    await m('slots');await pg.click('[data-act="slot:2"]');await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);print('空き枠でやめた後',await st());await pg.click('nav [data-tab=board]')
    print('エラー',er);assert not er;await b.close()
asyncio.run(main())
