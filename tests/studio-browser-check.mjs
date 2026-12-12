import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {exampleProject} from '../web/project-examples.js';
import {node,project} from '../web/tree-model.js';
import {savedDraft} from './helpers/current-draft.mjs';
import {chooseWorkbench} from './workbench-browser.mjs';

const mode=process.argv.includes('--built')?'site':process.argv.includes('--standalone')?'dist':'web';
const root=path.resolve(mode),output=path.resolve('test-results/studio',mode);
await mkdir(output,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.glsl':'text/plain','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=http.createServer(async(req,res)=>{
 try{
  const name=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(name==='/'?(mode==='dist'?'/MomoTextureForge.html':'/index.html'):name));
  if(!file.startsWith(root+path.sep)||!types[path.extname(file)])throw Error();
  res.setHeader('Content-Type',types[path.extname(file)]);res.end(await readFile(file));
 }catch{res.writeHead(404);res.end();}
});
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const page=await browser.newPage({viewport:{width:1366,height:768},locale:'zh-CN'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const $=s=>page.locator(s),click=s=>$(s).first().click();
const settle=async()=>{await page.waitForFunction(()=>!document.querySelector('.dock-motion'));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
const shot=async filename=>{await settle();await page.screenshot({path:path.join(output,filename+'.png')});};
async function open(id){
 const p=typeof id==='string'?exampleProject('examples.'+id+'.name'):id;
 await page.goto('about:blank');
 await page.goto('http://127.0.0.1:'+server.address().port+'/?preview-time=0.25#tree='+Buffer.from(JSON.stringify(p)).toString('base64'));
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
 await settle();
}
try{
 await open('frostCrystals');
 await click('#open-docked-timeline');await settle();
 const box=await $('#tree-preview-surface').boundingBox();
 assert.ok(box.height>=220,JSON.stringify(box));
 assert.ok((await $('#animation-panel').boundingBox()).width>1300);
 await click('#workspace-layout-menu');await page.getByText('特效动画工作区',{exact:true}).click();await settle();
 assert.equal(await $('.dock-stack:has([data-panel-tab="nodes"]) [data-panel-tab="library"]').count(),1);
 await $('.studio-units').selectOption('frames');
 await page.waitForFunction(()=>document.querySelector('[data-animation-cursor]').value==='12');
 assert.equal(await $('.studio-beat').count(),4);
 assert.match(await $('.studio-stats').innerText(),/49/);
 await click('.studio-grid-actions button');
 await page.waitForFunction(()=>!document.querySelector('.studio-grid-actions button').disabled);
 assert.ok(await $('.studio-atlas-grid').isVisible());
 const grid=await $('.studio-atlas-grid').boundingBox();
 await page.mouse.click(grid.x+grid.width/14,grid.y+grid.height*3/14);
 await page.waitForFunction(()=>document.querySelector('[data-animation-cursor]').value==='7');
 await $('.studio-beat').nth(2).click();
 await page.waitForFunction(()=>document.querySelector('[data-animation-cursor]').value==='12');
 await shot('frost-1366');
 await page.setViewportSize({width:1600,height:960});await shot('frost');
 await $('.studio-units').selectOption('seconds');
 assert.equal(+await $('[data-animation-cursor]').inputValue(),.4);
 for(const px of [32,64,128]){
  await $('#zoom').selectOption('px'+px);await settle();
  assert.equal((await $('#tree-preview-surface').boundingBox()).width,px);
 }
 await click('#reset-canvas-view');
 await $('#canvas-stage').focus();await page.keyboard.press('Tab');await settle();
 assert.ok((await $('#canvas-stage').boundingBox()).width>1500);
 await page.keyboard.press('Escape');await settle();
 assert.ok((await $('#canvas-stage').boundingBox()).width<1100);
 await open('holographicImpact');
 await click('.tree-node-name');await settle();
 await click('.studio-compare button');
 const pin=await $('.studio-pin').boundingBox();
 await page.mouse.move(pin.x+10,pin.y+10);await page.mouse.down();
 await page.mouse.move(pin.x-55,pin.y+45,{steps:6});await page.mouse.up();
 const moved=await savedDraft(page,p=>p.root.children[0].children.at(-1).transform.x<.6);
 const [wave,hit]=moved.root.children[0].children.slice(-2);
 assert.equal(wave.transform.x,hit.transform.x);assert.equal(wave.transform.y,hit.transform.y);
 await shot('impact');
 await click('.studio-compare button:nth-child(2)');await settle();
 assert.match(await $('#preview-title').innerText(),/A.*B/);
 assert.ok(!await $('.studio-pin').isVisible());
 await click('.studio-compare button:nth-child(3)');await click('#undo');
 await savedDraft(page,p=>p.root.children[0].children.slice(-2).every(n=>n.transform.x===.64));
 await click('.studio-controls>button');
 await $('.studio-link-content>label input').fill('Pair');
 const rows=$('.studio-link-row');
 for(const index of [1,2]){
  const row=rows.nth(index);await row.locator('input[type=checkbox]').check();
  await row.locator('select').selectOption('transform.x');
 }
 await click('.studio-link-editor footer .primary');
 await $('.studio-control input[type=range]').fill('0.55');
 await savedDraft(page,p=>p.root.children[0].children[0].children.every(n=>Math.abs(n.transform.x-.2)<1e-6));
 await $('.tree-node-name').nth(2).click();
 await click('.studio-find-button');await $('.studio-search').fill('gridDensity');
 const density=$('#inspector .tree-number-field:visible').first();
 assert.match(await density.innerText(),/网格密度/);
 await density.locator('[data-action=favorite]').click();await density.locator('[data-action=lock]').click();
 await $('.studio-search').fill('');await $('.studio-filter').selectOption('starred');
 assert.equal(await $('#inspector .tree-number-field:visible').count(),1);
 await $('.studio-filter').selectOption('locked');
 assert.equal(await $('#inspector .tree-number-field:visible').count(),1);
 const number=density.locator('input[type=number]'),before=await number.inputValue();
 await click('#inspector [data-parameter-action=randomize]');await settle();
 assert.equal(await number.inputValue(),before);
 await shot('parameters');
 await chooseWorkbench(page,'language-settings','en');await page.setViewportSize({width:1180,height:760});await settle();
 assert.equal(await $('.studio-find-button').innerText(),'Filter fields');
 assert.equal(await $('#open-docked-timeline').innerText(),'Timeline');
 assert.ok(await $('#preview-error').isHidden());
 await shot('en');
 assert.ok(await $('#inspector-tabs').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await chooseWorkbench(page,'language-settings','zh-CN');
 const timing=project();
 timing.root.children.push(node());
 for(const layer of timing.root.children)layer.tracks.opacity={mode:'absolute',ease:'linear',keys:[[.2,0],[.6,1]]};
 await open(timing);
 await $('.studio-units').selectOption('frames');
 const keys=$('.animation-key:not(.mapped)');
 await keys.nth(0).click();await keys.nth(2).click({modifiers:['Shift']});
 assert.equal(await $('.animation-key[aria-pressed=true]').count(),2);
 await click('.studio-rhythm summary');
 await $('.studio-retime input').nth(0).fill('3');
 await $('.studio-retime input').nth(2).fill('6');
 await click('.studio-retime button');
 const times=()=>$('.animation-key[aria-pressed=true]').evaluateAll(list=>list.map(k=>+k.dataset.time));
 assert.deepEqual(await times(),[.233333,.3]);
 await click('.studio-marker-controls button');
 assert.equal(await $('.studio-beat').count(),1);
 await click('#undo');assert.equal(await $('.studio-beat').count(),0);
 await click('#undo');
 assert.deepEqual(await keys.evaluateAll(list=>list.map(e=>+e.dataset.time)),[.2,.6,.2,.6]);
 assert.deepEqual(errors,[]);
 console.log({mode,canvas:box.height,atlas:true,controls:true,focus:true,compare:true,lock:true});
} catch(e){await page.screenshot({path:path.join(output,'error.png')});throw e;}
finally{await browser.close();server.close();}
