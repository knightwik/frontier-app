// The game ZIP and the player's checkpoint always travel separately.
import {readRun} from './runs.js';
import {versionOf,buildOf} from './install.js';
const $=id=>document.getElementById(id);
async function digest(data){
 const bytes=await crypto.subtle.digest('SHA-256',data);
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
export function backups(resume,say){
 $('backup').onclick=async()=>{
  try{
   const run=await readRun();if(!run)return say('No run to back up.');
   const {data,build,...info}=run;
   const header=JSON.stringify({...info,version:versionOf(build),digest:await digest(data)});
   const blob=new Blob(['FrontierRun1\n',header,'\n',data],{type:'application/octet-stream'});
   const link=document.createElement('a');
   link.href=URL.createObjectURL(blob);link.download='Frontier-round-'+info.round+'.frontier';
   document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }catch{say('Could not back up this run.')}
 };
 $('restore').onclick=()=>$('restoreFile').click();
 $('restoreFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
   if(file.size>8*1024*1024||file.size<1024)throw Error();
   const [magic,header]= (await file.slice(0,1024).text()).split('\n');
   if(magic!=='FrontierRun1'||!header||header.length>900)throw Error();
   const info=JSON.parse(header),data=await file.slice(14+header.length).arrayBuffer();
   if(info.digest!==await digest(data)||(![1,2,6].includes(info.phase)&&!(info.phase===7&&info.version>=7))||![info.boss,info.opponent].every(n=>Number.isInteger(n)&&n>=0&&n<(info.version>=4?153:2))||![1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21].includes(info.version)||![0,1,2,3,4].includes(info.rule??0)||!Number.isInteger(info.round)||info.round<1||!Number.isInteger(info.seed)||!Number.isInteger(info.serial))throw Error();
   if(await readRun()&&!confirm('Replace your saved run with round '+info.round+'?'))return;
   await resume({...info,build:buildOf(info.version),data});
  }catch{say('Invalid backup. Choose a Frontier run file.')}
 };
}
