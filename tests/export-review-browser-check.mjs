import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import {readFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {project,node} from '../web/tree-model.js';
import {exampleProject} from '../web/project-examples.js';

const root=fileURLToPath(new URL(process.argv.includes('--built')?'../site/':'../web/',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.glsl':'text/plain','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{
  const name=new URL(req.url,'http://localhost').pathname,file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
  if(!file.startsWith(root)||!types[path.extname(file)])throw Error();
  res.setHeader('Content-Type',types[path.extname(file)]);res.end(await readFile(file));
 }catch{res.writeHead(404);res.end();}
});
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const page=await browser.newPage({viewport:{width:1440,height:980},acceptDownloads:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const capture=async name=>{
 if(!process.argv.includes('--screenshots'))return;
 await mkdir('test-results/export-review',{recursive:true});
 await page.locator('#global-panel>section').screenshot({path:'test-results/export-review/'+name+'.png'});
};
try{
 await page.addInitScript(()=>localStorage.setItem('momo-texture-language:v1',JSON.stringify(['en','zh-CN'])));
 const p=project(),shape=node('shape','Circle');
 shape.name='Jump sample';shape.tracks.opacity={mode:'absolute',ease:'linear',keys:[[0,0],[.49,0],[.5,1],[1,1]]};p.root.children=[shape];
 Object.assign(p.output,{width:2048,height:2048,seconds:1,exportSeconds:1,fps:8,columns:8});
 await page.goto('http://127.0.0.1:'+server.address().port+'/#tree='+Buffer.from(JSON.stringify(p)).toString('base64'));
 await page.waitForFunction(()=>['true','error'].includes(document.documentElement.dataset.ready));
 if(await page.evaluate(()=>document.documentElement.dataset.ready==='error'))throw Error(await page.locator('#startup-error-detail').textContent());
 await page.locator('#export-now').click();
 await page.locator('#global-controls select').first().selectOption('atlas');
 await page.locator('#global-actions .review-alert').click();
 await capture('budget');
 await page.locator('.export-review[data-valid=false] .review-actions button').first().click();
 await page.locator('.export-review[data-valid=true] summary').click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:/metadata JSON/}).click()]);
 const info=JSON.parse(await readFile(await download.path(),'utf8'));
 assert.equal(info.frames,8);assert.equal(info.atlases[0].frameWidth,1024);
 await page.getByRole('button',{name:'Run check'}).click();
 await page.locator('.review-three canvas').first().waitFor();
 assert.equal(await page.locator('.review-three canvas').count(),3);
 assert.equal(await page.locator('.review-two canvas').count(),2);
 assert.match(await page.locator('.review-result').innerText(),/Possible frame jumps · 1/);
 await page.getByRole('button',{name:/Loop seam/}).click();
 await page.locator('.review-playback canvas').waitFor();
 await page.getByRole('button',{name:'Locate layers'}).click();
 await page.getByRole('button',{name:/Jump sample ·/}).waitFor();
 await page.locator('.review-result').scrollIntoViewIfNeeded();
 await capture('inspect');
 await page.getByRole('button',{name:/Jump sample ·/}).click();
 assert.equal(await page.locator('#global-panel').isVisible(),false);
 await page.locator('#export-now').click();
 await page.locator('#global-controls select').filter({has:page.locator('option[value=rgba]')}).first().selectOption('rgba');
 await page.locator('.review-channels button').click();
 assert.equal(await page.locator('.review-channels canvas').count(),5);
 await page.locator('.review-channels').scrollIntoViewIfNeeded();
 await capture('channels');
 const frost=exampleProject('examples.frostCrystals.name');
 await page.goto('http://127.0.0.1:'+server.address().port+'/?preview-time=0.25#tree='+Buffer.from(JSON.stringify(frost)).toString('base64'));
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');
 assert.equal(await page.locator('#project-name').inputValue(),frost.name);
 assert.equal(await page.locator('#tree-time').inputValue(),'0.25');
 if(!await page.locator('#animation-panel').isVisible())await page.locator('#open-docked-timeline').click();
 await page.locator('.studio-beat').first().waitFor();
 assert.equal(await page.locator('.studio-beat').count(),4);
 await page.locator('.studio-beat').last().click();
 assert.ok(Math.abs(Number(await page.locator('#tree-time').inputValue())-32/48)<.002);
 await page.locator('#export-now').click();
 await page.locator('#global-controls select').first().selectOption('atlas');
 assert.match(await page.locator('.export-review[data-valid=true]').innerText(),/7 × 7.*49/);
 assert.deepEqual(errors,[]);
 console.log('Atlas fixes, metadata, spatial and temporal seam views, slow replay, jump attribution and RGBA inspection passed.');
}catch(error){
 console.error(errors,await page.locator('#global-controls').innerText({timeout:1000}).catch(()=>''));
 await mkdir('test-results/export-review',{recursive:true});
 await page.screenshot({path:'test-results/export-review/failure.png'}).catch(()=>{});
 throw error;
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
