import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {join,resolve,extname} from 'node:path';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const type={'.js':'text/javascript','.css':'text/css','.html':'text/html','.txt':'text/plain','.json':'application/json'};
const dist=resolve('dist');
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    const name=url.pathname.endsWith('/') ? url.pathname+'index.html':url.pathname;
    const file=join(dist,name);
    if(!file.startsWith(dist+'/'))throw new Error('Invalid path');
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':type[extname(file)]??'text/plain'});
    res.end(body);
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  const binary=process.env.CHROME_PATH??['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
  browser=await chromium.launch({headless:true,...(binary?{executablePath:binary}:{}),args:['--no-sandbox']});
  const origin='http://127.0.0.1:'+server.address().port;
  const slugs=['zone-appointment','bearing-difference','session-slicer'];
  const tags=slugs.map(s=>'lapis-'+s);
  const captured=[];
  for(const config of [{width:1024,height:850,reducedMotion:'no-preference'},{width:390,height:830,reducedMotion:'reduce',hasTouch:true}]){
    const page=await browser.newPage({viewport:{width:config.width,height:config.height},reducedMotion:config.reducedMotion,hasTouch:Boolean(config.hasTouch)});
    const faults=[];page.on('pageerror',e=>faults.push(e.message));page.on('response',r=>{if(r.status()>=400)faults.push(r.status()+' '+r.url());});
    assert.equal((await page.goto(origin+'/')).status(),200);
    for(const tag of tags)assert.equal(await page.locator(tag).count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const slug of slugs){
      assert.equal((await page.goto(origin+'/'+slug+'/')).status(),200);
      const tag='lapis-'+slug,el=page.locator(tag),art=el.locator('svg');
      await art.waitFor();
      assert.deepEqual(await page.evaluate(ts=>ts.filter(t=>customElements.get(t)),tags),[tag]);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.evaluate(()=>{window.events=[];document.addEventListener('lapis-change',e=>events.push({target:e.target.localName,composed:e.composed,bubbles:e.bubbles,detail:e.detail}));});
      const last=()=>page.evaluate(()=>events.at(-1));
      const value=()=>el.evaluate(e=>e.value);
      if(slug==='zone-appointment'){
        const start=await value();
        assert.deepEqual(start.local[0],{zone:'America/New_York',date:'2026-11-01',time:'01:30',offset:'GMT-4',dayShift:0});
        assert.deepEqual(start.local[1],{zone:'Asia/Kolkata',date:'2026-11-01',time:'11:00',offset:'GMT+5:30',dayShift:0});
        const instant=el.getByLabel('UTC appointment');
        if(!config.hasTouch){
          await el.evaluate(e=>{
            const r=e.shadowRoot,sh=r.querySelector('.shutter0'),flash=r.querySelector('.flash0'),pointer=r.querySelector('.pointer1'),t=r.querySelector('.time0');
            window.stages=[];const ob=new MutationObserver(()=>stages.push({sh:Number(sh.getAttribute('opacity')),flash:Number(flash.getAttribute('opacity')),angle:pointer.getAttribute('transform'),text:t.textContent}));
            ob.observe(sh,{attributes:true});setTimeout(()=>ob.disconnect(),1200);
          });
          if(process.env.LAPIS_QA)captured.push(await art.screenshot());
        }
        await instant.focus();await instant.fill('2026-11-01T06:30');await el.getByRole('combobox',{name:'First time zone'}).focus();
        const changed=await last();assert(changed.composed&&changed.bubbles&&changed.target===tag);
        assert.equal(changed.detail.utc,'2026-11-01T06:30:00Z');
        assert.deepEqual(changed.detail.local[0],{zone:'America/New_York',date:'2026-11-01',time:'01:30',offset:'GMT-5',dayShift:0});
        if(config.hasTouch){assert.equal(await el.locator('.shutter0').getAttribute('opacity'),'0');assert.equal(await el.locator('.time0').textContent(),'01:30 GMT-5');}
        else{
          if(process.env.LAPIS_QA){await page.waitForTimeout(325);captured.push(await art.screenshot());}
          await page.waitForTimeout(850);
          const stages=await page.evaluate(()=>stages);
          assert(stages.some(v=>v.sh>.85&&v.text.includes('GMT-4')),'shutter closes over outgoing offset');
          assert(stages.some(v=>v.flash>.68&&v.text.includes('GMT-5')),'label swaps on the contact flash');
          assert(new Set(stages.map(v=>v.angle)).size>15,'second dial travels');
          assert.equal(await el.locator('.shutter0').getAttribute('opacity'),'0');
          if(process.env.LAPIS_QA)captured.push(await art.screenshot());
        }
        const selector=el.getByRole('combobox',{name:'First time zone'});
        await selector.selectOption('America/Los_Angeles');
        assert.deepEqual((await last()).detail.local[0],{zone:'America/Los_Angeles',date:'2026-10-31',time:'23:30',offset:'GMT-7',dayShift:-1});
        const days=el.getByRole('checkbox',{name:'Show day separators'});
        if(config.hasTouch)await days.tap();else{await days.focus();await days.press('Space');}
        await page.waitForFunction(()=>events.at(-1)?.detail.separators===false,undefined,{timeout:2000});
        assert.equal(await el.locator('.badge').first().getAttribute('hidden'),'');assert((await el.locator('.result dd').first().textContent()).includes('2026-10-31'));
        const n=await page.evaluate(()=>events.length);
        await el.evaluate(e=>e.value={utc:'2026-07-01T23:00Z',zones:['America/Los_Angeles','Pacific/Auckland']});
        assert.deepEqual((await value()).local[1],{zone:'Pacific/Auckland',date:'2026-07-02',time:'11:00',offset:'GMT+12',dayShift:1});
        assert.equal(await page.evaluate(()=>events.length),n);
        await el.evaluate(e=>e.value={utc:'2026-02-30T11:00Z'});assert.equal((await value()).utc,'2026-07-01T23:00:00Z');
      }
      if(slug==='bearing-difference'){
        const a=el.getByRole('slider',{name:'First bearing'}),b=el.getByRole('slider',{name:'Second bearing'});
        assert.deepEqual(await value(),{a:315,b:30,degrees:75,direction:'clockwise'});
        await a.focus();await a.press('Home');await b.focus();await b.press('End');
        assert.deepEqual((await last()).detail,{a:0,b:359,degrees:1,direction:'counterclockwise'});
        await el.evaluate(e=>e.value={a:1,b:181});assert.deepEqual(await value(),{a:1,b:181,degrees:180,direction:'clockwise'});
      }
      if(slug==='session-slicer'){
        const budget=el.getByRole('slider',{name:'Window minutes'});
        assert.deepEqual(await value(),{window:90,block:25,gap:5,count:3,used:85,spare:5});
        await budget.focus();await budget.press('Home');assert.equal((await last()).detail.count,0);
        await budget.press('End');assert.deepEqual((await last()).detail,{window:240,block:25,gap:5,count:8,used:235,spare:5});
        await el.evaluate(e=>e.value={window:15,block:5,gap:30});assert.deepEqual(await value(),{window:15,block:5,gap:30,count:1,used:5,spare:10});
      }
    }
    assert.equal((await page.goto(origin+'/examples/observatory-card/')).status(),200);
    const at=page.locator('#instant'), bs=page.locator('#blocks-result');
    assert.equal(await bs.textContent(),'3 complete blocks · 85 min used · 5 min spare');
    const earlier='America/New_York: 2026-11-01 01:30 (GMT-4) · Asia/Kolkata: 2026-11-01 11:00 (GMT+5:30)';
    const later='America/New_York: 2026-11-01 01:30 (GMT-5) · Asia/Kolkata: 2026-11-01 12:00 (GMT+5:30)';
    assert.equal(await at.textContent(),earlier);
    const picker=page.getByLabel('UTC appointment');
    await picker.fill('2026-11-01T06:30');
    await page.getByRole('combobox',{name:'First time zone'}).focus();
    await page.getByText(later,{exact:true}).waitFor();
    assert.equal(await bs.textContent(),'3 complete blocks · 85 min used · 5 min spare');
    await page.getByRole('slider',{name:'Window minutes'}).press('Home');
    assert.equal(await bs.textContent(),'0 complete blocks · 0 min used · 15 min spare');
    assert.equal(await at.textContent(),later);
    assert.equal(await page.getByRole('button',{name:'Print handoff'}).isEnabled(),true);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(faults,[]);
    console.log('Lapis Orrery '+config.width+' px ('+config.reducedMotion+'): gallery + 3 isolated routes + handoff card, DST offset repeat, date shifts, staged shutters, and utility behavior');
    await page.close();
  }
  if(process.env.LAPIS_QA){
    const page=await browser.newPage({viewport:{width:1480,height:474}});
    const caps=['First 01:30 · GMT−4','Shutters and dial travel','Repeated 01:30 · GMT−5'];
    await page.setContent('<style>*{box-sizing:border-box}body{padding:30px;margin:0;background:#2b3a5a;color:#f1e6cc;font:18px/1.48 system-ui}main{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}figure{margin:0;padding:8px;background:#404f72;border:1px solid #9ea9c3;border-radius:13px}img{width:100%;display:block;border-radius:8px}figcaption{margin:7px 4px;color:#e1e6de}h1,p{margin:.27em 0 .75em}</style><h1>Lapis Orrery · repeated-hour study</h1><p>Three real Chromium captures of the New York autumn clock transition at a fixed UTC comparison.</p><main>'+captured.map((b,i)=>'<figure><img src="data:image/png;base64,'+b.toString('base64')+'"><figcaption>'+caps[i]+'</figcaption></figure>').join('')+'</main>');
    await page.screenshot({path:process.env.LAPIS_QA,fullPage:true});
  }
}finally{await browser?.close();server.close();}
