"""生きている世界の画面。 python3 tests/world_ui.py 保存先"""
import asyncio,sys
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'
SET='''(e)=>{const s=FSUI.s,F=FS,N=F.N,E=F.E,w=s.w2;s.era=e;s.turn=s.eraTurn=30;s.year=E[e].y;s.next=s.evNext=999;s.crisis=s.event=null;s.own=Object.keys(N).filter(n=>N[n].era<=e&&!N[n].path&&!N[n].dip&&n!=='人工衛星');s.board=Array(E[e].slots).fill(null);for(let i=0;i<s.board.length;i++)s.board[i]={n:F.recommend(s,i,'')[0],t:0,c:1};s.pop=90;s.food=400;s.mat=s.know=900;s.stab=80;w.origin='水辺';for(const p of [3,5,7])if(e>=p)s.paths.push({e:p,p:'学問'});const A=F.atlas(s);w.seen=A.L.slice();w.na.forEach((c,k)=>{if(k){c.met=true;c.era=Math.max(0,e-1);c.t=10;c.cd=0;for(const n in N)if(N[n].era<e&&!N[n].path&&!N[n].dip&&N[n].era<10)F.w2.has(c).has(n)||c.inv.push(F.w2.ID.get(n))}});w.act=0;w.req=null;w.reqAt=999;w.wars=[];FSUI.render()}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();bad=[]
    for w,h in [(390,780),(360,640),(1200,800)]:
      c=await b.new_context(viewport={'width':w,'height':h});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
      await pg.goto('http://127.0.0.1:8123/');await pg.wait_for_timeout(1000);await ev(SET,5);shot=lambda n:pg.screenshot(path=f'{O}/wo{w}{n}.png');txt=lambda:pg.inner_text('#sheet')
      async def tips():
        while await pg.locator('.tip:visible button').count(): await pg.locator('.tip:visible button').first.click()
      free=lambda:ev("()=>{const s=FSUI.s;s.w2.act=0;s.w2.na.forEach(c=>c.cd=0);FSUI.render()}")
      await pg.click('nav [data-tab=world]');await tips();await pg.wait_for_timeout(300);await shot('a')
      # 地図の土地を押して拓く
      # 都と資源の印の真上を押しても、その土地に届くこと
      miss=await ev("""()=>{const a=document.querySelector('svg.atlas');let m=0,n=0;for(const e of a.querySelectorAll('.rs,.cap')){e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect(),X=q.x+q.width/2,Y=q.y+q.height/2;if(X<2||X>innerWidth-2)continue;n++;if(!document.elementFromPoint(X,Y)?.closest('[data-r]'))m++}return [m,n]}""");assert miss[0]==0 and miss[1]>3,miss
      q=await ev("""()=>{for(const x of FS.settleable(FSUI.s).filter(x=>!x.block&&x.own===-1)){const e=document.querySelector(`.atlas .fr[data-r="${x.i}"]`);e.scrollIntoView({block:'center'});const q=e.getBoundingClientRect();for(const a of [.5,.35,.65])for(const b of [.5,.35,.65]){const X=q.x+q.width*a,Y=q.y+q.height*b;if(document.elementFromPoint(X,Y)?.closest('[data-r]')?.dataset.r==x.i)return [X,Y]}}}""");await pg.mouse.click(*q);await pg.wait_for_function("document.querySelector('#dlg').open&&document.querySelector('#sheet h2')")
      if not await pg.locator('#sheet [data-act^="settle2:"]').count(): await ev("document.querySelector('#dlg').close()");await pg.locator('.map2 [data-act^="cell:"]').first.click()
      await pg.locator('#sheet [data-act^="settle2:"]').click();assert await ev("FS.w2.cellsOf(FSUI.s.w2,0).length")==2 and not await ev("FS.w2Act(FSUI.s)")
      # 地形に阻まれた土地の説明
      j=await ev("(()=>{const s=FSUI.s,o=s.own;s.own=o.filter(n=>!['車輪','街道','火薬','鉄道','帆船','外洋船','丸木舟','蒸気船','羅針盤','三段櫂船'].includes(n));const x=FS.settleable(s).find(x=>x.block&&x.own===-1);window.__o=o;FSUI.render();return x?.i??-1})()")
      if j>=0: await ev(f"document.querySelector('.atlas [data-r=\"{j}\"]').dispatchEvent(new MouseEvent('click',{{bubbles:true}}))");assert 'たどり着ける' in await txt();await shot('b');await pg.locator('#sheet [data-act=close]').click()
      await ev("()=>{FSUI.s.own=window.__o;FSUI.render()}");await free()
      # 対話 → 盟約 → 秘伝
      k=1;await pg.locator(f'.nats [data-act="nat:{k}"]').click();await pg.locator('#sheet [data-act^="talk:"]').click();await pg.wait_for_timeout(300);assert await pg.locator('#sheet [data-act^="pickm:"]').count()==6;await shot('c');t0=await ev(f'FSUI.s.w2.na[{k}].mem.length');await pg.locator('#sheet [data-act^="pickm:"]').first.click();await pg.locator('#sheet [data-act^="showto:"]:not([disabled])').first.click();assert await ev(f'FSUI.s.w2.na[{k}].mem.length')==t0+1;await shot('d');await pg.locator('#sheet [data-act=close]').click()
      await free();await ev(f"()=>{{FSUI.s.w2.na[{k}].t=80;FSUI.render()}}");await pg.locator(f'.nats [data-act="nat:{k}"]').click();await pg.locator(f'#sheet [data-act="deed:{k}:ally"]').click();assert '合成できるようになった' in await txt();await pg.locator('#sheet [data-act=close]').click()
      # 相手からの話 8種
      for r in ["{k:'plea',i:2,z:1}","{k:'claim',i:2,cell:FS.w2.cellsOf(FSUI.s.w2,0)[1],y:'鉄を得る'}","{k:'pact',i:2}","{k:'bow',i:3}","{k:'flee',i:0,e:3}","{k:'feat',i:3,n:'紙'}","{k:'aid',i:2,e:3}"]:
        await ev(f"()=>{{const s=FSUI.s,q={r};if(q.k==='aid')FS.w2.war(s,3,2,'');q.s=s.turn;s.w2.req=q;FSUI.render()}}");await pg.click('#goal');await pg.wait_for_timeout(120);assert await pg.locator('#sheet [data-act^="ans:"],#sheet [data-act^="pickm:"]').count()>=2,r
        if 'plea' in r or 'aid' in r: await shot('e' if 'plea' in r else 'f')
        await pg.locator('#sheet .pick [data-act^="ans:"]:not([disabled])').last.click();await pg.wait_for_timeout(80);await pg.locator('#sheet [data-act=close]').click();assert await ev('FSUI.s.w2.req')==None
      # 戦 → 発明で戦う → 降らせる
      await free();await ev("()=>{const s=FSUI.s,w=s.w2;w.wars=[];w.na.forEach(c=>c.truce={});FS.w2.war(s,0,4,'');w.wars[0].t=2;w.wars[0].p=5;FSUI.render()}");await pg.locator('#v-world .war').first.click();await pg.locator('#sheet [data-act^="arms:"]').click();await shot('g');await pg.locator('#sheet [data-act^="eqpick:w"]').click();await pg.locator('#sheet .gear button').last.click();assert await ev("FSUI.s.eqT===FSUI.s.turn");await pg.locator('#sheet [data-act=close]').click();await free();await pg.locator('#v-world .war').first.click();await pg.locator('#sheet [data-act="deed:4:subdue"]').click();await pg.locator('#sheet [data-act=close]').click();assert await ev('FSUI.s.w2.na[4].lord')==0
      # 属国 → 独立
      await free();await ev("()=>{const s=FSUI.s,w=s.w2;w.lord=3;w.lordT=1;w.na[3].t=70;w.na[3].lord=null;w.na[3].dead=0;FSUI.render()}");await pg.locator('#v-world .war').first.click();await shot('h');await pg.locator('#sheet [data-act="deed:3:free"]').click();assert await ev('FSUI.s.w2.lord')==None;await pg.locator('#sheet [data-act=close]').click()
      # 世界会議 → 諸国連邦
      await ev(SET,9);await ev("()=>{const s=FSUI.s,w=s.w2;w.na.forEach(c=>{c.t=90;c.lord=null});w.req={k:'cong',s:s.turn};FSUI.render()}");await pg.click('#goal');await shot('i');await pg.locator('#sheet [data-act="ans:union"]').click();await pg.wait_for_timeout(300);assert '諸国連邦' in await pg.inner_text('#sheet h2');await shot('j')
      await pg.click('#sheet [data-act=news]');await pg.click('#sheet [data-act=replay]');await pg.wait_for_timeout(500);await shot('k');await pg.locator('#sheet [data-act=close]').click()
      await pg.reload();await pg.wait_for_timeout(700);assert await ev('FSUI.s.ends.length')==1 and await ev('document.documentElement.scrollWidth')<=w;print(w,'エラー',er);bad+=er;await c.close()
    await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
