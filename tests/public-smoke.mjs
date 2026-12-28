// Verify the deployed client demo without sending customer data or WhatsApp messages.
import {chromium} from '@playwright/test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.PUBLIC_SITE_URL||'https://narasimhasaidurbha-tech.github.io/purohit-services/';
const results=[];const pass=(name,detail='')=>results.push({name,status:'PASSED',detail});
const browser=await chromium.launch({headless:true,timeout:20000,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
try{
 const page=await browser.newPage();await mkdir('reports/public-screenshots',{recursive:true});
 const response=await page.goto(base,{waitUntil:'load',timeout:30000});await page.waitForFunction(()=>document.querySelectorAll('.service').length===6,{},{timeout:15000});await page.waitForFunction(()=>{const i=document.getElementById('ganesha');return i.complete&&i.naturalWidth>0},{},{timeout:15000});assert.equal(response.status(),200);assert.equal(new URL(page.url()).protocol,'https:');pass('Public HTTPS page returns HTTP 200',page.url());
 assert.equal(await page.locator('main>section').count(),3);assert.equal(await page.locator('.service').count(),6);assert.ok(await page.locator('#intro-title').isVisible());assert.ok((await page.locator('body').innerText()).includes('పురోహిత సేవలకు స్వాగతం'));pass('Three sections and bilingual services render');
 for(const asset of ['css/style.css','js/app.js','js/config.js','js/whatsapp.js','js/recorder.js','js/validation.js','js/api.js']){const r=await page.request.get(new URL(asset,base).href);assert.equal(r.status(),200,asset);}
 pass('All frontend scripts and stylesheet load from project path');
 const img=page.locator('#ganesha');assert.ok(await img.isVisible());assert.deepEqual(await img.evaluate(i=>({w:i.naturalWidth,h:i.naturalHeight})),{w:736,h:1104});
 const png=await page.request.get(new URL('assets/images/ganesha-original.png',base).href);assert.equal(png.status(),200);assert.equal(createHash('sha256').update(await png.body()).digest('hex'),'5da986071d426f14e6d15617e6dceb080579740ce7646990e730ae0d4781497d');pass('Public original image loads with matching source SHA-256');
 for(const width of [375,390,430,768,1280,1440]){
   await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const box=await img.boundingBox();assert.ok(Math.abs(box.x+box.width/2-width/2)<2);assert.ok(Math.abs(box.width/box.height-736/1104)<0.01);
   const blessing=await page.locator('.blessing').boundingBox();const heading=await page.locator('h1').boundingBox();assert.ok(box.y>=blessing.y+blessing.height);assert.ok(box.y+box.height<=heading.y+1);
   if(width===390||width===1440)await page.screenshot({path:`reports/public-screenshots/viewport-${width}.png`,fullPage:true});pass(`Public ${width}px layout, image centering, aspect ratio and element order`);
 }
 await page.evaluate(()=>{window.openedDraft=null;window.open=(url)=>{window.openedDraft=url;return null;}});
 for(const [name,value] of Object.entries({full_name:'Demo Test',age:'30',phone_number:'9876543210',city:'పరీక్ష నగరం',village:'పరీక్ష గ్రామం',requirement_text:'పూజ & హోమం?',additional_requirements:'Morning + evening'}))await page.locator(`[name=${name}]`).fill(value);
 await page.locator('[name=consent_given]').check();await page.locator('.submit').click();
 const draft=new URL(await page.evaluate(()=>window.openedDraft));assert.equal(draft.origin,'https://wa.me');assert.equal(draft.pathname,'/917207014465');assert.ok(draft.searchParams.get('text').includes('పూజ & హోమం?'));assert.ok((await page.locator('#form-status').innerText()).includes('not been saved to a database'));pass('Public WhatsApp destination, encoded draft and honest demo notice (opening mocked)');
 await page.locator('[value=voice]').check();await page.locator('#record').click();await page.waitForFunction(()=>document.getElementById('timer').textContent!=='00:00 / 02:00');await page.locator('#record').click();await page.waitForFunction(()=>!document.getElementById('playback').hidden);
 await page.locator('#playback').evaluate(a=>a.play());await page.waitForFunction(()=>document.getElementById('playback').currentTime>0);assert.ok(await page.locator('#download-recording').isVisible());await page.locator('#delete-recording').click();assert.ok(await page.locator('#playback').isHidden());pass('Public HTTPS MediaRecorder, timer, preview, download control and deletion (synthetic microphone)');
 await writeFile('reports/public-smoke-results.json',JSON.stringify({url:base,results,passed:results.length,failed:0},null,2)+'\n');console.log(JSON.stringify({url:base,passed:results.length,failed:0,results},null,2));
}finally{await browser.close()}
