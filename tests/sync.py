"""端末間の保存を、模擬の保存先で確かめる。 python3 tests/sync.py"""
import asyncio,json
from playwright.async_api import async_playwright
STORE={}
MOCK='''window.claude={use:async n=>n==="user"?{id:async()=>"u1"}:n==="db"?{doc:p=>({get:async()=>{const v=await window.dbGet(p);return {exists:!!v,data:()=>JSON.parse(v)}},set:async o=>{await window.dbSet(p,JSON.stringify(o))}})}:null};'''
async def dev(b):
  c=await b.new_context(viewport={'width':390,'height':780});
  async def g(p):return STORE.get(p)
  async def s(p,v):STORE[p]=v
  await c.expose_function('dbGet',g);await c.expose_function('dbSet',s);await c.add_init_script(MOCK);pg=await c.new_page();pg.er=[];pg.on('pageerror',lambda e:pg.er.append(str(e)));return pg
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();U='http://127.0.0.1:8123/';st=lambda g:g.evaluate("[FSUI.s.turn,FSUI.s.own.length,FSUI.s.seed0]")
    A=await dev(b);await A.goto(U);await A.wait_for_timeout(400)
    for _ in range(2):
      p=await A.evaluate("(()=>{const s=FSUI.s,a=FS.focus(s)[0],c=FS.partners(s,a);return [a,c.l.find(b=>FS.R[FS.key(a,b)]&&!s.own.includes(FS.R[FS.key(a,b)]))]})()")
      for n in p: await A.click(f'#inv .tok[data-n="{n}"]')
    for _ in range(3): await A.click('#turn');await A.wait_for_timeout(60)
    await A.wait_for_timeout(3200);a=await st(A);print('端末A',a,'保存先',list(STORE),len(list(STORE.values())[0]),'バイト')
    B=await dev(b);await B.goto(U);await B.wait_for_timeout(900);x=await st(B);print('端末B（初回）',x);assert x==a
    await B.click('#turn');await B.wait_for_timeout(60)
    await B.wait_for_timeout(3200);x=await st(B)
    await A.reload();await A.wait_for_timeout(900);y=await st(A);print('Bで進めた後のA',y,'期待',x);assert x==y
    # 手元のほうが新しいときは、古い保存で上書きされない
    old=dict(STORE);await A.click('#turn');await A.wait_for_timeout(100);z=await st(A);STORE.clear();STORE.update(old);await A.reload();await A.wait_for_timeout(900);assert await st(A)==z,'新しい手元が消えた'
    # 保存先が読めないときは、白紙で上書きしない
    C=await dev(b);await C.add_init_script("const o=window.claude.use;window.claude.use=async n=>n==='db'?{doc:()=>({get:async()=>{throw 1},set:async v=>window.dbSet('x',JSON.stringify(v))})}:o(n)");await C.goto(U);await C.wait_for_timeout(300);await C.click('#turn');await C.wait_for_timeout(3200);assert 'x' not in STORE,'読めないのに書いた'
    # 読み込みが遅く、その間に遊び始めたら、両方残る
    D=await dev(b);await D.add_init_script("const o2=window.claude.use;window.claude.use=async n=>{if(n==='db')await new Promise(r=>setTimeout(r,1500));return o2(n)}");await D.goto(U);await D.wait_for_timeout(200);await D.click('#turn');await D.wait_for_timeout(2000);await D.evaluate("document.querySelector('#dlg').close()");await D.click('#menuBtn');await D.click('[data-act=slots]');tx=await D.inner_text('#sheet');assert tx.count('手')==2,tx;print('遅い読み込みでも両方残る');assert not C.er+D.er
    print('エラー',A.er+B.er);assert not A.er+B.er;await b.close()
asyncio.run(main())
