import {draftStore,draftSession} from './canvas-drafts.js';
import {uiText,uiFormat,uiError} from './ui-language.js';
import {interfaceLanguage} from './language.js';
import {messageError} from './message-catalog.js';

const make=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node;};
export async function showDrafts({ready,open,confirm,thumbs,decode}){
 if(document.querySelector('.draft-browser'))return;
 const dialog=make('dialog'),header=make('header'),list=make('div'),message=make('p'),close=make('button',uiText('common.close'));
 const title=uiText('libraryReview.recent');
 dialog.className='draft-browser';dialog.setAttribute('aria-label',title);list.className='draft-cards';
 message.setAttribute('role','status');message.textContent=uiText('libraryReview.local');
 header.append(make('strong',title),close);close.onclick=()=>dialog.close();
 dialog.append(header,message,list);document.body.append(dialog);
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 dialog.showModal();let waiting=false;
 const observer=new IntersectionObserver(changes=>{
  for(const {target,isIntersecting}of changes)if(isIntersecting){
   observer.unobserve(target);void fallbackThumbnail(target);
  }
 },{root:list});
 dialog.onclose=()=>{observer.disconnect();dialog.remove();};
 async function fallbackThumbnail(img){
  try{
   const item=img.draft,record=await draftStore.read(item.id);
   if(!record||record.meta.revision!==item.revision||!dialog.open)return;
   const state=await decode(record);if(!dialog.open)return;
   const preview=make('canvas'),ratio=state.canvas.ratio;
   preview.width=Math.round(Math.min(1,ratio)*112);preview.height=Math.round(Math.min(1,1/ratio)*112);
   thumbs.paint(preview,state);img.src=preview.toDataURL();
   await draftStore.thumbnail(item.id,item.revision,img.src);
  }catch{/* An unreadable thumbnail must not prevent a recovery attempt. */}
 }
 function add(item){
  const row=make('article'),restore=make('button'),img=make('img'),caption=make('span'),current=item.id===draftSession.handle.id;
  const stamp=new Intl.DateTimeFormat(interfaceLanguage(),{dateStyle:'medium',timeStyle:'medium'}).format(new Date(item.modified));
  const type=item.example?uiText('libraryReview.example'):uiText('editor.canvas');
  img.alt='';img.width=img.height=76;
  if(item.thumbnail)img.src=item.thumbnail;else{img.draft=item;observer.observe(img);}
  restore.className='draft-restore';restore.disabled=current;
  restore.setAttribute('aria-label',uiFormat('libraryReview.restore',item.name));
  caption.append(make('strong',item.name),make('small',type+' · '+stamp));
  restore.append(img,caption);row.append(restore);row.dataset.draftId=item.id;
  if(current){row.dataset.current='true';row.append(make('small',uiText('libraryReview.current')));}
  else{
   const remove=make('button',uiText('common.delete'));
   remove.setAttribute('aria-label',uiFormat('libraryReview.remove',item.name));row.append(remove);
   remove.onclick=async()=>{
    if(waiting)return;waiting=true;
    try{
     if(!await confirm(uiFormat('libraryReview.confirmRemove',item.name)))return;
     if(!await draftStore.remove(item.id,item.revision))throw messageError('libraryReview.changed');
     row.remove();if(!list.childElementCount)message.textContent=uiText('libraryReview.noDrafts');
    }catch(error){message.textContent=uiError(error);}finally{waiting=false;}
   };
  }
  restore.onclick=async()=>{
   if(waiting||current)return;waiting=true;
   try{
    const record=await draftStore.read(item.id);
    if(!record||record.meta.revision!==item.revision)throw messageError('libraryReview.changed');
    const project=await decode(record);
    if(dialog.open&&open(project,{id:item.id,revision:item.revision,example:item.example}))dialog.close();
   }catch(error){message.textContent=uiError(error);}finally{waiting=false;}
  };
  list.append(row);
 }
 try{
  await ready;
  const items=await draftStore.list();
  if(!dialog.open)return;
  if(!items.length)message.textContent=uiText('libraryReview.noDrafts');
  for(const item of items)add(item);
 }catch(error){message.textContent=uiError(error);}
}
