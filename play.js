import {autosave,readRun,restoreRun} from './runs.js';
import {backups} from './backup.js';
import {controls} from './touch.js';
import {createIntroController} from './intro.js';
let v2=false,activeBuild,rule=0,dex={},loaded;
import {media,readRom,build,prepare,modern,latest,expanded,soundtrack,hasIntros,readDex} from './install.js';
import './offline.js';
let saver=null,starting=false,closing=false;
const intro=createIntroController();
import {Nostalgist} from './vendor/nostalgist.js';
import {manageEmulatorPerformance} from './vendor/emulator-performance.js';
import {today,dailySeed} from './seed.mjs';
const $=id=>document.getElementById(id),say=s=>$('message').textContent=s;
const track=new Audio();
track.loop=true;
const AudioEngine=window.AudioContext;
let music,bus,source,sequence=0,playingURL,clickBuffer;
const pending=new Map();
function decode(url){
 if(!pending.has(url)){
  const job=fetch(url).then(r=>{
   if(!r.ok)throw Error('Missing audio');
   return r.arrayBuffer();
  }).then(data=>music.decodeAudioData(data)).catch(()=>null);
  pending.set(url,job);
 }
 return pending.get(url);
}
function cue(id,kind){
 const sheet=media('audio.json');
 if(!sheet||(!soundtrack(activeBuild)&&id>1))return;
 const [keys,tracks]=kind==='room'?[sheet.rooms,sheet.roomTracks]:
  kind==='encounter'?[sheet.encounters,sheet.encTracks]:[sheet.bosses,sheet.tracks];
 const key=keys?.[id],meta=tracks?.[key];
 if(!meta)return;
 return {url:media(key+'.m4a'),meta};
}
function warm(id,kind){
 const next=cue(id,kind);
 if(music&&next?.url&&next.url!==playingURL)decode(next.url);
}
function warmClick(){
 const key=media('audio.json')?.select;
 if(!music||!key||clickBuffer)return;
 const url=media(key+'.m4a');
 decode(url).then(buffer=>{clickBuffer=buffer;pending.delete(url)});
}
function pageClick(){
 if(!clickBuffer||!music)return;
 const node=music.createBufferSource();
 node.buffer=clickBuffer;node.connect(bus);node.start();
}
function release(old,at){
 if(!old)return;
 old.gain.gain.setTargetAtTime(0,at,.006);
 old.node.stop(at+.035);
}
function stopMusic(){
 sequence++;pending.clear();playingURL=null;track.pause();
 if(source)release(source,music.currentTime);
 source=null;
}
async function theme(id,kind='battle'){
 const next=cue(id,kind);
 // No encounter cue means the room continues. A repeated cue must not restart.
 if(!next&&kind!=='battle')return;
 if(!next&&id>1)return;
 const url=next?.url||media((id?'champion':'summit')+'.m4a');
 if(!url||url===playingURL)return;
 const token=++sequence;
 if(AudioEngine){
  try{
   if(!music){music=new AudioEngine();bus=music.createGain();bus.connect(music.destination);sound()}
   if(music.state!=='running')music.resume().catch(()=>{});
   const buffer=await decode(url);
   pending.delete(url);
   if(token!==sequence)return;
   if(!buffer)throw Error('Audio decode failed');
   const node=music.createBufferSource(),gain=music.createGain();
   node.buffer=buffer;node.loop=true;
   if(next){
    const {start,end,hz}=next.meta;
    node.loopStart=start/hz;node.loopEnd=Math.min(buffer.duration,end/hz);
   }else if(id&&buffer.duration>=120){
    node.loopStart=41;node.loopEnd=41+849177/11025;
   }
   node.connect(gain);gain.connect(bus);
   node.onended=()=>{node.disconnect();gain.disconnect()};
   // Both sources use the same audio clock. Keep the previous cue until this one starts.
   const now=music.currentTime;
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+.006);
   node.start(now);release(source,now);
   source={node,gain};playingURL=url;track.pause();return;
  }catch{if(token!==sequence)return}
 }
 track.src=url;
 try{
  await track.play();
  if(token!==sequence){if(track.getAttribute('src')===url)track.pause();return}
  if(source)release(source,music.currentTime);
  source=null;playingURL=url;
 }catch{}
}
function startRoom(id){
 stopMusic();warmClick();
 theme(id,'room');
 if(localStorage.frontierIntro==='off'||localStorage.frontierIntro==='vs')warm(id,'battle');
 else if(cue(id,'room')?.url!==cue(id,'encounter')?.url)warm(id,'encounter');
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
 const rec=media('roster.json')?.[i-2];
 if(!bosses[i])return say('Import the latest game ZIP first.');
 boss=i;$('title').textContent=bosses[i];$('portrait').src=rec?'data:image/png;base64,'+rec.art:media(bosses[i].toLowerCase()+'.png');
 $('opponent').value=i;
 $('caption').textContent=rec?.ace?'Ace · '+rec.ace.replace('_',' '):'Lv. 100 · Singles';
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
 $('rule').options[4].disabled=!latest(build);
 $('rule').hidden=!modern(build);
 $('rule').value=localStorage.frontierRule||'0';
 $('rule').onchange=()=>localStorage.frontierRule=$('rule').value;
 if($('rule').selectedOptions[0]?.disabled)$('rule').value=0;
 if($('introMode')){
  $('introMode').hidden=!hasIntros(build);
  $('introMode').value=localStorage.frontierIntro||'full';
  $('introMode').onchange=()=>localStorage.frontierIntro=$('introMode').value;
 }
 $('practice').onclick=()=>{$('random').click();boot(false)};
 $('resume').hidden=$('backup').hidden=!save;
 $('resume').textContent=save?'Resume · '+bosses[save.opponent]+' · Round '+save.round+(save.phase===2?' · Rewards':save.phase===6?' · Arena':save.phase===7?' · Intro':''):'';
 $('go').textContent=save?'New Frontier':'Start Frontier';
 $('resume').onclick=()=>{choose(save.boss);$('seed').value=save.seed;boot(true,save)};
 $('go').onclick=()=>{if(!save||confirm('Replace your saved Frontier run?'))boot(true)};
}
async function boot(frontier,save){
 if(starting||emu)return;
 if(save&&(!bosses[save.boss]||!bosses[save.opponent]))return say('Import Frontier-Game-v6.zip to resume this run.');
 seed=Number($('seed').value);
 if(!Number.isInteger(seed)||seed<=0||seed>4294967295)return say('Enter a seed between 1 and 4294967295.');
 activeBuild=save?.build||build;v2=modern(activeBuild);
 rule=v2?(save?.rule??Number($('rule').value)):0;
 if(loaded!==activeBuild||!dex.species){files=null;loaded=activeBuild}
 starting=true;$('update').hidden=true;$('pad').inert=true;$('team').disabled=true;$('game').classList.remove('ended');
 // Unlock on gesture. The arena cue follows the actual opponent reported by the ROM.
 if(!hasIntros(activeBuild)||save?.phase===1)theme(save?.opponent??boss,'battle');
 else if(AudioEngine){if(!music){music=new AudioEngine();bus=music.createGain();bus.connect(music.destination);sound()}music.resume().catch(()=>{})}
 $('menu').hidden=true;$('game').hidden=false;$('shop').hidden=true;$('pad').hidden=false;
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
$('daily').onclick=()=>{const n=dailySeed(today());choose(n%bosses.length);$('seed').value=n;boot(false)};
$('copy').onclick=()=>navigator.clipboard.writeText(String(seed)).then(()=>say('Copied '+seed),()=>say(String(seed)));
async function stop(failed=false){
 if(closing||busy||starting)return;
 releaseKeys();
 closing=true;$('exit').disabled=true;$('pad').inert=true;$('team').disabled=true;$('shop').inert=true;
 for(let i=0;reading&&i<80;i++)await new Promise(resolve=>setTimeout(resolve,20));
 if(saver){
  if(!failed&&phase!==5&&!(await saver.flush())&&!confirm('Save failed. Exit using the previous checkpoint?')){
   closing=false;$('exit').disabled=false;$('pad').inert=false;$('team').disabled=false;$('shop').inert=false;return;
  }
  await saver.close();saver=null;
 }
 $('shop').inert=false;
 
 intro.cancel();stopMusic();clearInterval(tick);pace?.stop();pace=null;
 if(emu)await emu.exit();for(const c of contexts.splice(0))if(c.state!=='closed')await c.close();emu=null;phase=round=0;ram=-1;positionPanel();
 document.body.classList.remove('playing');$('update').hidden=false;await menu();closing=false;$('menu').hidden=false;$('game').hidden=true;$('round').textContent='';say('');
}
$('exit').onclick=()=>stop();
const updateControls=controls(()=>({emu,box,v2,phase,saver}));
const wide=matchMedia('(min-width: 1000px) and (min-height: 530px)');
let dock=false,selection={},snapshot='',reading=false,lastRead=0,lastGimmick='';
function positionPanel(){
 const next=wide.matches&&phase===1&&!closing;
 if(next===dock)return;
 const dialog=document.querySelector('dialog');
 if(dialog.open)dialog.close();
 dock=next;selection={};snapshot='';lastRead=0;
 document.body.classList.toggle('docked',dock);
 (dock?$('side'):dialog).append($('match'));
 $('match').hidden=false;
 if(dock)$('match').textContent='Reading teams…';
}
wide.onchange=positionPanel;
function poll(){
 if(!find())return;
 const b=box(),p=b.getUint8(23),r=b.getUint16(20,true);
 updateControls();
 if(p===phase&&r===round){
  const gState=v2?b.getUint8(2874)+':'+b.getUint8(2876)+':'+b.getUint8(2877):'';
  const gimmickChanged=gState!==lastGimmick;
  if(gimmickChanged)lastGimmick=gState;
  if(dock&&!reading&&(gimmickChanged||Date.now()-lastRead>480)&&!$('match').querySelector('select:focus'))inspectTeam(true);
  return;
 }
 const active=p===6||p===1||p===7;
 $('fight').hidden=p!==6;
 $('team').textContent=p===6?'Lineup':'Team';
 if(!active){intro.cancel();stopMusic();}
 else if(!hasIntros(activeBuild)&&round!==0&&round!==r)theme(b.getUint8(22),'battle');
 else if(hasIntros(activeBuild)&&p===6)startRoom(b.getUint8(22));
 $('game').classList.toggle('ended',!active);
 if(p!==phase)releaseKeys();
 phase=p;round=r;updateControls();positionPanel();say('');$('round').textContent=bosses[b.getUint8(22)]+' · Round '+r;
 $('shop').hidden=active;$('pad').hidden=!active||p===7;document.body.classList.toggle('playing',active);
 if(saver){if(p===3)$('exit').textContent='Menu';saver.flush()}
 if(p===6){say('Lineup to reorder · Walk up and press A or tap Battle');return}
 if(p===7){
  const bid=b.getUint8(22),info=media('dialogues.json')?.[bid];
  const protag=media('protags.json')?.[info?.protag];
  const rec=media('roster.json')?.[bid-2];
  const bossArtUrl=rec?'data:image/png;base64,'+rec.art:media(bosses[bid].toLowerCase()+'.png');
  const mode=localStorage.frontierIntro||'full';
  warmClick();
  if(mode==='full'&&!cue(bid,'encounter')&&!playingURL&&cue(bid,'room'))startRoom(bid);
  warm(bid,'battle');
  intro.play({
   bossId:bid,info,font:media("dialogue-font.json"),protag,bossArtUrl,mode,
   onPage:pageClick,
   onEncounterMusic:()=>theme(bid,'encounter'),
   onBattleMusic:()=>theme(bid,'battle'),
   onStartBattle:()=>{if(emu&&box().getUint8(23)===7)box().setUint8(25,10)}
  });
  return;
 }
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
 let since=0,controller=null,timer;
 const release=()=>{
  clearTimeout(timer);
  if(controller&&controller===emu){controller.pressUp(key);saver?.changed()}
  controller=null;
 };
 el.onpointerdown=e=>{
  if(!emu||starting||closing)return;
  e.preventDefault();release();el.setPointerCapture(e.pointerId);
  controller=emu;since=performance.now();controller.pressDown(key);
 };
 el.onlostpointercapture=()=>{timer=setTimeout(release,Math.max(0,52-(performance.now()-since)))};
 el.onpointercancel=release;window.addEventListener('blur',release);
 el.oncontextmenu=e=>e.preventDefault();
}
const keyboard={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',z:'a',x:'b',a:'l',s:'r',Enter:'start'};
const heldKeys=new Set();
function releaseKeys(){
 for(const key of heldKeys)emu?.pressUp(key);
 heldKeys.clear();
}
window.addEventListener('blur',releaseKeys);
window.addEventListener('keydown',e=>{
 const k=keyboard[e.key];
 if(starting||closing||!emu||![1,6].includes(phase)||!Object.hasOwn(keyboard,e.key)||document.querySelector('dialog').open)return;
 e.preventDefault();
 if(!e.repeat&&!heldKeys.has(k)){heldKeys.add(k);emu.pressDown(k)}
});
window.addEventListener('keyup',e=>{
 const k=keyboard[e.key];
 if(heldKeys.delete(k)){e.preventDefault();emu?.pressUp(k);saver?.changed()}
});
const contexts=[];let muted=localStorage.frontierMute==='1';
$('volume').value=localStorage.frontierVolume??30;
function sound(){
 const value=Number($('volume').value);localStorage.frontierVolume=value;localStorage.frontierMute=Number(muted);
 $('mute').textContent=muted?'Unmute':'Mute';
 
 if(bus)bus.gain.value=muted?0:value/100;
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
 $('shop').innerHTML='<h2>Victory · '+points+' point'+(points===1?'':'s')+'</h2>'+grid(0,'m',member)+summary(m)+(points?'<div class="tabs">'+['Swap','Train','Move'].map((label,i)=>button('tab'+i,label,mode===['swap','train','move'][i])).join('')+'</div>'+controls:'')+'<button class="primary wide" data-shop="next">Heal & face '+bosses[expanded(activeBuild)?(b.getUint8(22)+1)%bosses.length:1-b.getUint8(22)]+'</button>';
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
$('fight').onclick=()=>{
 if(phase===6&&!busy&&!closing&&box().getUint8(23)===6){box().setUint8(25,8);saver?.changed()}
};
function lineup(){
 const dialog=document.querySelector('dialog'),panel=$('formation');
 let chosen=0,swap=false;
 function draw(){
  const group=stats.map((_,i)=>readSlot(i)),m=group[chosen];
  panel.innerHTML='<b>'+(swap?'Select a teammate to swap with':'Lead · '+group[0].name)+'</b><div class="grid">'+group.map((x,i)=>{
   const art=dex.species[x.id]?.art?.[box().getUint8(2584+24*i+9)];
   return '<button data-slot="'+i+'" aria-pressed="'+(i===chosen)+'">'+(art?'<img alt="" src="data:image/png;base64,'+art+'">':'')+x.name+'<small>'+(dex.species[x.id]?.types||[]).join('/')+'</small></button>';
  }).join('')+'</div><div class="tabs"><button id="lead" '+(!chosen?'disabled':'')+'>Make lead</button><button id="swap">'+(swap?'Cancel':'Swap position')+'</button></div><b>'+m.name+'</b><small>'+[names.abilities[box().getUint16(2584+24*chosen,true)],m.item].filter(Boolean).join(' · ')+'</small>'+'<div class="moveCards">'+m.moves.map(id=>{
   const v=dex.moves[id]||{};
   return '<details><summary>'+moveName(id)+'<small>'+[v.type,v.category,v.power?v.power+' power':'',v.acc===true?'Always hits':v.acc?v.acc+'% hit':''].filter(Boolean).join(' · ')+'</small></summary><small>'+(v.text||'No additional effect.')+'</small></details>'
  }).join('')+'</div>';
  for(const btn of panel.querySelectorAll('[data-slot]'))btn.onclick=()=>{const target=+btn.dataset.slot;if(swap)return exchange(target);chosen=target;draw()};
  $('lead').onclick=()=>exchange(0);
  $('swap').onclick=()=>{swap=!swap;draw()};
 }
 async function exchange(target){
  if(busy||phase!==6)return;
  busy=true;panel.inert=true;
  try{
   const b=box();b.setUint8(26,chosen);b.setUint8(27,target);b.setUint8(25,9);
   for(let n=0;n<80&&box().getUint8(25);n++)await new Promise(r=>setTimeout(r,20));
   if(!box().getUint8(25)){chosen=target;swap=false;draw();await saver?.flush()}
  }finally{busy=false;panel.inert=false}
 }
 $('match').hidden=true;panel.hidden=false;draw();dialog.showModal();dialog.scrollTop=0;
 dialog.onclose=()=>{panel.hidden=true;$('match').hidden=false};
 dialog.onclick=e=>{if(e.target===dialog||e.target.id==='close')dialog.close()};
}
$('team').onclick=()=>inspectTeam(false);
async function inspectTeam(auto){
 if(auto!==dock||reading)return;
 if(phase===6&&!starting&&!closing)return lineup();
 if(!emu||phase!==1||box().getUint8(25)||closing||starting)return;
 reading=true;lastRead=Date.now();
 try{
 box().setUint8(25,7);
 for(let n=0;n<60;n++){
  await new Promise(r=>setTimeout(r,20));
  if(!emu||phase!==1)return;
  if(!box().getUint8(25)){
   if(auto){
    const view=box(),part=(start,n)=>String.fromCharCode(...new Uint8Array(view.buffer,view.byteOffset+start,n));
    const signature=part(32,504)+part(2584,290)+part(2874,1)+part(2876,2)+part(2879,latest(activeBuild)?155:1);
    if(snapshot===signature||$('match').querySelector('select:focus'))return;
    snapshot=signature;
   }else await saver?.flush();
   if(emu&&!closing&&phase===1&&auto===dock&&!document.querySelector('dialog').open)teamPanel({box,readSlot,pace,names,moveName,say,dex,v2,rule,v3:latest(activeBuild),v4:expanded(activeBuild),dock,selection:auto?selection:{}});
   return;
  }
 }
 if(emu&&box().getUint8(25)===7)box().setUint8(25,0);
 if(!auto)say('Try Team again after this screen.');
 }finally{reading=false}
};

backups(async save=>{choose(save.boss);$('seed').value=save.seed;await boot(true,save)},say);
prepare(async()=>{
 const roster=media('roster.json')||[],picker=$('opponent');
 bosses.splice(2,Infinity,...roster.map(b=>b.name));
 picker.hidden=!roster.length;picker.replaceChildren();
 const groups=new Map();
 [{name:'Red',region:'Kanto'},{name:'Cynthia',region:'Sinnoh'},...roster].forEach(({name,region},i)=>{
  if(!groups.has(region)){const group=document.createElement('optgroup');group.label=region;groups.set(region,group);picker.append(group)}
  groups.get(region).append(new Option(name,i));
 });
 picker.onchange=()=>choose(+picker.value);
 choose(0);await menu()
});
