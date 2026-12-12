import assert from 'node:assert/strict';

// A #tree link is opened in memory. A real edit followed by Undo persists that
// canvas without changing its content or leaving an entry on the undo stack.
export async function saveInitialDraft(page){
 const field=page.locator('#project-name'),name=await field.inputValue();
 await field.fill('Draft persistence check');await field.press('Tab');
 await page.locator('#undo').click();
 return savedDraft(page,p=>p.name===name);
}

// Address the browser session's exact project. Never accept the v1 compatibility
// mirror or a different tab's most recently written canvas as proof of persistence.
export async function savedDraft(page,ready=()=>true){
 const deadline=Date.now()+7000;
 do{
  const text=await page.evaluate(async()=>{
   const id=history.state?.momoDraft;
   if(!id)throw Error('Missing active canvas draft ID');
   const db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open('momo-texture-canvas-drafts');
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
   });
   try{
    return await new Promise((resolve,reject)=>{
     const request=db.transaction('projects').objectStore('projects').get(id);
     request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
    });
   }finally{db.close();}
  });
  if(text){const p=JSON.parse(text);if(ready(p))return p;}
  await new Promise(resolve=>setTimeout(resolve,30));
 }while(Date.now()<deadline);
 assert.fail('Active canvas draft did not reach the expected state');
}
