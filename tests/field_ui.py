"""5つの分野の画面（v3.0）。 python3 tests/field_ui.py 保存先"""
import asyncio,sys,re,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
SET=re.search(r"SET='''(.*?)'''",open(os.path.join(os.path.dirname(__file__),'world_ui.py')).read(),re.S).group(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h in [(390,780),(360,640),(1200,800)]:
      c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
      await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(900);await ev(SET,5)
      async def shot(x,full=False):
        await pg.wait_for_timeout(250);await pg.screenshot(path=f'{O}/fd{w}{x}.png')
        o=await ev("(()=>{const r=[];for(const e of document.querySelectorAll('#v-board *')){if(e.closest('.scroll,.chain,.tree,#cells svg'))continue;const b=e.getBoundingClientRect();if(b.width&&b.right>innerWidth+1)r.push(e.className+':'+Math.round(b.right))}return r.slice(0,4)})()");assert not o,('はみ出し',x,o)
      async def tips():
        while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      act=lambda a,r='':pg.locator(f'{r} [data-act^="{a}"]:not([disabled])')
      async def field(f): await act('field:'+f,'.ftabs').click();await tips()
      await pg.click('nav [data-tab=board]');await tips();await shot('home');assert await pg.locator('.ftabs button').count()==5
      # 産業：重点は2つまで。3つ目を選ぶと古いほうが外れる
      await field('産業');await act('pushidea').click();assert len(await ev('FSUI.s.f3.i'))==2;await shot('ind');q=await ev('FSUI.s.f3.i[1]');l=[x for x in ['動力','金属','工芸','船','陸路','造り'] if x not in await ev('FSUI.s.f3.i')][0];await act('push:'+l).click();assert await ev('FSUI.s.f3.i')==[q,l]
      await field('学術');await act('study:技術').click();assert await ev('FSUI.s.f3.a')=='技術';await shot('stu');await act('info:','.tree').first.click();assert await ev("document.querySelector('#dlg').open");await act('close','#sheet').click()
      # 社会：制度を定め、入れ替える
      await ev("()=>{const s=FSUI.s;s.f3.open={祭りの暦:1,同業組合:1,学びの義務:1,兵役:1};s.f3.law=[];FSUI.render()}");await field('社会');await shot('soc')
      for i,n in enumerate(['祭りの暦','同業組合','学びの義務']):
        await act('law:'+n,'#v-board').click();await act('lawset:','#sheet').click();await ev("FSUI.s.f3.lawAt=0");await ev("FSUI.render()")
      assert len(await ev('FSUI.s.f3.law'))==3;st=await ev('FSUI.s.stab');await act('law:兵役','#v-board').click();await act('lawset:兵役:祭りの暦','#sheet').click();assert await ev("FSUI.s.f3.law.map(x=>x.n)")==['同業組合','学びの義務','兵役'];assert await ev('FSUI.s.stab')<st
      # 軍事：平和なうちは自由
      await field('軍事');await shot('war');assert await act('acell:').count()==9
      g=await ev('FS.army(FSUI.s).g');await act('acell:0').click();await shot('cell');await act('aput:0:','#sheet .gear').first.click();g2=await ev('FS.army(FSUI.s).g');assert g2[0]!=g[0]
      await act('form:包む').click();assert await ev("FS.army(FSUI.s).st")=='包む'
      # 戦の間は1手に1か所
      await ev("()=>{const s=FSUI.s,V=FS.w2;V.war(s,FS.w2.alive(s.w2)[0],0,'国境を広げる');FSUI.render()}");await shot('war2');await act('acell:1').click();await act('aput:1:','#sheet .gear').first.click();assert await act('acell:').count()==0
      await ev("()=>{const s=FSUI.s;FS.endTurn(s);s.event=null;s.crisis=null;s.w2.req=null;FSUI.render()}");assert await act('acell:').count()==9;await shot('war3');assert await pg.locator('.rep summary').count()==1
      # 前列のほかは、情報の支えがあると見える
      await ev("()=>{const s=FSUI.s,a=FS.army(s);a.g[6]=a.g[7]=a.g[8]=null;a.au=false;FSUI.render()}");assert await pg.locator('.ac.fo').count()==3;await ev("()=>{const s=FSUI.s,a=FS.army(s);a.g[6]='斥候';FSUI.render()}");assert await pg.locator('.ac.fo').count()>3
      # 机上の戦（v3.3）：問題どおりの手数で解け、使い切ると打てない
      await ev("()=>{const s=FSUI.s;s.w2.wars=[];s.f3.dr=null;FSUI.render()}");await field('軍事');await act('drill').click();await shot('dr1');n=await ev("FS.drill(FSUI.s).max")
      for i in range(n):
        await act('dsel:','#sheet').first.click();
        if i==0: await shot('dr2')
        await act('dput:','#sheet').last.click()
        if await ev("!!FS.drill(FSUI.s).ok"): break
      if not await ev("!!FS.drill(FSUI.s).ok"): assert await act('dsel:','#sheet').count()==0;await act('dreset','#sheet').click();assert await ev("FS.drill(FSUI.s).left")==n
      await act('close','#sheet').click()
      # 型と増築（v3.1）
      await field('内政');await ev("()=>{const s=FSUI.s;s.w2.wars=[];s.mat=5000;s.turn++;s.board.fill(null);['市場','宿屋'].forEach((n,i)=>s.board[i]={n,t:0,c:1});FSUI.render()}");assert 'あと1つ' in await pg.inner_text('.kata');k=await ev("FS.kataNear(FSUI.s)[0]")
      await ev("k=>document.querySelector(`#cells [data-i=\"${k.i}\"]`).click()",k);await pg.wait_for_timeout(100);await pg.locator('#sheet [data-put]').filter(has=pg.locator('.kn')).first.click();assert await ev("FS.katas(FSUI.s).length")>0;assert await pg.locator('.kt b').count()>0;await shot('kata')
      await act('katas').first.click();assert await pg.locator('#sheet .achs li.ok').count()>0;await shot('list');await act('close','#sheet').click()
      await act('raise:','#v-board').first.click();assert await pg.locator('.cell.up1').count()==1
      await pg.click('nav [data-tab=craft]');await ev("()=>{const s=FSUI.s;FS.trials(s);s.tr.left=0;s.know=5000;FSUI.render()}");await act('retry').click();assert await ev("FS.trials(FSUI.s)")==1
      await ev("()=>{const s=FSUI.s;FS.w2.war(s,FS.w2.alive(s.w2)[0],0,'');FS.endTurn(s);s.event=null;s.crisis=null;s.w2.req=null;FSUI.render()}")
      # 世界の札からも来られる
      await pg.click('nav [data-tab=world]');await tips();await shot('wld');await act('arms:','#v-world').first.click();assert '前の戦い' in await pg.inner_text('#v-board')
      print(w,'エラー',er);bad+=er
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
