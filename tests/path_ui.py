"""道・地図・結末の画面。 python3 tests/path_ui.py 保存先"""
import asyncio,sys
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
SET='''e=>{const s=FSUI.s,N=FS.N,E=FS.E;s.era=e;s.turn=s.eraTurn=40;s.next=999;s.evNext=999;s.crisis=null;s.year=E[e].y;s.own=Object.keys(N).filter(n=>N[n].era<=e&&!N[n].path);s.board=Array(E[e].slots).fill(null);for(let i=0;i<s.board.length;i++){const n=FS.recommend(s,i,'')[0];s.board[i]={n,t:0,c:1}}E[e].keys.slice(0,2).forEach((n,i)=>{if(!s.board.some(c=>c.n===n))s.board[i]={n,t:0,c:1}});s.pop=FS.popNeed(s)+20;s.food=300;s.mat=900;s.know=900;s.stab=80;FSUI.render()}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h in [(390,780),(360,640),(1200,800)]:
      c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
      await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(1500);await ev(SET,2)
      async def tips():
        while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      shot=lambda n:pg.screenshot(path=f'{O}/pa{w}{n}.png')
      await pg.click('#turn');await pg.wait_for_timeout(700);assert '分かれ道' in await pg.inner_text('#sheet h2');assert await pg.locator('#sheet [data-act^="take:"]').count()==3;await shot('a')
      await pg.locator('#sheet [data-act^="take:"]').first.click();await pg.wait_for_timeout(400);assert '鉄器時代' in await pg.inner_text('#sheet h2');inv=await ev('Object.keys(FSUI.s.pathInv)[0]');path=await ev('FS.path(FSUI.s)')
      await pg.locator('#sheet [data-act=close]').click();await pg.click('nav [data-tab=world]');await tips();await pg.wait_for_timeout(2600);await shot('b')
      x=await ev('[...Array(20).keys()].filter(i=>FS.canSettle(FSUI.s,i)).sort((a,b)=>!!FS.mapCells(FSUI.s)[b].f-!!FS.mapCells(FSUI.s)[a].f)[0]');await pg.click(f'[data-m="{x}"]');await pg.wait_for_timeout(300);await shot('c');await pg.click('#sheet [data-act^="settle:"]');await pg.wait_for_timeout(300);assert await ev('FSUI.s.map.o.length')==2
      y=await ev('[...Array(20).keys()].find(i=>FS.canSettle(FSUI.s,i))');await pg.click(f'[data-m="{y}"]');assert await pg.locator('#sheet [data-act^="settle:"]').is_disabled();await pg.click('#sheet [data-act=close]')
      # 専用発明を合成で見つける
      await ev("()=>{const s=FSUI.s;for(const n in FS.N)if(FS.N[n].era<=3&&!FS.N[n].path&&!s.own.includes(n))s.own.push(n)}")
      a=await ev(f"FS.N['{inv}'].rec.find(r=>r.every(x=>FSUI.s.own.includes(x)))");await ev(f"()=>{{const s=FSUI.s;FS.trials(s);const a='{a[0]}';s.tr.c[a]={{l:['{a[1]}','火','石','木','土','水'].filter((x,i,l)=>l.indexOf(x)===i),x:[]}}}}")
      await pg.click('nav [data-tab=craft]');await tips();await pg.click('[data-f="残"]');await pg.click(f'#inv .tok[data-n="{a[0]}"]');await pg.click(f'#inv .tok[data-n="{a[1]}"]');await pg.wait_for_timeout(300);assert await ev(f"FSUI.s.own.includes('{inv}')");await pg.click('nav [data-tab=book]');await tips();await pg.locator('#v-book .ph').first.scroll_into_view_if_needed();await pg.wait_for_timeout(300);await shot('d')
      # あとで決める → 目標欄から選ぶ
      await ev(SET,4);await pg.click('#turn');await pg.wait_for_timeout(300);await pg.locator('#sheet [data-act=close]').click();await pg.wait_for_timeout(300);await pg.locator('#sheet [data-act=close]').click();await pg.click('#goal');assert await pg.locator('#sheet [data-act^="take:"]').count()==3;await pg.locator(f'#sheet [data-act="take:{path}"]').click();await pg.wait_for_timeout(200);assert await ev("!document.querySelector('#dlg').open") and abs(await ev(f"FS.pathLv(FSUI.s,'{path}')")-.2)<1e-9
      # 結末
      await ev(SET,9);await ev("()=>{const s=FSUI.s;s.paths.push({e:7,p:'学問'});s.civs.forEach(c=>{c.met=true;c.pact=true;c.rel=90;c.era=9});s.greenT=6;const i=FS.mapCells(s).findIndex(x=>x.f==='港');FSUI.render()}")
      await pg.click('nav [data-tab=world]');await tips();await pg.wait_for_timeout(300);await shot('e');await ev("()=>{const s=FSUI.s;s.map.o.push(FS.mapCells(s).findIndex(x=>x.f==='港'));FSUI.render()}")
      t='#stay' if await pg.locator('#stay').is_visible() else '#turn';await pg.click(t);await pg.wait_for_timeout(500);print(w,await pg.inner_text('#sheet h2'),await ev('JSON.stringify([FSUI.s.ends,FS.pathName(FSUI.s)])'));assert '交易網' in await pg.inner_text('#sheet h2');await shot('f');await pg.click('#sheet [data-act=cont]')
      await pg.reload();await pg.wait_for_timeout(800);assert await ev('FSUI.s.ends.length')==1 and await ev('document.documentElement.scrollWidth')<=w;print(w,'エラー',er);bad+=er;await c.close()
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
