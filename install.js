import v20 from './v20.js';
import v19 from './v19.js';
import v18 from './v18.js';
import v17 from './v17.js';
import v16 from './v16.js';
import v15 from './v15.js';
import v14 from './v14.js';
import v13 from './v13.js';
import v12 from './v12.js';
import v11 from './v11.js';
import v10 from './v10.js';
import v9 from './v9.js';
import v8 from './v8.js';
import v7 from './v7.js';
import v6 from './v6.js';
import v5 from './v5.js';
import v4 from './v4.js';
import v3 from './v3.js';
import v2 from './v2.js';
import legacy from './legacy.js';
import textPack from './text7.js';
import banner from './banner7.js';
import preview from './preview7.js';
import pack from './pack.js';
import {record} from './store.js';
const $=id=>document.getElementById(id);
const files={};
export const media=name=>files[name];
export let build=pack.hash;
const versions=[pack,v20,v19,v18,v17,v16,v15,v14,v13,v12,v11,v10,v9,v8,v7,v6,v5,v4,v3,v2,legacy];
// Prior checkpoint-7 portrait/text revisions share the v7 ROM.
const revisions=[preview,banner,textPack];
const archives=[...versions,...revisions];
const canonical=id=>revisions.some(v=>v.hash===id)?v7.hash:id;
export const versionOf=id=>versions.length-versions.findIndex(v=>v.hash===canonical(id));
export const buildOf=n=>versions[versions.length-n].hash;
const key=v=>v===legacy?'pack':'pack-v'+versionOf(v.hash);
export const modern=id=>latest(id)||id===v2.hash;
export const hasHall=id=>canonical(id)===pack.hash||canonical(id)===v20.hash;
export const hasArenaScout=id=>hasHall(id)||canonical(id)===v19.hash;
export const hasTieredSwap=id=>hasArenaScout(id)||canonical(id)===v18.hash;
export const hasNatureShop=id=>hasTieredSwap(id)||canonical(id)===v17.hash||canonical(id)===v16.hash;
export const hasCustomTrain=id=>hasNatureShop(id)||canonical(id)===v15.hash||canonical(id)===v14.hash||canonical(id)===v13.hash||canonical(id)===v12.hash;
export const hasItemShop=id=>hasCustomTrain(id)||canonical(id)===v11.hash||canonical(id)===v10.hash;
export const hasIntros=id=>hasItemShop(id)||canonical(id)===v9.hash||canonical(id)===v8.hash||canonical(id)===v7.hash;
export const soundtrack=id=>hasIntros(id)||id===v6.hash||id===v5.hash;
export const expanded=id=>soundtrack(id)||id===v4.hash;
export const latest=id=>expanded(id)||id===v3.hash;
export async function readDex(){
 if(!files['dex.gz'])return {};
 return new Response(files['dex.gz'].stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
export async function readRom(id){
 id=canonical(id);
 if(id!==build){
  const prior=versions.find(v=>v.hash===id);if(!prior)throw Error('This save requires its original game ZIP.');
  const raw=await record(key(prior));
  if(!raw)throw Error('Import your original ZIP to resume.');
  const [start,end]=prior.files['frontier.gba.gz'];
  return new Uint8Array(await new Response(new Blob([raw.slice(start,end)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 }
 const stream=files['frontier.gba.gz'].stream().pipeThrough(new DecompressionStream('gzip'));
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
 if(bytes.length!==33554432)throw Error('Reimport Frontier-Game.zip.');
 return bytes;
}
export async function prepare(ready){
 $('iosGuide').hidden=!/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 async function use(raw,save){
  const archiveInfo=archives.find(v=>v.length===raw.byteLength)||pack;
  const version=revisions.includes(archiveInfo)?v7:archiveInfo;
  if(raw.byteLength!==archiveInfo.length)throw Error('Choose the unmodified Frontier-Game.zip.');
  const digest=await crypto.subtle.digest('SHA-256',raw);
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==archiveInfo.hash)throw Error('Wrong version. Choose Frontier-Game-v19.zip.');
  
  // Large ArrayBuffers can exceed Chromium's per-record serialization limit.
  // Blob payloads are stored separately. Earlier imports are ArrayBuffers.
  const archive=new Blob([raw]);
  if(save)await record(key(version),archive);
  if(files['names.json']&&versions.indexOf(version)>versions.findIndex(v=>v.hash===build)){ $('importBox').hidden=true;$('menu').hidden=false;await ready();return }
  build=version.hash;
  $('upgrade').hidden=archiveInfo===pack;
  delete files["dialogue-font.json"];
  for(const [name,[a,b]] of Object.entries(archiveInfo.files)){
   const part=archive.slice(a,b,name.endsWith('.png')?'image/png':'audio/mp4');
   files[name]=name.endsWith('.gz')?part:name.endsWith('.json')?JSON.parse(await part.text()):URL.createObjectURL(part);
  }
  $('importBox').hidden=true;$('menu').hidden=false;
  await ready();
 }
 $('upgrade').onclick=()=>{$('importBox').hidden=false;$('menu').hidden=true;$('cancelImport').hidden=false};
 $('cancelImport').onclick=()=>{$('importBox').hidden=true;$('menu').hidden=false};
 $('import').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';$('import').disabled=true;$('importStatus').textContent='Checking game…';
  try{
   if(!archives.some(v=>v.length===file.size))throw Error('Select the original Frontier-Game.zip.');
   await use(await file.arrayBuffer(),true);
   navigator.storage?.persist?.().catch(()=>{});
  }catch(err){$('importStatus').textContent=err.message}
  finally{$('import').disabled=false}
 };
 try{
  let data;
  for(const version of versions){data=await record(key(version));if(data)break}
  if(data)await use(data instanceof Blob ? await data.arrayBuffer() : data,false);
 }catch(err){$('importStatus').textContent=err.message}
 finally{$('import').disabled=false}
}
