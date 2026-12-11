const {chromium,webkit}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const root='./';
let legacy=false;
const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.split('/').pop()||'index.html';
  const path=(legacy&&fs.existsSync('work/live-base/'+file)?'work/live-base/':root)+file;
  if(!/^[a-z0-9.-]+$/.test(file)||!fs.existsSync(path)){res.writeHead(404);res.end();return;}
  const mime={html:'text/html; charset=utf-8',js:'text/javascript',json:'application/json',png:'image/png'};
  res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]||'text/plain','Cache-Control':'no-store'});res.end(fs.readFileSync(path));
});
const listen=()=>new Promise(done=>server.listen(8766,'127.0.0.1',done));
const stop=()=>new Promise(done=>{server.close(done);server.closeAllConnections()});
const url='http://127.0.0.1:8766/fdc-pendientes/';
(async()=>{
 await listen();
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch({headless:true});
 try {
  const ctx=await browser.newContext({viewport:{width:390,height:844}}),page=await ctx.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.waitForSelector('#offline.ready');
  assert.equal(await page.locator('#rows tr').count(),17);
  await page.selectOption('#preset','2');await page.fill('#dist','10');
  assert.equal(await page.innerText('#mm'),'50 mm');
  assert.equal(await page.innerText('#obra'),'5 por mil · 5 líneas por metro');
  assert.match(await page.innerText('#equiv'),/5‰ \(5 por mil\)/);
  assert.match(await page.innerText('#rows'),/5 por mil/);
  for(const unit of ['mil','deg','pct']){await page.selectOption('#unit',unit);assert.equal(await page.innerText('#mm'),'50 mm');}
  await page.fill('#dist','');assert.equal(await page.innerText('#cm'),'Valor inválido');assert(await page.locator('#copy').isDisabled());
  await page.fill('#dist','10');
  assert.match(await page.innerText('#pipe-axis'),/26,5 cm sobre cielo/);
  assert.match(await page.innerText('#pipe-status'),/7 cm/);
  await page.click('#pipe-clash');assert.match(await page.innerText('#pipe-status'),/Sobresale 1 cm/);
  await page.click('#pipe-fit');await page.fill('#pipe-r','8');assert.match(await page.innerText('#pipe-status'),/faltan 1 cm/);
  await page.fill('#pipe-r','7');assert.match(await page.innerText('#pipe-status'),/Justo/);
  await page.fill('#pipe-r','0');await page.fill('#pipe-s','0');assert.match(await page.innerText('#pipe-max'),/Sin caída/);
  await page.fill('#pipe-g','25');assert.match(await page.innerText('#pipe-max'),/ni al inicio/);
  await page.click('#pipe-fit');await page.selectOption('#pipe-preset','75.5');assert.match(await page.innerText('#pipe-status'),/6,45/);
  await page.fill('#pipe-d','80');assert.equal(await page.inputValue('#pipe-preset'),'custom');assert.match(await page.innerText('#pipe-status'),/6 cm/);
  await page.fill('#pipe-s','11');assert.match(await page.innerText('#pipe-status'),/Revisá/);assert(await page.locator('#pipe-copy').isDisabled());
  await page.fill('#pipe-s','2');await page.reload();await page.waitForSelector('#offline.ready');assert.equal(await page.inputValue('#pipe-d'),'80');
  await page.fill('#terrace-length','12.85');
  assert.match(await page.innerText('#terrace-results'),/6,425 cm/);
  assert.match(await page.innerText('#terrace-results'),/25,7 cm/);
  await page.click('[data-slope="1.5"]');assert.equal(await page.innerText('#cm'),'-19,275 cm');assert.equal(await page.inputValue('#preset'),'custom');
  await page.fill('#terrace-length','');assert.match(await page.innerText('#terrace-results'),/Ingresá/);
  await page.fill('#terrace-length','10');await page.reload();assert.equal(await page.inputValue('#terrace-length'),'10');
  if(process.env.BROWSER!=='webkit'){const cdp=await ctx.newCDPSession(page);const install=await cdp.send('Page.getInstallabilityErrors');assert.deepEqual(install.installabilityErrors,[]);}
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow at ${width}`);
   if(width===390||width===1440)await page.screenshot({path:`work/v4-${width}.png`,fullPage:true});
  }
  await page.click('#theme');await page.screenshot({path:'work/v4-dark.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});await page.click('#pipe-clash');await page.locator('#fdc-pipes').screenshot({path:'work/v4-pipes-mobile.png'});
  await stop();assert.equal(await fetch(url).then(()=>true,()=>false),false);
  await page.goto(url+'?offline=1');await page.waitForSelector('#offline.ready');
  await page.click('#pipe-fit');assert.match(await page.innerText('#pipe-status'),/7 cm/);
  await page.fill('#terrace-length','20');assert.match(await page.innerText('#terrace-results'),/40 cm/);
  await page.evaluate(async()=>{const c=await caches.open('fdc-pendientes-pages-4');await c.delete(new URL('icon-192.png',location.href).href);window.dispatchEvent(new Event('offline'));});
  await page.getByText(/Caché incompleta/).waitFor();
  await listen();await page.click('#offline');await page.waitForSelector('#offline.ready');
  assert.deepEqual(errors,[]);console.log('PASS calculations, pipes, reserves, invalid input, persistence, terraces, responsive widths, installability, offline restart and cache repair');
  await ctx.close();
  // Existing installed v2 must receive both new worker and new HTML.
  legacy=true;
  const old=await browser.newContext(),p=await old.newPage();
  await p.goto(url);await p.waitForSelector('#offline.ready');assert.equal(await p.locator('#fdc-pipes').count(),0);
  await p.evaluate(async()=>{await caches.open('unrelated-app');localStorage.setItem('fdc-theme','dark');});
  legacy=false;
  await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()});
  await p.waitForSelector('#fdc-pipes',{timeout:20000});await p.waitForSelector('#offline.ready');
  const keys=await p.evaluate(()=>caches.keys());assert(keys.includes('fdc-pendientes-pages-4'));assert(!keys.includes('fdc-pendientes-pages-2'));assert(keys.includes('unrelated-app'));
  assert(await p.locator('body').evaluate(e=>e.classList.contains('dark')));
  await p.reload();await p.waitForSelector('#offline.ready');assert.equal(await p.locator('#fdc-pipes').count(),1);
  console.log('PASS upgrade from deployed v2: new HTML, old cache cleanup, unrelated cache and theme preserved, no reload loop');
 } finally {await browser.close();await stop();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
