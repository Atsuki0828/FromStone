"""先取りの画面の流れ。 python3 tests/early_ui.py 保存先"""
import asyncio,sys
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':780});er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{const s=FSUI.s,N=FS.N;for(const t of FS.TIPS)if(t[0]!=='early')0;s.era=2;s.turn=s.eraTurn=20;s.year=-3000;s.own=Object.keys(N).filter(n=>N[n].era<=2);s.board=Array(10).fill(null);['井戸','農耕'].forEach((n,i)=>s.board[i]={n,t:0,c:1});s.pop=30;s.food=300;s.know=20;s.mat=200;FSUI.render()}")
    tap=lambda n:pg.click(f'#inv .tok[data-n="{n}"]')
    await pg.evaluate("()=>{const s=FSUI.s;FS.trials(s);s.tr.c['川']={l:['車輪','火','石','木','土','草'].filter(n=>s.own.includes(n)),x:[]};const p=FS.partners;FS.partners=(q,a)=>a==='川'?q.tr.c['川']:p(q,a)}")
    await pg.click('[data-f="先"]');await tap('川');await tap('車輪');await pg.wait_for_timeout(700);t=await pg.inner_text('#msg');print('足りない時:',t.replace('\n',' '));assert '先取りには' in t;await pg.screenshot(path=O+'/ea0.png')
    await pg.click('#msg [data-act^="proph:"]');await pg.wait_for_timeout(400);await pg.screenshot(path=O+'/ea1.png');assert await pg.locator('#sheet [data-act^="early:"]').is_disabled();await pg.click('#sheet [data-act=close]')
    await pg.evaluate("()=>{const s=FSUI.s;['帆船','灌漑','荷車'].forEach((n,i)=>s.board[i+2]={n,t:0,c:1});s.know=200;FSUI.render()}");print('図鑑の印:',await pg.inner_text('nav [data-tab=book]'))
    await pg.click('nav [data-tab=book]');await pg.locator('[data-p="水車"]').scroll_into_view_if_needed();await pg.wait_for_timeout(300);await pg.screenshot(path=O+'/ea2.png');await pg.click('[data-p="水車"]');await pg.wait_for_timeout(300);await pg.click('#sheet [data-act^="early:"]');await pg.wait_for_timeout(700);await pg.screenshot(path=O+'/ea3.png');print('実現:',(await pg.inner_text('#msg')).replace('\n',' '))
    await pg.click('#msg [data-act^="put:"]');await pg.click('#v-board .empty >> nth=0');await pg.wait_for_timeout(500);assert await pg.locator('#v-board .ah').count()==1
    await pg.reload();await pg.wait_for_timeout(2500);assert await pg.evaluate("FSUI.s.early.水車")==1;await pg.click('nav [data-tab=board]');await pg.wait_for_timeout(300);await pg.screenshot(path=O+'/ea4.png')
    print(await pg.evaluate("FSUI.s.log.at(-1).t"),er);assert not er;await b.close()
asyncio.run(main())
