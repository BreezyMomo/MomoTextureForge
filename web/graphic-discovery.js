import {BY_ID,CATEGORIES} from './catalog.js';
import {graphicNameMetadata,graphicSearchText} from './graphic-name.js';
import {graphicCategorySearchText} from './graphic-categories.js';
import {UI_CATALOGS} from './locales/catalogs.js';
import {libraryAliases} from './library-policy.js';

// Facets describe common uses. A graphic can match several uses without
// changing its category, identity, ownership or saved definition.
const purposes={
 burst:{categories:['energy'],types:['SpikeBurst','NovaBurst','BallisticSparks','Sunburst','SunburstRays'],examples:['hitFlash','brokenShockwaveRing','frostNova','frostCrystals','fireExplosion','holographicImpact','lightningStrike','shockwaveRefraction','cleanRings']},
 trail:{categories:['ribbon'],types:['SpeedLines','RadialStreak'],examples:['swordTrail','curledCelebrationStreamers']},
 dissolve:{categories:['mask','noise'],examples:['dissolveMask','burnDissolve']},
 ui:{categories:['digital','light','gradient'],types:['Star','Ring','CompassTick','RingPulse','EnergyRing'],examples:['roundedBorderLightStrip','starContourLights','radarHalo','coreHalo','stardustSpiral','energyPulses','cleanRings']},
 environment:{categories:['atmosphere','water','natural'],types:['Fireflies','Starfield','AuroraVeil','GodRay','BokehDust'],examples:['auroraCurtain','holyCurtain','heatHaze','waterRipples','liquidRipples','starcoreCollapse','eventHorizon','flameSigil']}
};
export const GRAPHIC_PURPOSES=Object.keys(purposes);
const terms=keys=>Object.values(UI_CATALOGS).flatMap(catalog=>keys.map(key=>catalog[key])).filter(Boolean);
export function matchesPurpose(entry,purpose){
 if(!purpose)return true;
 const spec=purposes[purpose];if(!spec)return false;
 if(entry.nameKey)return spec.examples.includes(entry.nameKey.split('.')[1]);
 const type=entry.builtin??entry.root?.type,category=CATEGORIES[BY_ID.get(type)?.category]?.id;
 return spec.categories.includes(category)||!!spec.types?.includes(type)||entry.tags?.includes(purpose);
}
export function searchRank(entry,query){
 const q=query.trim().toLocaleLowerCase();if(!q)return 0;
 const words=q.split(/\s+/),example=entry.nameKey!==undefined;
 const meta=example?entry:graphicNameMetadata(entry);
 const names=[meta.name,...(example?terms([entry.nameKey]):Object.values(meta.aliases??{})),entry.builtin].filter(Boolean).map(s=>s.toLocaleLowerCase());
 if(names.includes(q))return 0;
 if(names.some(name=>name.startsWith(q)))return 1;
 if(names.some(name=>name.includes(q)))return 2;
 const matches=value=>words.every(word=>value.includes(word));
 if(matches(names.join(' ')))return 3;
 const extra=example?terms(entry.tags).join(' '):[libraryAliases(entry.builtin),...(entry.tags??[])].join(' ');
 if(matches(names.join(' ')+' '+extra.toLocaleLowerCase()))return 4;
 if(example)return Infinity;
 return matches(graphicSearchText(entry)+' '+graphicCategorySearchText(entry))?5:Infinity;
}
export function rankedMatches(entries,query,variants=entry=>[entry]){
 if(!query.trim())return entries;
 return entries.map(entry=>({entry,rank:Math.min(...variants(entry).map(item=>searchRank(item,query)))}))
  .filter(match=>Number.isFinite(match.rank)).sort((a,b)=>a.rank-b.rank).map(match=>match.entry);
}
