import {hasIntros,hasCustomTrain} from './install.js';
import {record} from './store.js';
const key='frontier-run';
export const readRun=()=>record(key);
export const clearRun=()=>record(key,null);
export function autosave({emu,box,seed,boss,build,rule,warn,pace}){
 let queue=Promise.resolve(true),closed=false,timer,dirty=true,last=0,revision=0;
 const write=async()=>{
  if(closed)return true;
  try{
   const b=box(),phase=b.getUint8(23);
   if(phase===3){if(!(hasCustomTrain(build)&&b.getUint8(24)>=5))await record(key,null);return true}
   if((![1,2,6].includes(phase)&&!(phase===7&&hasIntros(build)))||b.getUint8(25)||pace.paused)return false;
   const rev=revision;
   const {state}=await emu.saveState();
   const data=await state.arrayBuffer();
   if(!data.byteLength)throw Error('Empty state');
   const now=box();
   if(now.getUint8(23)===3){if(!(hasCustomTrain(build)&&now.getUint8(24)>=5))await record(key,null);return true}
   if(now.getUint8(23)!==phase||now.getUint8(25))return false;
   await record(key,{data,serial:now.getUint8(31),build,rule,seed,boss,phase,round:now.getUint16(20,true),opponent:now.getUint8(22),saved:Date.now()});
   last=Date.now();dirty=revision!==rev;
   return true;
  }catch{warn('Could not save. Check available storage.');return false}
 };
 const flush=()=>{clearTimeout(timer);queue=queue.then(write);return queue};
 const changed=()=>{
  if(closed)return;
  revision++;dirty=true;
  clearTimeout(timer);timer=setTimeout(flush,800);
 };
 const interval=setInterval(()=>{if(!closed&&!pace.paused&&(dirty||Date.now()-last>20000))flush()},5000);
 const hide=()=>{if(document.hidden&&!pace.paused)flush()};
 document.addEventListener('visibilitychange',hide);
 return {changed,flush,async close(){
  clearInterval(interval);clearTimeout(timer);document.removeEventListener('visibilitychange',hide);
  closed=true;await queue;
 }};
}
export async function restoreRun({emu,box,save}){
 // A one-byte acknowledgement distinguishes an actual mGBA load from a new boot at the same seed.
 const b=box();
 b.setUint8(31,(save.serial+1)&255);
 const marker=b.getUint8(31);
 await emu.loadState(new Blob([save.data]));
 for(let i=0;i<120;i++){
  await new Promise(r=>setTimeout(r,25));
  const current=box();
  if(current.getUint8(31)!==marker&&current.getUint32(16,true)===save.seed&&current.getUint8(23)===save.phase&&current.getUint16(20,true)===save.round)return;
 }
 throw Error('Resume failed. Your previous save is still stored.');
}

