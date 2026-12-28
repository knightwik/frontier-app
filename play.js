import {autosave,readRun,restoreRun} from './runs.js';
import {controls} from './touch.js';
let v2=false,activeBuild,rule=0,dex={},loaded;
import {media,readRom,build,prepare,modern,readDex} from './install.js';
import './offline.js';
let saver=null,starting=false,closing=false;
import {Nostalgist} from './vendor/nostalgist.js';
import {manageEmulatorPerformance} from './vendor/emulator-performance.js';
import {today,dailySeed} from './seed.mjs';
const $=id=>document.getElementById(id),say=s=>$('message').textContent=s;
const track=new Audio();
track.loop=true;
function theme(id){
 track.src=media((id?'champion':'summit')+'.m4a');
 track.play().catch(()=>{});
}
const bosses=['Red','Cynthia'],stats=['HP','Attack','Defense','Speed','Sp. Atk','Sp. Def'];
let boss=0,seed,emu,pace,ram=-1,tick,files,names,phase=0,round=0,speed=Number(localStorage.frontierRate)||1;
const tag=s=>new TextEncoder().encode('FRONTIER-'+s+'-01\0');
function locate(a,magic,ok=()=>true){
 for(let i=a.indexOf(70);i>=0;i=a.indexOf(70,i+1))
  if(a[i+1]===82&&a[i+2]===79&&magic.every((c,j)=>a[i+j]===c)&&ok(i))return i;
 return -1;
}
function choose(i){
 boss=i;$('title').textContent=bosses[i];$('portrait').src=media(bosses[i].toLowerCase()+'.png');
 ['red','cynthia'].forEach((id,j)=>$(id).setAttribute('aria-pressed',String(i===j)));
}
$('seed').value=dailySeed(today());
$('red').onclick=()=>choose(0);$('cynthia').onclick=()=>choose(1);
$('random').onclick=()=>$('seed').value=crypto.getRandomValues(new Uint32Array(1))[0]||1;
async function get(path){
 const res=await fetch(path);if(!res.ok)throw Error('Missing '+path);
 return res;
}
async function load(){
 const [js,wasm]=await Promise.all(['vendor/mgba_libretro.js','vendor/mgba_libretro.wasm'].map(get));
 const bytes=await readRom(activeBuild),index=locate(bytes,tag('ROM'));
 if(index<0)throw Error('Missing Frontier ROM configuration');
 names=media('names.json');
 dex=await readDex();
 return {bytes,index,js:await js.blob(),wasm:await wasm.blob()};
}
function setRate(n){
 speed=n;localStorage.frontierRate=n;pace?.setSpeed(n);
 for(const i of [2,4])$('speed'+i).setAttribute('aria-pressed',String(i===n));
}
for(const i of [2,4])$('speed'+i).onclick=()=>setRate(speed===i?1:i);
const heap=()=>emu.getEmscriptenModule().HEAPU8;
const box=()=>new DataView(heap().buffer,heap().byteOffset+ram);
function find(){
 if(ram<0){
  const a=heap(),view=new DataView(a.buffer,a.byteOffset);
  ram=locate(a,tag('RAM'),i=>i+32<=a.length&&view.getUint32(i+16,true)===seed);
 }
 return ram>=0&&box().getUint8(23)!==0;
}
async function menu(){
 const save=await readRun();
 $('rule').hidden=!modern(build);
 $('rule').value=localStorage.frontierRule||'0';
 $('rule').onchange=()=>localStorage.frontierRule=$('rule').value;
 $('practice').onclick=()=>{$('random').click();boot(false)};
 $('resume').hidden=!save;
 $('resume').textContent=save?'Resume · '+bosses[save.opponent]+' · Round '+save.round+(save.phase===2?' · Rewards':''):'';
 $('go').textContent=save?'New Frontier':'Start Frontier';
 $('resume').onclick=()=>{choose(save.boss);$('seed').value=save.seed;boot(true,save)};
 $('go').onclick=()=>{if(!save||confirm('Replace your saved Frontier run?'))boot(true)};
}
async function boot(frontier,save){
 if(starting||emu)return;
 seed=Number($('seed').value);
 if(!Number.isInteger(seed)||seed<=0||seed>4294967295)return say('Enter a seed between 1 and 4294967295.');
 activeBuild=save?.build||build;v2=modern(activeBuild);
 rule=v2?(save?.rule??Number($('rule').value)):0;
 if(loaded!==activeBuild||!dex.species){files=null;loaded=activeBuild}
 starting=true;$('update').hidden=true;$('pad').inert=true;$('team').disabled=true;$('game').classList.remove('ended');theme(boss);$('menu').hidden=true;$('game').hidden=false;$('shop').hidden=true;$('pad').hidden=false;
 $('exit').disabled=true;say('Loading Emerald…');document.body.classList.add('playing');
 try{
  const f=await (files??=load()),rom=f.bytes,cfg=new DataView(rom.buffer,f.index);
  cfg.setUint32(16,seed,true);cfg.setUint8(20,boss);cfg.setUint8(21,Number(frontier));if(v2)cfg.setUint8(22,rule);
  const canvas=document.createElement('canvas');$('screen').replaceChildren(canvas);
  emu=await Nostalgist.launch({core:'mgba',element:canvas,size:{width:720,height:480},rom:{fileName:'frontier.gba',fileContent:new Blob([rom])},
    emscriptenModule:{noExitRuntime:true},resolveCoreJs:()=>f.js,resolveCoreWasm:()=>f.wasm,
    retroarchConfig:{audio_mute_enable:false,fastforward_ratio:0,notification_show_fast_forward:false,savestate_file_compression:false}});
  pace=manageEmulatorPerformance(emu,find);setRate(speed);sound();
  const started=Date.now();
  while(!find()){
   if(Date.now()-started>15000)throw Error('Emulator did not start. Try again.');
   await new Promise(r=>setTimeout(r,40));
  }
  if(save)await restoreRun({emu,box,save});
  if(frontier)saver=autosave({emu,box,seed,boss,build:activeBuild,rule,warn:say,pace});
  $('exit').textContent=frontier?'Save & exit':'Menu';
  starting=false;poll();tick=setInterval(poll,180);$('exit').disabled=false;$('pad').inert=false;$('team').disabled=false;
 }catch(e){files=null;starting=false;await stop(true);say(e.message);console.error(e)}
}
$('single').onclick=()=>boot(false);
$('daily').onclick=()=>{const n=dailySeed(today());choose(n%2);$('seed').value=n;boot(false)};
$('copy').onclick=()=>navigator.clipboard.writeText(String(seed)).then(()=>say('Copied '+seed),()=>say(String(seed)));
async function stop(failed=false){
 if(closing||busy||starting)return;
 closing=true;$('exit').disabled=true;$('pad').inert=true;$('team').disabled=true;$('shop').inert=true;
 if(saver){
  if(!failed&&phase!==5&&!(await saver.flush())&&!confirm('Save failed. Exit using the previous checkpoint?')){
   closing=false;$('exit').disabled=false;$('pad').inert=false;$('team').disabled=false;$('shop').inert=false;return;
  }
  await saver.close();saver=null;
 }
 $('shop').inert=false;
 
 track.pause();clearInterval(tick);pace?.stop();pace=null;
 if(emu)await emu.exit();for(const c of contexts.splice(0))if(c.state!=='closed')await c.close();emu=null;phase=round=0;ram=-1;
 document.body.classList.remove('playing');$('update').hidden=false;await menu();closing=false;$('menu').hidden=false;$('game').hidden=true;$('round').textContent='';say('');
}
$('exit').onclick=()=>stop();
const updateControls=controls(()=>({emu,box,v2,phase,saver}));
function poll(){
 if(!find())return;
 const b=box(),p=b.getUint8(23),r=b.getUint16(20,true);
 updateControls();
 if(p===phase&&r===round)return;
 if(p!==1)track.pause();
 else if(round!==0&&round!==r)theme(b.getUint8(22));
 $('game').classList.toggle('ended',p!==1);
 phase=p;round=r;say('');$('round').textContent=bosses[b.getUint8(22)]+' · Round '+r;
 $('shop').hidden=p===1;$('pad').hidden=p!==1;document.body.classList.toggle('playing',p===1);
 if(saver){if(p===3)$('exit').textContent='Menu';saver.flush()}
 if(p===2){member=offer=0;mode='swap';rewards();$('shop').scrollIntoView()}
 else if(p!==1){$('shop').innerHTML='<h2>'+({3:'Defeat',4:'Victory',5:'Team unavailable'}[p]||'Battle ended')+'</h2><button class="wide primary">Back to menu</button>';$('shop').innerHTML+='<div class="tabs"><button id="retry">Retry</button><button id="another">Random team</button><button id="today">Daily</button></div>';
 $('shop').querySelector('button').onclick=()=>stop();
 for(const key of ['retry','another','today'])$(key).onclick=async()=>{
  const run=!!saver;await stop();if(emu)return;
  if(key==='today')return $('daily').click();
  if(key==='another')$('random').click();
  $('rule').value=rule;boot(run);
 }}
}
for(const el of document.querySelectorAll('[data-key]')){
 const key=el.dataset.key;
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);emu?.pressDown(key)};
 el.onlostpointercapture=()=>{emu?.pressUp(key);saver?.changed()};
 el.oncontextmenu=e=>e.preventDefault();
}
const keyboard={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',z:'a',x:'b',a:'l',s:'r',Enter:'start'};
for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
 const k=keyboard[e.key];if(starting||closing||!emu||phase!==1||!k||document.querySelector('dialog').open)return;e.preventDefault();if(event==='keyup')saver?.changed();if(!e.repeat)emu[event==='keydown'?'pressDown':'pressUp'](k)
});
const contexts=[];let muted=localStorage.frontierMute==='1';
$('volume').value=localStorage.frontierVolume??30;
function sound(){
 const value=Number($('volume').value);localStorage.frontierVolume=value;localStorage.frontierMute=Number(muted);
 $('mute').textContent=muted?'Unmute':'Mute';
 
 track.muted=muted;track.volume=value/100;for(const c of contexts)c.output.gain.value=muted?0:value/100;
}
$('mute').onclick=()=>{muted=!muted;sound()};$('volume').oninput=()=>{muted=false;sound()};sound();
let member=0,offer=0,mode='swap',busy=false;
function readSlot(i){
 const b=box(),base=32+i*28,word=k=>b.getUint16(base+k,true);
 return {id:word(0),itemId:word(6),name:dex.species?.[word(0)]?.name||names.species[word(0)],moves:[0,1,2,3].map(j=>word(8+2*j)),item:names.items[word(6)],ev:stats.map((_,j)=>b.getUint8(base+16+j)),iv:stats.map((_,j)=>b.getUint8(base+22+j))};
}
async function send(cmd,arg=0,value=0){
 if(busy||phase!==2)return false;
 busy=true;
 try{
  const b=box();b.setUint8(26,member);b.setUint8(27,arg);b.setUint16(28,value,true);b.setUint8(25,cmd);
  for(let n=0;n<120;n++){
   await new Promise(r=>setTimeout(r,25));
   if(!emu)return false;
   if(!box().getUint8(25)){
    if(cmd===5){poll();await saver?.flush();scrollTo(0,0);return true}
    const ok=!!box().getUint8(30);
    say(ok?'':'That choice is unavailable.');if(ok&&cmd!==6)await saver?.flush();
    return ok;
   }
  }
  say('The game has not responded yet.');return false;
 }finally{busy=false}
}
const button=(id,text,on=false,off=false)=>'<button data-shop="'+id+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+text+'</button>';
const select=(id,pairs)=>'<select id="'+id+'">'+pairs.map(([k,x])=>'<option value="'+k+'">'+x+'</option>').join('')+'</select>';
const moveName=id=>dex.moves?.[id]?.name||names.moves[id]||'Move '+id;
const summary=m=>'<p><b>'+m.name+'</b> · '+(m.item||'No item')+'<small>'+m.moves.map(moveName).join(' · ')+'</small></p>';
async function rewards(){
 const b=box(),points=b.getUint8(24);
 const grid=(start,key,chosen)=>'<div class="grid">'+stats.map((_,i)=>{const m=readSlot(i+start);const art=dex.species?.[m.id]?.art?.[0];return button(key+i,(art?'<img alt="" src="data:image/png;base64,'+art+'">':'')+(m.name||'Taken'),i===chosen,!m.name)}).join('')+'</div>';
 const m=readSlot(member);
 let controls='';
 if(points&&mode==='swap'){
  if(!readSlot(offer+6).name)offer=stats.findIndex((_,i)=>readSlot(i+6).name);
  controls='<div class="row"><h3>Recruit</h3>'+button('roll','Reroll · 1 pt')+'</div>'+grid(6,'o',offer)+summary(readSlot(6+offer))+button('swap','Replace '+m.name+' · 1 pt');
 }else if(points&&mode==='train'){
  const choices=stats.flatMap((s,i)=>stats.flatMap((t,j)=>i!==j&&m.ev[j]>=252-m.ev[i]&&(m.ev[i]<252||m.iv[i]<31&&j===(i?0:1))?[[i+','+j,s+(m.ev[i]<252?' · take '+(252-m.ev[i])+' EVs from '+t:' · perfect IV')]]:[]));
  controls=select('train',choices)+button('train','Max stat · 1 pt',false,!choices.length);
 }else if(points){
  if(!await send(6))return;
  const moves=[];
  for(let j=0;j<1024;j++){const id=box().getUint16(536+j*2,true);if(!id)break;if(!m.moves.includes(id))moves.push([id,moveName(id)])}
  moves.sort((a,b)=>a[1].localeCompare(b[1]));
  controls=select('old',m.moves.map((id,i)=>[i,'Replace '+moveName(id)]))+select('new',moves)+button('teach','Teach · 1 pt',false,!moves.length);
 }
 $('shop').innerHTML='<h2>Victory · '+points+' point'+(points===1?'':'s')+'</h2>'+grid(0,'m',member)+summary(m)+(points?'<div class="tabs">'+['Swap','Train','Move'].map((label,i)=>button('tab'+i,label,mode===['swap','train','move'][i])).join('')+'</div>'+controls:'')+'<button class="primary wide" data-shop="next">Heal & face '+bosses[1-b.getUint8(22)]+'</button>';
}
$('shop').onclick=async e=>{
 const a=e.target.dataset.shop;if(!a||busy||phase!==2)return;
 if(/^m\d$/.test(a))member=+a[1];
 else if(/^o\d$/.test(a))offer=+a[1];
 else if(a.startsWith('tab'))mode=['swap','train','move'][+a[3]];
 else if(a==='next'){if(!box().getUint8(24)||confirm('Leave unused points behind?'))await send(5);return}
 else if(a==='swap')await send(1,offer);
 else if(a==='roll')await send(2);
 else if(a==='train')await send(3,...$('train').value.split(',').map(Number));
 else if(a==='teach')await send(4,+$('old').value,+$('new').value);
 rewards();
};

if(window.AudioContext)window.AudioContext=class extends window.AudioContext{
 constructor(...args){super(...args);this.output=this.createGain();this.output.connect(super.destination);contexts.push(this);sound()}
 get destination(){return this.output??super.destination}
};


import {teamPanel} from './panel.js';
$('team').onclick=async()=>{
 if(!emu||phase!==1||box().getUint8(25)||closing||starting)return;
 box().setUint8(25,7);
 for(let n=0;n<60;n++){
  await new Promise(r=>setTimeout(r,20));
  if(!emu||phase!==1)return;
  if(!box().getUint8(25)){await saver?.flush();if(emu&&!closing&&phase===1&&!document.querySelector('dialog').open)teamPanel({box,readSlot,pace,names,moveName,say,dex,v2,rule});return}
 }
 if(emu&&box().getUint8(25)===7)box().setUint8(25,0);
 say('Try Team again after this screen.');
};

prepare(async()=>{choose(0);await menu()});
