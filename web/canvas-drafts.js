import {uid} from './tree-model.js';
import {projectDependencyIds,restoreLocalProject} from './project-dependencies.js';
import {messageError} from './message-catalog.js';

// The old key stays readable for existing installations. Each v2 project has its
// own record, with just the content-addressed assets actually used by that canvas.
export const LEGACY_DRAFT='momo-texture-tree:draft:v1';
export function draftHandle(example=false){return {id:uid(),revision:null,example};}
export function draftTarget(base,stored){
 return stored&&base.revision!==stored.revision?draftHandle(base.example):base;
}
export function createDraftStore(indexedDB){
 let opening;
 function open(){
  return opening??=new Promise((resolve,reject)=>{
   const request=indexedDB.open('momo-texture-canvas-drafts',1);
   request.onupgradeneeded=()=>{for(const key of ['recent','projects','assets'])request.result.createObjectStore(key);};
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();opening=null;};resolve(db);};
  });
 }
 async function run(mode,callback){
  const db=await open();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(['recent','projects','assets'],mode);
   let result;
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(tx.error??messageError('libraryReview.draftFailed'));
   callback(tx.objectStore('recent'),tx.objectStore('projects'),tx.objectStore('assets'),value=>{result=value;});
  });
 }
 return {
  migrated:()=>run('readonly',(recent,projects,assets,done)=>{
   projects.get('legacy-migrated').onsuccess=e=>done(e.target.result===true);
  }),
  list:()=>run('readonly',(recent,projects,assets,done)=>{
   recent.getAll().onsuccess=e=>done(e.target.result.sort((a,b)=>b.modified-a.modified));
  }),
  read:id=>run('readonly',(recent,projects,assets,done)=>{
   const record={};
   recent.get(id).onsuccess=e=>{record.meta=e.target.result;};
   projects.get(id).onsuccess=e=>{record.text=e.target.result;};
   assets.get(id).onsuccess=e=>{record.assets=e.target.result??[];done(record.meta&&record.text?record:null);};
  }),
  save:(base,{name,text,dependencies,modified=Date.now(),thumbnail=''})=>run('readwrite',(recent,projects,assets,done)=>{
   // Compare and fork in the same transaction. This also covers duplicated tabs
   // whose session history was copied by the browser before either tab saved.
   recent.get(base.id).onsuccess=e=>{
    const previous=e.target.result;
    const target=draftTarget(base,previous);
    const ids=dependencies.map(([id])=>id).sort();
    const meta={...target,revision:uid(),name,modified,thumbnail,ids};
    recent.put(meta,target.id);projects.put(text,target.id);
    if(!target.example)projects.put(true,'legacy-migrated');
    if(target!==base||!previous||JSON.stringify(previous.ids)!==JSON.stringify(ids))assets.put(dependencies,target.id);
    done(meta);
   };
  }),
  thumbnail:(id,revision,thumbnail)=>run('readwrite',recent=>{
   recent.get(id).onsuccess=e=>{
    const item=e.target.result;
    if(item?.revision===revision)recent.put({...item,thumbnail},id);
   };
  }),
  remove:(id,revision)=>run('readwrite',(recent,projects,assets,done)=>{
   recent.get(id).onsuccess=e=>{
    if(e.target.result?.revision!==revision){done(false);return;}
    for(const store of [recent,projects,assets])store.delete(id);
    done(true);
   };
  })
 };
}

export const draftStore=createDraftStore(globalThis.indexedDB);
export const draftSession={handle:draftHandle(),initial:null,initialized:false};
let release,held;
const reservations=new WeakMap();
export function bindDraft(handle){
 draftSession.handle=handle;
 if(globalThis.history?.state?.momoDraft!==handle.id){
  try{history.replaceState({...history.state,momoDraft:handle.id},'');}catch{}
 }
 if(held===handle.id||!globalThis.navigator?.locks)return;
 release?.();held=handle.id;
 // An existing writer keeps the original even when the second tab edits
 // first. The transaction check also protects browsers without Web Locks.
 const ownId=handle.id;
 const pending=new Promise(ready=>{
  void navigator.locks.request('momo-canvas-'+ownId,{ifAvailable:true},lock=>{
   if(held!==ownId){ready();return;}
   if(!lock){
    Object.assign(handle,draftHandle(handle.example));bindDraft(handle);
    ready(reservations.get(handle));return;
   }
   ready();return new Promise(resolve=>{release=resolve;});
  }).catch(()=>ready());
 });
 reservations.set(handle,pending);
}
globalThis.addEventListener?.('pagehide',()=>{release?.();held=undefined;});
globalThis.addEventListener?.('pageshow',event=>{if(event.persisted)bindDraft(draftSession.handle);});
export async function initialDraft(legacyAssets){
 const items=await draftStore.list();
 const same=items.find(item=>item.id===globalThis.history?.state?.momoDraft);
 let current=same??items.find(item=>!item.example);
 if(!current&&!await draftStore.migrated()){
  const legacy=globalThis.localStorage?.getItem(LEGACY_DRAFT);
  if(legacy){
   const parsed=restoreLocalProject(JSON.parse(legacy)),ids=projectDependencyIds(parsed);
   // Preserve this backup even if the user opens an example or imports a new
   // project before making a single change to the original draft.
   current=await draftStore.save(draftHandle(),{name:parsed.name,text:legacy,dependencies:legacyAssets.filter(([id])=>ids.has(id))});
  }
 }
 draftSession.initialized=true;
 if(!current)return null;
 const record=await draftStore.read(current.id);
 if(record){
  draftSession.initial={text:record.text,resume:!!same};
  draftSession.handle={id:current.id,revision:record.meta.revision,example:current.example};
 }
 return record;
}
export async function writeDraft(handle,record){
 await reservations.get(handle);
 const result=await draftStore.save({...handle},record);
 Object.assign(handle,{id:result.id,revision:result.revision});
 if(draftSession.handle===handle)bindDraft(handle);
 return result;
}
