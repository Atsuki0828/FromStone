"""小競り合い・助太刀・連合・和の結び方の画面。 python3 tests/fray_ui.py 保存先"""
import asyncio,sys,re,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
SET=re.search(r"SET='''(.*?)'''",open(os.path.join(os.path.dirname(__file__),'world_ui.py')).read(),re.S).group(1)
CALM="s.crisis=null;s.next=s.turn+30;s.event=null;s.know=5;s.eraTurn=s.turn;s.w2.req=null;s.w2.reqAt=s.turn+30;s.w2.raidT=s.turn+9;"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h in [(390,780),(360,640),(1200,800)]:
      c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
      await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(900);await ev(SET,5)
      async def shot(x): await pg.wait_for_timeout(150);await pg.screenshot(path=f'{O}/fr{w}{x}.png');assert await ev("[...document.querySelectorAll('#sheet *')].every(e=>e.closest('.scroll,.bar')||e.getBoundingClientRect().right<=innerWidth+1)"),'はみ出し '+x
      async def tips():
        while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      async def clear():
        for _ in range(12):
          if not await ev("document.querySelector('#dlg').open"):
            await pg.wait_for_timeout(60)
            if not await ev("document.querySelector('#dlg').open"): return
          await pg.locator('#sheet .act button:not([disabled]),#sheet .pick button:not([disabled])').last.click()
      act=lambda a:pg.locator(f'#sheet [data-act^="{a}"]:not([disabled])')
      await ev("()=>{const s=FSUI.s,V=FS.w2,w=s.w2;w.wars=[];w.lord=null;for(const k of V.alive(w)){w.na[k].met=true;w.na[k].lord=null;w.na[k].plan=null}[window.A,window.B,window.C]=V.alive(w);s.mat=300;FSUI.render()}")
      await pg.click('nav [data-tab=world]');await tips()
      # 小競り合い：装備を見てから戻り、3つの返事
      for i,a in enumerate(('fight','parley','yield')):
        await ev("()=>{const s=FSUI.s;s.w2.req={k:'raid',i:A,s:s.turn,z:1};FSUI.render()}");await pg.locator('#v-world [data-act=wreq]').click();assert '小競り合い' in await pg.inner_text('#sheet h2');assert await act('ans:').count()==3
        if i==0: await shot('a');await act('arms:').click();await pg.click('nav [data-tab=world]');await pg.locator('#v-world [data-act=wreq]').click()
        await act('ans:'+a).click();await pg.wait_for_timeout(100)
        if i==0: await shot('b')
        await act('close').click();assert await ev("FSUI.s.w2.req")==None
      # 助太刀
      await ev("()=>{const s=FSUI.s,w=s.w2;"+CALM+"w.na[A].ally=true;w.na[A].t=70;FS.w2.war(s,B,A,'国境を広げる');s.w2.req={k:'aid',i:A,e:B,s:s.turn,al:1};FSUI.render()}");await pg.locator('#v-world [data-act=wreq]').click();assert '盟友' in await pg.inner_text('#sheet h2');await shot('c');await act('ans:send').click();await act('close').click()
      assert '助太刀' in await pg.inner_text('#v-world .war h3');await pg.click('#turn');await pg.wait_for_timeout(200);await clear();await pg.click('nav [data-tab=world]')
      if await ev("!!FS.aidWar(FSUI.s)"): assert await ev("!!FS.aidWar(FSUI.s).am");await pg.locator('#v-world .war').first.scroll_into_view_if_needed();await pg.screenshot(path=f'{O}/fr{w}d.png')
      # 和の結び方
      await ev("()=>{const s=FSUI.s,w=s.w2;"+CALM+"w.wars=[];w.act=0;const A0=FS.atlas(s),L=A0.C[w.na[0].home].nb.filter(i=>A0.C[i].land&&A0.C[i].t!=='山脈');w.own[L[0]]=C;w.na[C].ally=false;FS.w2.war(s,0,C,'');const x=FS.w2.warOf(w,0,C);x.p=5;x.t=3;w.na[B].lord=C;FSUI.render()}")
      await pg.locator('#v-world .war').first.click();t=await pg.inner_text('#sheet');assert '譲らせて' in t and '償い' in t and '解き放って' in t;await pg.locator('#sheet [data-act^="deed:"]').first.scroll_into_view_if_needed();await shot('e');await act('deed:').filter(has_text='償い').click();await shot('f');await act('close').click();assert await ev("!FS.w2.warOf(FSUI.s.w2,0)")
      # 戦の目的を選んで攻める
      await ev("()=>{const s=FSUI.s,w=s.w2;"+CALM+"w.calm=0;w.wars=[];w.act=0;w.peace=0;w.na[C].truce={};w.na[C].lord=null;w.na[B].lord=C;FSUI.render()}");await ev("()=>document.querySelector(`[data-act='nat:${C}']`).click()");await act('sure:').first.click();assert await act('deed:').count()>=2;assert '攻める側' in await pg.inner_text('#sheet');await shot('h');await act('deed:').filter(has_text='解き放つ').click();await act('close').click();assert await ev("FS.w2.warOf(FSUI.s.w2,0,C).aim.k")=='free';assert '目的' in await pg.inner_text('#v-world .war')
      # 連合の知らせ
      await ev("()=>{const s=FSUI.s,w=s.w2;"+CALM+"w.calm=0;w.wars=[];w.na.forEach((c,k)=>{if(k){c.t=0;c.ally=false;c.lord=null;c.truce={}}});s.diff='過酷';for(let i=0;i<w.own.length&&FS.w2.cellsOf(w,0).length<14;i++)if(FS.atlas(s).C[i].land&&(w.own[i]<0||!w.na.some((c,k)=>k&&c.home===i)))w.own[i]=0;FS.w2.war(s,0,C,'');FS.w2.warOf(w,0,C).t=2;const lg=FS.league;FS.league=()=>[A,B];w.lgT=-99;w.rs=1;FSUI.render()}")
      ok=False
      for _ in range(25):
        await ev("()=>{const w=FSUI.s.w2;w.lord=null;w.lgT=-99;w.na[C].lord=null;w.na[C].dead=0;const mine=FS.w2.cellsOf(w,0).filter(i=>i!==w.na[0].home);while(FS.w2.cellsOf(w,C).length<4&&mine.length>1)w.own[mine.pop()]=C;if(!FS.w2.cellsOf(w,C).includes(w.na[C].home))w.na[C].home=FS.w2.cellsOf(w,C)[0];if(!FS.w2.warOf(w,0,C)){w.wars=w.wars.filter(x=>x.a&&x.d);FS.w2.war(FSUI.s,0,C,'')}const x=FS.w2.warOf(w,0,C);x.t=2;x.p=0;x.co=null}")
        await ev("()=>{const s=FSUI.s;"+CALM+"FSUI.render()}");await pg.click('#turn');await pg.wait_for_timeout(180)
        for _ in range(8): # ほかの札の後ろに並ぶことがある
          if not await ev("document.querySelector('#dlg').open"): break
          if '援軍が来た' in await pg.inner_text('#sheet h2'): ok=True;await shot('g');await clear();break
          await pg.locator('#sheet .act button:not([disabled]),#sheet .pick button:not([disabled])').last.click();await pg.wait_for_timeout(90)
        if ok: break
        await clear()
      assert ok,'連合の札'
      print(w,'エラー',er);bad+=er;await c.close()
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
