"""印の受け継ぎ・組・仕立て・縁遠い発明の画面。 python3 tests/make_ui.py 保存先"""
import asyncio,sys,re,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
SET=re.search(r"SET='''(.*?)'''",open(os.path.join(os.path.dirname(__file__),'world_ui.py')).read(),re.S).group(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h in [(390,780),(360,640),(1200,800)]:
      c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
      await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(900);await ev(SET,4)
      await ev("()=>{const s=FSUI.s;s.own=s.own.filter(n=>FS.N[n].era<4);s.tl=2;s.eraTurn=s.turn-2;s.board.fill(null);for(let i=0;i<s.board.length;i++)s.board[i]={n:FS.recommend(s,i,'')[0],t:0,c:1};window.__d=FS.drift(s).got;FSUI.render()}")
      async def tips():
        while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      # 相手に、移る印が出る。当てると、その印がつく
      await tips();a=await pg.locator('#inv .tok').first.get_attribute('data-n');await pg.locator('#inv .tok').first.click();await tips();assert await pg.locator('#inv .pm').count()>=5;await pg.screenshot(path=f'{O}/mk{w}a.png')
      x=await ev("a=>{const s=FSUI.s,c=FS.partners(s,a),b=c.l.find(b=>{const n=FS.R[FS.key(a,b)];return n&&!s.own.includes(n)&&FS.N[n].era<=s.era&&!FS.X.locked(s,n)});return [b,FS.R[FS.key(a,b)],FS.passes(s,a,b)]}",a)
      await pg.locator(f'#inv .tok[data-n="{x[0]}"]').click();assert await ev("n=>FS.marks(FSUI.s,n)",x[1])==([x[2]] if x[2] else []);assert await pg.locator('#inv .pm').count()==0 or await pg.locator('#inv').get_attribute('class')
      # 盤面：色・組・仕立て
      await pg.click('nav [data-tab=board]');await tips();assert await pg.locator('.hue b').count()==3
      n=await ev("FS.pairs(FSUI.s).length");assert await pg.locator('.pairs p').count()==n;assert await pg.locator('#cells line.pr.in').count()==n
      await pg.locator('[data-act=tailors]').click();q=await ev("FS.tailorIdeas(FSUI.s,6)[0]");was=await ev("FS.net(FSUI.s)");await pg.screenshot(path=f'{O}/mk{w}b.png');await pg.locator('#sheet [data-act^="tailor:"]').first.click();await pg.wait_for_timeout(120)
      now=await ev("FS.net(FSUI.s)");assert await ev("FSUI.s.tl")==1
      for k,v in q['d'].items(): assert abs(now[k]-was[k]-v)<.01,(k,v)
      # 置く前の数字が、置いた後の変化と合う
      await ev("()=>{FSUI.s.board[5]=null;FSUI.render()}");was=await ev("FS.net(FSUI.s)");await pg.locator('.cell[data-i="5"]').click();n=await pg.locator('#sheet [data-put]').first.get_attribute('data-put');d=await ev("n=>FS.putDiff(FSUI.s,5,n)",n);await pg.screenshot(path=f'{O}/mk{w}c.png');await pg.locator('#sheet [data-put]').first.click();now=await ev("FS.net(FSUI.s)")
      for k,v in d.items(): assert abs(now[k]-was[k]-v)<.01,(k,v)
      # 図鑑：縁遠い発明の説明
      await pg.click('nav [data-tab=book]');await tips();f=await pg.locator('.unk.far').count();assert f>0;await pg.locator('.unk.far').first.click();assert '縁遠い' in await pg.inner_text('#sheet');await pg.screenshot(path=f'{O}/mk{w}d.png');await pg.locator('#sheet [data-act=close]').click()
      # 保存して開き直しても残る
      m=await ev("JSON.stringify([FSUI.s.mk,FSUI.s.far,FSUI.s.tl])");await pg.reload();await pg.wait_for_timeout(700);assert await ev("JSON.stringify([FSUI.s.mk,FSUI.s.far,FSUI.s.tl])")==m;assert await ev('document.documentElement.scrollWidth')<=w
      # v2.0 までの保存を開ける
      await ev("()=>{const d=JSON.parse(localStorage['fromstone.v1']);for(const k of ['mk','far','tl'])delete d.s[k];localStorage['fromstone.v1']=JSON.stringify(d)}");await c.add_init_script("");await pg.goto('about:blank');await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(700);assert await ev("FSUI.s.tl")>=1
      print(w,'エラー',er);bad+=er;await c.close()
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
