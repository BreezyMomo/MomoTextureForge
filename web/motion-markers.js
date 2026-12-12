export const beats = ['charge','burst','impact','decay'];
export function sanitizeMarkers(raw){
 if(!Array.isArray(raw))return [];
 const seen=new Set();
 return raw.filter(item=>{
  if(!beats.includes(item?.beat)||!Number.isFinite(item.at)||item.at<0||item.at>1||seen.has(item.beat))return false;
  seen.add(item.beat);return true;
 }).map(({beat,at})=>({beat,at})).sort((a,b)=>a.at-b.at);
}
