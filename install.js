import legacy from './legacy.js';
import pack from './pack.js';
import {record} from './store.js';
const $=id=>document.getElementById(id);
const files={};
export const media=name=>files[name];
export let build=pack.hash;
export const modern=id=>id===pack.hash;
export async function readDex(){
 if(!files['dex.gz'])return {};
 return new Response(files['dex.gz'].stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
export async function readRom(id){
 if(id!==build){
  if(id!==legacy.hash)throw Error('This save requires its original game ZIP.');
  const raw=await record('pack');
  if(!raw)throw Error('Import your original v1 ZIP to resume.');
  const [start,end]=legacy.files['frontier.gba.gz'];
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
  const version=raw.byteLength===legacy.length?legacy:pack;
  if(raw.byteLength!==version.length)throw Error('Choose the unmodified Frontier-Game.zip.');
  const digest=await crypto.subtle.digest('SHA-256',raw);
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==version.hash)throw Error('Wrong version. Choose Frontier-Game-v2.zip.');
  if(save)await record(version===legacy?'pack':'pack-v2',raw);
  if(version===legacy&&files['dex.gz']){ $('importBox').hidden=true;$('menu').hidden=false;await ready();return }
  build=version.hash;
  $('upgrade').hidden=version!==legacy;
  const archive=new Blob([raw]);
  for(const [name,[a,b]] of Object.entries(version.files)){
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
   if(file.size!==pack.length&&file.size!==legacy.length)throw Error('Select the original Frontier-Game.zip.');
   await use(await file.arrayBuffer(),true);
   navigator.storage?.persist?.().catch(()=>{});
  }catch(err){$('importStatus').textContent=err.message}
  finally{$('import').disabled=false}
 };
 try{
  const data=await record('pack-v2')||await record('pack');
  if(data)await use(data,false);
 }catch(err){$('importStatus').textContent=err.message}
 finally{$('import').disabled=false}
}
