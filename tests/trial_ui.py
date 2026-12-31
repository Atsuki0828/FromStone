"""試作の画面の流れ（AIは模擬）。 python3 tests/trial_ui.py 保存先"""
import asyncio,sys
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
AI='''globalThis.claude={use:async n=>n==='sample'?Object.assign(async()=>({text:''}),{json:async()=>({name:'試験の発明',kanji:'試',era:3,category:'技',tags:['工'],strong:'資材',weak:'',desc:'試しに作ったもの'})}):null}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h,ai in [(390,780,0),(360,640,1),(1200,800,0)]:
      c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
      if ai: await pg.add_init_script(AI)
      await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(1500)
      await pg.evaluate("()=>{const s=FSUI.s,N=FS.N;s.era=5;s.turn=s.eraTurn=40;s.next=99;s.own=Object.keys(N).filter(n=>N[n].era<5);s.board=Array(FS.E[5].slots).fill(null);s.pop=60;s.food=400;s.know=300;s.mat=300;FSUI.render()}")
      ev=lambda x:pg.evaluate(x);text=lambda:pg.inner_text('#msg');tag=f'{O}/tr{w}'
      while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      assert await pg.locator('#inv .tok').count()==12;await pg.screenshot(path=tag+'a.png')
      a=await pg.locator('#inv .tok').first.get_attribute('data-n');await pg.locator('#inv .tok').first.click();assert await pg.locator('#inv .tok').count()==6;await pg.wait_for_timeout(500);await pg.screenshot(path=tag+'b.png')
      if ai:
        assert await pg.locator('[data-act=mix]').count();await pg.click('[data-act=mix]');n=await pg.locator('#inv .tok').count();assert n>100
        x=await ev(f"FSUI.s.own.find(b=>b!=='{a}'&&!FS.R[FS.key('{a}',b)])");await pg.click(f'#inv .tok[data-n="{x}"]');await pg.wait_for_timeout(600);print('AI:',(await text()).replace('\\n',' '),'残り',await ev('FS.trials(FSUI.s)'));assert await ev("FSUI.s.own.includes('試験の発明')") and await ev('FS.trials(FSUI.s)')==2
        await pg.locator('#inv .tok').first.click();a=await ev("document.querySelector('#slots .tok').dataset.n")
      miss=await ev(f"FS.partners(FSUI.s,'{a}').l.filter(b=>!FS.R[FS.key('{a}',b)])");left=await ev('FS.trials(FSUI.s)')
      for m in miss[:left]: await pg.click(f'#inv .tok[data-n="{m}"]');await pg.wait_for_timeout(250);print(w,(await text()).replace('\\n',' ')[:90])
      await pg.wait_for_timeout(400);await pg.screenshot(path=tag+'c.png');n0=await ev('FSUI.s.own.length')
      g=await ev(f"FS.partners(FSUI.s,'{a}').l.find(b=>{{const n=FS.R[FS.key('{a}',b)];return n&&!FSUI.s.own.includes(n)}})");await pg.click(f'#inv .tok[data-n="{g}"]');assert '使い切った' in await text() and await ev('FSUI.s.own.length')==n0
      await pg.reload();await pg.wait_for_timeout(1200);assert await ev('FS.trials(FSUI.s)')==0,'読み直しても回数は戻らない'
      await ev('FSUI.s.w2.reqAt=999');await pg.click('#turn')
      for _ in range(6):
        await pg.wait_for_timeout(120);await ev("()=>{const d=document.querySelector('#dlg');if(d.open)d.close();FSUI.s.event=null}");assert await ev('FS.trials(FSUI.s)')==3
      await pg.click('nav [data-tab=craft]')
      while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      await pg.click('[data-f="残"]');await pg.click(f'#inv .tok[data-n="{a}"]');assert await pg.locator('#inv .tok.tried').count()>=2;assert '手がかり' in await text();await pg.click(f'#inv .tok[data-n="{g}"]');await pg.wait_for_timeout(600);await pg.screenshot(path=tag+'d.png');print(w,'当たり:',(await text()).replace('\\n',' ')[:60])
      for f in ['先','新','@産業','@軍事','']: await pg.click(f'[data-f="{f}"]')
      await pg.fill('#find','水') if await pg.locator('#find').is_visible() else None
      assert await ev('document.documentElement.scrollWidth')<=w;print(w,'エラー',er);bad+=er;await c.close()
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
