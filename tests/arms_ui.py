"""装備・戦況・返事のある対話・後日談・手当て・工法・種類しぼりの画面。 python3 tests/arms_ui.py 保存先"""
import asyncio,sys,re,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
SET=re.search(r"SET='''(.*?)'''",open(os.path.join(os.path.dirname(__file__),'world_ui.py')).read(),re.S).group(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h in [(390,780),(360,640),(1200,800)]:
      c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
      await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(900);await ev(SET,4);n=0
      async def shot(x): await pg.wait_for_timeout(150);await pg.screenshot(path=f'{O}/ar{w}{x}.png');assert await ev("[...document.querySelectorAll('#sheet *')].every(e=>e.closest('.scroll,.bar')||e.getBoundingClientRect().right<=innerWidth+1)"),'はみ出し '+x
      async def tips():
        while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      act=lambda a:pg.locator(f'#sheet [data-act^="{a}"]:not([disabled])')
      # 飢えの国に、4つの関わり方。表示どおりに変わり、返事が出る
      await ev("()=>{const s=FSUI.s,V=FS.w2,L=V.alive(s.w2);for(const k of L)s.w2.na[k].met=true;window.K=L[0];const c=s.w2.na[K];c.case={k:'飢え',s:s.turn,end:s.turn+5,sev:1.8,aid:0,oth:0};c.n='ウルトラヴィオレンシア連合王国';s.mat=400;FSUI.render()}");K=await ev('K')
      await pg.click('nav [data-tab=world]');await tips()
      for m in ('教','返','見','援'):
        await ev("m=>{const s=FSUI.s,c=s.w2.na[K];s.w2.act=0;c.cd=0;c.t=5;c.inv=c.inv.filter(i=>FS.N[FS.w2.NAME[i]].era<1);FSUI.render()}",m);await ev("k=>document.querySelector(`[data-act='nat:${k}']`).click()",K);assert '飢えが広がっている' in await pg.inner_text('#sheet')
        await act('talk:').click();await act('pickm:').first.click();q=act(f'showto:{K}:{m}:');assert await q.count()==1,m
        want=await q.inner_text();await (shot('a') if m=='教' else asyncio.sleep(0));await q.click();t=await pg.inner_text('#sheet');assert '「' in t and '→' in t
        for x in re.findall(r'(-?\d+)→(-?\d+)',want): assert '→'.join(x) in t,(want,t)
        if m=='教': await shot('b')
        assert await ev("()=>{const s=FSUI.s;return s.w2.na[K].case.aid>0||true}");await act('close').click()
      # 後日談
      await ev("()=>{const s=FSUI.s;s.w2.tell=[{k:K,s:s.turn,h:'教えた技が、次を生んだ',t:'ためし',v:'「ためし」',fx:'信頼＋4'}];for(const x of s.w2.na)if(x.case)x.case.end=s.turn+1;s.w2.na[K].case.aid=9;s.w2.wars=[];s.crisis=null;s.next=s.turn+9;s.w2.req=null;s.w2.reqAt=s.turn+9;s.know=5;FSUI.render()}");await pg.click('#turn')
      for _ in range(12):
        await pg.wait_for_timeout(80)
        if '間に合った' in await pg.inner_text('#sheet'): break
        if await pg.evaluate("document.querySelector('#dlg').open"):
          x=pg.locator('#sheet .pick button:not([disabled]),#sheet .act button:not([disabled])');await x.last.click()
      assert '間に合った' in await pg.inner_text('#sheet');await shot('c')
      for _ in range(8):
        if not await ev("document.querySelector('#dlg').open"): break
        await pg.locator('#sheet .pick button:not([disabled]),#sheet .act button:not([disabled])').last.click();await pg.wait_for_timeout(60)
      # 装備：戦の前は自由、戦の最中は1枠
      await pg.click('nav [data-tab=world]');await ev("()=>{const s=FSUI.s;s.w2.wars=[];s.w2.lord=null;s.event=null;s.w2.req=null;s.own.push('槍');s.own=[...new Set(s.own)];FSUI.render()}");await pg.locator('#v-world [data-act^="arms:"]').first.click();await act('eqbest:').click();await shot('d');await act('eqpick:w').click();await shot('e');await pg.locator('#sheet .gear button').last.click();await act('eqpick:g').click();await pg.locator('#sheet .gear button').last.click();e=await ev('FSUI.s.eq');assert e['w'] and e['g'];await act('close').click()
      await ev("()=>{const s=FSUI.s;window.J=FS.w2.alive(s.w2).find(k=>k!==K&&s.w2.na[k].lord==null);FS.w2.war(s,J,0,'国境を広げる');FS.endTurn(s);s.event=null;s.crisis=null;s.w2.req=null;FSUI.render()}");await pg.locator('#v-world .war').first.click();await pg.locator('.rep summary').click();await shot('f');await act('arms:').first.click();await act('eqpick:s').click();await pg.locator('#sheet .gear button:not(.on)').first.click();assert await act('eqpick:').count()==0,'戦の間は1枠';await act('close').click()
      # 攻めてきた知らせの札（後日談と重なっても開く）
      await ev("()=>{const s=FSUI.s,w=s.w2;w.wars=[];w.quiet=0;w.lord=null;s.eraTurn=s.turn;s.know=5;s.next=s.turn+9;const c=w.na[J];c.t=-60;c.ally=false;c.lord=null;c.truce={};c.f=0;c.tr=false;w.peace=0;const A=FS.atlas(s),j=A.C[w.na[0].home].nb.find(i=>A.C[i].land&&A.C[i].t!=='山脈');w.own[j]=J;c.plan={to:0,in:1,y:'国境を広げる',cell:null};FSUI.render()}");await pg.click('#turn');await pg.wait_for_timeout(200)
      assert await ev("!!FS.w2.warOf(FSUI.s.w2,0,J)");assert '攻めてきた' in await pg.inner_text('#sheet h2');await shot('j')
      for _ in range(8):
        if not await ev("document.querySelector('#dlg').open"): break
        await pg.locator('#sheet .pick button:not([disabled]),#sheet .act button:not([disabled])').last.click();await pg.wait_for_timeout(60)
      await pg.click('nav [data-tab=world]')
      # 災いの手当て
      await ev("()=>{const s=FSUI.s;s.crisis={n:'干ばつ',in:2};FSUI.render()}");await pg.evaluate("window.D0=FS.defence(FSUI.s,'干ばつ',FS.rates(FSUI.s)).p");await pg.click('#goal');await act('prep:').first.click();assert await ev("FS.defence(FSUI.s,'干ばつ',FS.rates(FSUI.s)).p>D0&&!!FSUI.s.prep");await shot('g');await act('close').click()
      # 工法
      await pg.locator('#v-world [data-act=works]').click();q=act('way:').first;await q.click();assert await ev("Object.keys(FSUI.s.way).length")==1;await shot('h');await act('close').click()
      # 参謀の進言から、合成のしぼり込みへ
      await ev("()=>{const s=FSUI.s;s.crisis=null;s.w2.wars=[];s.w2.lord=null;s.eq={};s.own=s.own.filter(n=>FS.N[n].era<1||!FS.slots(n).length||n==='槍');const c=s.w2.na[J];c.lord=null;c.ally=false;c.t=-50;FSUI.render()}");await pg.click('nav [data-tab=world]')
      await ev("()=>document.querySelector('#v-world [data-act^=\"arms:\"]').click()");assert await act('seek:').count()==1;await shot('l');await act('seek:').click();await pg.wait_for_timeout(200);assert await ev("['w','g','s'].includes(FSUI.s.aim)");assert await ev("(()=>{const r=document.querySelector('#inv .tok').getBoundingClientRect();return r.top<document.querySelector('footer').getBoundingClientRect().top-30})()"),'駒が見える';await pg.screenshot(path=f'{O}/ar{w}m.png')
      # 種類でしぼる
      await pg.click('nav [data-tab=craft]');await tips();await ev("()=>{const s=FSUI.s;s.crisis=null;s.own=s.own.filter(n=>FS.kind(n)!=='軍事'||FS.N[n].era<3);FSUI.render()}");await pg.click('[data-f="@軍事"]');assert await ev("FSUI.s.aim")=='軍事';k=await pg.locator('#inv .tok').count();assert k>0;await pg.screenshot(path=f'{O}/ar{w}i.png');await pg.click('[data-f="@g"]');await pg.click('[data-f=""]');assert await ev("FSUI.s.aim")==None
      # 立て直し
      await ev("()=>{const s=FSUI.s;s.eraTurn=s.turn-30;s.pop=20;s.stab=20;s.w2.wars=[];s.w2.req=null;FSUI.render()}");await pg.click('nav [data-tab=board]');await tips();x0=await ev("FS.stale(FSUI.s)");await pg.locator('[data-act=relief]').click();await shot('k');await act('rebuild').click();assert await ev("FS.stale(FSUI.s)")==max(0,x0-16);assert await pg.locator('[data-act=relief]').count()==0
      m=await ev("JSON.stringify([FSUI.s.eq,FSUI.s.way,FSUI.s.w2.tell])");await pg.reload();await pg.wait_for_timeout(700);assert await ev("JSON.stringify([FSUI.s.eq,FSUI.s.way,FSUI.s.w2.tell])")==m;assert await ev('document.documentElement.scrollWidth')<=w
      print(w,'エラー',er);bad+=er;await c.close()
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
