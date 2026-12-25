const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const out=path.resolve(process.argv[2]||'Probe');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 const images=[],errors=[];
 try{
 const p=await b.newPage({viewport:{width:1152,height:648}});
 p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{
   let t=1000,jobs=[];
   window.requestAnimationFrame=f=>jobs.push(f);
   Object.defineProperty(performance,'now',{value:()=>t});
   window.framesInTest=n=>{
     for(let i=0;i<n;i++){t+=1000/60;const batch=jobs;jobs=[];for(const cb of batch)cb(t)}
   };
 });
 await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
 let frame=0;
 const shot=async(frames,keys=[],moment='')=>{
   for(const k of keys)await p.keyboard.press(k);
   await p.evaluate(n=>window.framesInTest(n),frames);frame+=frames;
   images.push({frame,moment,hud:await p.locator('#caption').textContent(),teile:await p.locator('.piece').allTextContents()});
   await p.screenshot({path:path.join(out,String(images.length).padStart(2,'0')+'.jpg'),quality:92});
   assert.deepEqual(errors,[]);
 };
 await shot(3);await p.locator('#world').focus();
 await shot(4,['ArrowUp','ArrowLeft']);
 await shot(16,['Space']);await shot(3,[],'hieb');await shot(3,[],'hieb');await shot(29);
 await shot(16,['ArrowRight','ArrowRight','Space']);await shot(35);
 await shot(19,['Space'],'hieb');await shot(36);
 assert.equal(await p.locator('#world').getAttribute('data-pieces'),'4');
 await shot(12,['Space']);await p.locator('#shelf').evaluate(e=>e.click());await shot(1);
 assert.equal(await p.locator('#count').textContent(),'4');
 fs.writeFileSync(path.join(out,'fahrt.json'),JSON.stringify(images,null,2)+'\n');
 console.log('Holzschlag',images.length,images[9].hud);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
