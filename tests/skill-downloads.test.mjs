import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {helpSections} from '../web/user-help.js';
import {skillPackage} from '../web/skill-downloads.js';
import {decodeZIP} from '../web/resource-zip.js';
const text=bytes=>new TextDecoder().decode(bytes);
const normalized=value=>value.replace(/\r\n?/g,'\n');
test('both downloadable skills have their own entrypoint and all reference links resolve',async()=>{
 for(const [kind,folder] of [['author','texture-forge-author'],['effects','texture-forge-effects']]){
  const pack=await skillPackage(kind),files=await decodeZIP(pack.bytes),entry=text(files.get(folder+'/SKILL.md'));
  assert.ok(entry.includes('name: '+folder));
  assert.ok(files.has(folder+'/SKILL.en.md'),'English Skill entry is bundled');
  assert.ok(text(files.get(folder+'/SKILL.en.md')).includes('name: '+folder));
  for(const [name,bytes]of files)if(name.endsWith('.md'))for(const match of text(bytes).matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)){
   const path=match[1];if(/^[a-z]+:/i.test(path))continue;
   const relative=new URL(path,'https://skill.local/'+name).pathname.slice(1);assert.ok(files.has(relative),name+' -> '+path);
  }
  if(kind==='author')assert.ok(files.has(folder+'/scripts/texforge.mjs'));
  else assert.ok([...files.keys()].every(name=>name.endsWith('.md')));
 }
 await assert.rejects(()=>skillPackage('unknown'),/未知Skill/);
});
test('both Skill downloads match maintained bilingual instructions and effects use dynamic catalog context',async()=>{
 for(const kind of ['author','effects']){
  const files=await decodeZIP((await skillPackage(kind)).bytes);
  const folder='texture-forge-'+kind+'/references/';
  const references=await readdir(new URL('../skills/'+folder,import.meta.url),{recursive:true});
  for(const name of references.filter(name=>name.endsWith('.md'))){
   const entry=folder+name.replaceAll('\\','/');
   assert.ok(files.has(entry),'Missing reference: '+entry);
  }
  for(const [name,bytes]of files)if(name.endsWith('.md'))assert.equal(normalized(text(bytes)).trimEnd(),normalized(await readFile(new URL('../skills/'+name,import.meta.url),'utf8')).trimEnd(),name);
  if(kind==='effects'){
   assert.ok(!files.has('texture-forge-effects/references/patterns.md'));
   assert.ok(files.has('texture-forge-effects/references/ai-context.md'));
  }
 }
});

test('generated parameter guidance contains display labels rather than internal message IDs',async()=>{
 const text=await readFile(new URL('../skills/texture-forge-effects/references/layout-parameters.md',import.meta.url),'utf8');
 assert.ok(text.includes('网格列数'));assert.ok(!/\b(?:editor|ui|arrangement)\.[A-Za-z]/.test(text));
});

test('the editor and the Effects Skill ship the same manual in both languages',async()=>{
 const pack=await decodeZIP((await skillPackage('effects')).bytes);
 const topics={workspace:'workspace',layout:'layout-compositing',animation:'animation-export',image:'image-editor',recipes:'recipes'};
 for(const language of ['zh-CN','en']){
  const sections=helpSections(language);
  for(const [id,file] of Object.entries(topics)){
   const path='texture-forge-effects/references/'+file+(language==='en'?'.en.md':'.md');
   const body=sections.find(section=>section.id===id).body;
   assert.equal(body,text(pack.get(path)).replace(/<!-- doc-language -->[\s\S]*?<!-- \/doc-language -->\s*/g,''),path);
   assert.doesNotMatch(body,/<!-- doc-language -->/);
  }
 }
});
