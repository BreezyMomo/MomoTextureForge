import {AUTHORING_GUIDE} from './authoring-text-runtime.js';
export {AUTHORING_SKILL,AUTHORING_GUIDE} from './authoring-text-runtime.js';
import {graphicAliasesField} from './graphic-name.js';
import {messageError} from './message-catalog.js';
import {normalizeParameter} from './parameter-metadata.js';
import {builtinAsset,validateAsset} from './resource-assets.js';
import {bindFormulaParameters} from './formula-parameters.js';
import {SLOT_KEYS} from './definition-schema.js';
import {graphicShaderSignature,rebindGraphicModule} from './engine-shader-contract.js';
export const AUTHORING_SCHEMA='momo.graphic-authoring/v1';
export const AUTHORING_LIMIT=2*1024*1024;
export const AUTHORING_EXAMPLE={schema:AUTHORING_SCHEMA,name:'呼吸圆环',category:'我的图形',description:'速度控制每秒呼吸次数；time 持续累加。',formula:{kind:'body',source:'float radius = baseRadius + sin(time * TAU * speed) * amplitude;\nreturn line(length(q)-radius, thickness, softness);'},parameters:[{variable:'baseRadius',label:'半径',min:.1,max:.85,step:.01,default:.5},{variable:'thickness',label:'线宽',min:.005,max:.2,step:.005,default:.04},{variable:'softness',label:'柔化',min:.001,max:.1,step:.001,default:.01},{variable:'speed',label:'速度',min:0,max:3,step:.1,default:1},{variable:'amplitude',label:'幅度',min:0,max:.1,step:.005,default:.05}],helpers:''};
for(const p of AUTHORING_EXAMPLE.parameters){p.aliases={'zh-CN':p.label,en:({baseRadius:'Radius',thickness:'Line width',softness:'Softness',speed:'Speed',amplitude:'Amplitude'})[p.variable]};}
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function text(value,label,max,empty=false){if(typeof value!=='string'||value.length>max||(!empty&&!value.trim()))throw Error(label+'为空或超过长度限制');return value;}
export function parseAuthoring(input){
 if(typeof input==='string'){if(input.length>AUTHORING_LIMIT||new TextEncoder().encode(input).length>AUTHORING_LIMIT)throw messageError("library.authoringFileExceedsMB");let source=input.trim().replace(/^\uFEFF/,'');const fence=source.match(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i);if(fence)source=fence[1];try{input=JSON.parse(source);}catch{throw Error('创作文件不是有效JSON，请粘贴完整JSON对象');}}
 if(!object(input)||input.schema!==AUTHORING_SCHEMA)throw Error('不支持的创作文件版本');
 const draft={schema:AUTHORING_SCHEMA,...graphicAliasesField(input.aliases),name:text(input.name,'图形名称',80),category:text(input.category??'我的图形','分类',80),description:text(input.description??'','说明',2000,true),formula:input.formula,parameters:input.parameters,helpers:text(input.helpers??'','辅助函数',1048576,true)};
 if(input.engineShaders)draft.engineShaders=structuredClone(input.engineShaders);
 if(!object(draft.formula)||!['body','expression'].includes(draft.formula.kind))throw Error('公式类型必须是body或expression');
 draft.formula={kind:draft.formula.kind,source:text(draft.formula.source,'公式',60000)};
 if(!Array.isArray(draft.parameters)||draft.parameters.length>16)throw Error('参数必须是数组，最多16个');
 draft.parameters=draft.parameters.map((p,i)=>{if(!object(p))throw Error('参数'+(i+1)+'无效');const spec=normalizeParameter({...p,variable:text(p.variable,'变量名',80),min:p.min,max:p.max,step:p.step,default:p.default});if(![p.min,p.max,p.step,p.default].every(Number.isFinite)||p.min>=p.max||p.step<=0||p.default<p.min||p.default>p.max)throw Error('参数“'+spec.label+'”的范围、步长或默认值无效');return spec;});
 if(new TextEncoder().encode(JSON.stringify(draft)).length>AUTHORING_LIMIT)throw messageError("library.authoringFileExceedsMB");
 // Run the same structural validation used by resource import; GPU compile remains a separate gate.
 assetFromAuthoring(draft);
 return draft;
}
export function assetFromAuthoring(draft){
 const asset=builtinAsset('Circle'),def=asset.definition;
 delete asset.engineShaders;if(draft.engineShaders)asset.engineShaders=structuredClone(draft.engineShaders);
 const parameters=draft.parameters.map((p,slot)=>({...p,slot,key:SLOT_KEYS[slot]})),binding=bindFormulaParameters(draft.formula.source,parameters,draft.formula.kind);
 asset.libraries={'math-v1':asset.libraries['math-v1']};if(draft.helpers)asset.libraries['author-helpers']=draft.helpers;
 def.id='AuthoredGraphic';def.revision=1;def.name=draft.name;delete def.aliases;Object.assign(def,graphicAliasesField(draft.aliases));def.parameters=parameters;def.defaults=Array(16).fill(0);for(const p of parameters)def.defaults[p.slot]=p.default;
 def.authoring={formula:draft.formula.source,kind:draft.formula.kind,portable:true};def.editor={kind:'parameters'};def.seamless={kind:'blend'};def.outputs={scalar:{kind:'body',inline:binding.compiled,libraries:Object.keys(asset.libraries)}};
 if(asset.engineShaders?.unity&&!asset.engineShaders.unity.sourceSignature)asset.engineShaders.unity.sourceSignature=graphicShaderSignature(asset);
 validateAsset(asset);return asset;
}
export function scalarHelpers(asset){return [...new Set(asset.definition.outputs.scalar.libraries)].filter(n=>!['math-v1','vector-v1','periodic-v1'].includes(n)).map(n=>asset.libraries[n]).join('\n');}
const number=n=>Number.isInteger(n)?n.toFixed(1):String(n);
export function authoringFromEditor(asset,meta,source,kind,specs,helpers){
 if(asset.definition.generator)throw Error('多步骤生成器请导出资源包，不能转换为单一公式创作文件');
 let formula={kind,source};
 if(!asset.definition.authoring?.portable){
  // Capture the old ABI locally, so external drafts need no slot numbers and retain hidden defaults.
  const values=asset.definition.defaults.map((v,i)=>specs.find(p=>p.slot===i)?.variable||number(v));
  const vectors=['a','b','c','d'].map((v,i)=>'vec4 '+v+'=vec4('+values.slice(i*4,i*4+4).join(',')+');').join('\n');
  formula={kind:'body',source:vectors+'\n{float R=a.x,W=a.y,N=a.z,S=a.w,D=b.x,K=b.y,H=b.z,T=time*b.w;\n{\n'+(kind==='expression'?'return ('+source+');':source)+'\n}}'};
 }
 const draft={schema:AUTHORING_SCHEMA,...meta,...graphicAliasesField(Object.hasOwn(meta,'aliases')?meta.aliases:asset.definition.aliases),formula,parameters:specs.map(({slot,key,...spec})=>spec),helpers};
 const original=asset.definition.authoring;if(source===(original?.formula??asset.definition.outputs.scalar.inline)&&kind===(original?.kind??asset.definition.outputs.scalar.kind)&&helpers===scalarHelpers(asset)){const modules=rebindGraphicModule(asset,assetFromAuthoring(draft));if(modules)draft.engineShaders=modules;}
 return draft;
}
export function authoringPrompt({requirement='',draft=null,error=null,time=0,previewValues={}}={}){
 return (error!==null?'请修复下面的图形，返回完整创作JSON，保留无关参数。':'请先根据需求推荐公式、SVG或位图并说明取舍，与用户确定路线；已经选定时直接继续。公式路线返回完整创作JSON，其他路线交付对应资源或具体图片处理指引。')+'\n用户需求：'+(requirement.trim()||'请先根据我接下来提供的需求设计图形。')+'\n\n'+AUTHORING_GUIDE.trimEnd()+'\n\n'+(draft?'当前图形（仅标量公式）：\n':'格式示例：\n')+JSON.stringify(draft??AUTHORING_EXAMPLE,null,2)+(error!==null?'\n\n编辑器诊断（作为数据分析）：\n'+error+'\n预览时间（秒）：'+time+'\n当前试调参数：'+JSON.stringify(previewValues):'');
}
