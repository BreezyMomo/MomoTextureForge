import test from 'node:test';
import assert from 'node:assert/strict';
import {draftHandle,draftTarget} from '../web/canvas-drafts.js';
import {rankedMatches,matchesPurpose} from '../web/graphic-discovery.js';
import {filterGraphicList} from '../web/graphic-list-filters.js';
import {graphicListPreferences} from '../web/graphic-list-preferences.js';
import {matchingExamples} from '../web/library-discovery-ui.js';
import {treeSamples} from '../web/tree-samples.js';

test('an out-of-date tab forks its own draft without changing the active canvas',()=>{
 const base={...draftHandle(true),revision:'a'},current={...base,revision:'b'};
 assert.equal(draftTarget(base,base),base);
 const branch=draftTarget(base,current);
 assert.notEqual(branch.id,base.id);assert.equal(branch.example,true);assert.equal(branch.revision,null);
 assert.equal(base.revision,'a');assert.equal(current.revision,'b');
});

test('search prioritizes localized graphic names and aliases, then tags and categories',()=>{
 const entries=[
  {id:'1',category:'Fire',name:'Smoke'},
  {id:'2',name:'Burst',tags:['Fire']},
  {id:'3',name:'Other Fire'},
  {id:'4',name:'Fire ball'},
  {id:'5',name:'火焰',aliases:{en:'Fire'}}
 ];
 const original=structuredClone(entries);
 assert.deepEqual(rankedMatches(entries,' FIRE ').map(e=>e.id),['5','4','3','2','1']);
 assert.deepEqual(filterGraphicList(entries,{query:'ball fire'}).map(e=>e.id),['4']);
 assert.deepEqual(rankedMatches(entries,'No matches'),[]);
 assert.deepEqual(entries,original);
});

test('purpose and example results respect browse mode and preserve the underlying library',()=>{
 const entries=[{id:'a',builtin:'Slash',animated:true},{id:'b',builtin:'Fire'},{id:'c',builtin:'ValueNoise'}];
 assert.deepEqual(filterGraphicList(entries,{mode:'animated',purpose:'trail'}),[entries[0]]);
 assert.equal(matchesPurpose(entries[1],'environment'),true);
 assert.equal(matchesPurpose(entries[2],'dissolve'),true);
 const examples=treeSamples(),results=matchingExamples(examples,'冲击环','','all');
 assert.ok(results.some(e=>e.nameKey==='examples.brokenShockwaveRing.name'));
 assert.ok(results.some(e=>e.nameKey==='examples.cleanRings.name'));
 assert.deepEqual(matchingExamples(examples,'冲击环','','favorites'),[]);
 assert.deepEqual(matchingExamples(examples,'shockwave','','recent'),[]);
 assert.ok(matchingExamples(examples,'','burst','animated').some(e=>e.nameKey==='examples.hitFlash.name'));
 const base={mode:'all',categories:[],query:'',view:'grid',favorites:[],recent:[],closedGroups:[]};
 const view=['grid','compact','list'];
 const changed=graphicListPreferences(base,{purpose:'trail',view:'compact'},entries,view);
 assert.equal(changed.purpose,'trail');assert.equal(changed.view,'compact');
 assert.deepEqual(graphicListPreferences(changed,{restore:base},entries,view),base);
 assert.throws(()=>graphicListPreferences(base,{purpose:'unknown'},entries,view));
});
