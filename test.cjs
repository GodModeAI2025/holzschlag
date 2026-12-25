// Geometrie ohne Abhängigkeit prüfen. Mit Playwright und Chrome folgt eine ganze Spielrunde.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join}=require('node:path');
const src=fs.readFileSync(join(__dirname,'src','spiel.js'),'utf8');
const lib=src.slice(src.indexOf('const PI='),src.indexOf('const canvas='))+src.slice(src.indexOf('const cross='),src.indexOf('function rings'));
const {slice,measure,outline,rnd}=Function(lib+';return {slice,measure,outline,rnd}')();
for(let i=0;i<500;i++){
  const p=outline(1),{area}=measure(p);
  assert.ok(area>2.65&&area<3.6);
  for(let j=0;j<320;j++){
    const angle=rnd()*Math.PI*2;
    const c=slice(p,[rnd()*2.2-1.1,rnd()*2.2-1.1],[Math.cos(angle),Math.sin(angle)]);
    assert.ok(Math.abs(c.areas[0]+c.areas[1]-area)<1e-8);
  }
  const exact=slice(p,p[0],[Math.cos(i),Math.sin(i)]);
  assert.ok(Math.abs(exact.areas[0]+exact.areas[1]-area)<1e-8);
}
console.log('160.000 Schnitte und 500 Eckpunkte bestanden.');
if(process.argv.includes('--nur-flaeche'))process.exit(0);
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    for(const [w,h] of [[1440,918],[390,844],[320,640],[844,390]]){
      const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:w!==1440});
      const p=await ctx.newPage(),errors=[];
      p.on('pageerror',e=>errors.push(String(e)));
      p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
      const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:join(process.env.SHOTS,'holz-'+w+'-'+n+'.jpg'),quality:90})};
      const ready=async n=>p.waitForFunction(n=>Number(document.querySelector('canvas').dataset.pieces)===n&&!document.querySelector('#hit').disabled&&document.querySelector('#problem').hidden,n,{timeout:15000});
      await p.goto(process.env.URL_SPIEL||pathToFileURL(join(__dirname,'index.html')).href);
      await ready(1);
      await shot('start');
      const space=async()=>{
        await p.locator('#world').focus();
        await p.keyboard.press('Space');
      };
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
      await p.click('#help');await p.locator('#instructions[open]').waitFor();await p.keyboard.press('Escape');
      if(w===1440){
        await p.mouse.move(w*.32,h*.43);await p.mouse.down();
        await p.mouse.move(w*.67,h*.48,{steps:10});await p.mouse.up();
        await p.waitForTimeout(305);await shot('hieb');
      }else if(w===390){
        const cdp=await ctx.newCDPSession(p);
        const drag=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y:h*.415,radiusX:2,radiusY:2}]});
        await drag('touchStart',30);
        for(let x=45;x<=350;x+=15)await drag('touchMove',x);
        await drag('touchEnd');
      }else{
        await p.touchscreen.tap(w*.49,h*.41);
        await p.tap('#hit');
      }
      await ready(2);await shot('zwei');
      await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowUp');
      await space();await ready(3);await shot('drei');
      await p.click('#undo');await ready(2);
      await p.click('#hit');await ready(3);
      await p.click('#hit');await ready(4);await shot('vier');
      assert.ok((await p.textContent('#caption')).includes('Gleichmaß'));
      const score=Number(await p.getAttribute('#world','data-balance'));
      assert.ok(score>30&&score<=100);
      assert.equal(await p.locator('#pieces .piece').count(),4);
      const sizes=await p.locator('#pieces .piece').allTextContents();
      assert.ok(Math.abs(sizes.reduce((a,t)=>a+parseFloat(t.replace(',','.')),0)-100)<.3);
      await p.click('#hit');await ready(1);
      await p.reload();await ready(1);
      assert.equal(await p.textContent('#count'),'4');
      await p.click('#shelf');assert.equal(await p.locator('#gallery figure').count(),1);
      await shot('stapel');await p.keyboard.press('Escape');
      await p.click('#sound');assert.equal(await p.getAttribute('#sound','aria-pressed'),'false');
      assert.deepEqual(errors,[]);
      console.log(w,h,'OK · Gleichmaß',score);
      await ctx.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
