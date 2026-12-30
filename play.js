import {autosave,readRun,restoreRun,clearRun} from './runs.js';
import {backups} from './backup.js';
import {controls} from './touch.js';
import {createIntroController} from './intro.js';
let v2=false,activeBuild,rule=0,dex={},loaded;
import {media,readRom,build,prepare,modern,latest,expanded,soundtrack,hasIntros,hasItemShop,hasCustomTrain,hasNatureShop,hasTieredSwap,hasArenaScout,hasHall,readDex} from './install.js';
import './offline.js';
let saver=null,starting=false,closing=false;
const intro=createIntroController();
import {Nostalgist} from './vendor/nostalgist.js';
import {manageEmulatorPerformance} from './vendor/emulator-performance.js';
import {isNFE} from './vendor/estimate.js';
import {today,dailySeed} from './seed.mjs';
import popularMoves from './popular.js';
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
const SHOP_TRACKS=[
 ['enc_Bw1077','Black & White · Dreamyard'],
 ['enc_Gb465','Emerald · Battle Tower'],
 ['enc_Gb469','Emerald · Battle Factory'],
 ['enc_Gb467','Emerald · Battle Dome'],
 ['enc_Gb463','Emerald · Battle Palace'],
 ['enc_Gb458','Emerald · Battle Arena'],
 ['enc_Gb468','Emerald · Battle Pike'],
 ['enc_Pl1092','Platinum · Battle Tower'],
 ['enc_Pl1193','Platinum · Battle Castle'],
 ['enc_Pl1192','Platinum · Battle Hall'],
 ['enc_Pl1191','Platinum · Battle Arcade'],
 ['enc_Bl1067','Black 2 · Battle Subway'],
 ['enc_Xbattle_house','Kalos · Battle Maison'],
 ['enc_Pl1195','Platinum · Battle Factory'],
 ['off','Silent'],
];
const TRACK_TITLES={
 He1124:'Champion Red / Lance',Gb511:'Champion Blue',Gb509:'Kanto Trainer',Gb508:'Kanto Gym Leader',
 Gb478:'Champion Steven / Wallace',Gb482:'Hoenn Elite Four',Gb477:'Hoenn Gym Leader',
 Gb483:'Team Aqua / Magma Leader',Gb476:'Wally Battle',Gb481:'Hoenn Rival',Gb471:'Hoenn Frontier Brain',
 Pl1122:'Champion Cynthia',Pl1136:'Sinnoh Elite Four',Pl1117:'Sinnoh Gym Leader',
 Pl1120:'Team Galactic Boss Cyrus',Pl1134:'Galactic Commander',Pl1124:'Rival Barry',
 Pl1119:'Sinnoh Trainer',Pl1137:'Sinnoh Frontier Brain',
 He1119:'Johto Rival Silver',He1118:'Johto Gym Leader',He1127:'Kanto Gym Leader (HGSS)',
 He1117:'Johto Trainer',He1120:'Team Rocket Executive',
 Bl1136:'Champion Alder',Bl1260:'Champion Iris',Bl1135:'Unova Elite Four',Bl1132:'Unova Gym Leader',
 Bl1259:'Team Plasma Ghetsis',Bl1258:'Scientist Colress',Bl1262:'Unova Rival Hugh',
 Bw1138:'Decisive Battle! N',Bl1130:'Unova Trainer',
 Xchamp:'Champion Diantha',Xshitenno:'Kalos Elite Four',Xgymleader:'Kalos Gym Leader',
 Xflare_boss:'Team Flare Lysandre',Xrival:'Kalos Rival',
 Schamp:'Alola Champion',Sfriend:'Rival Hau',Srival:'Rival Gladion',Sscullboss:'Team Skull Guzma',
 Sscullelite:'Team Skull Admin',Smotherbeast:'Lusamine Battle',Sshitenno:'Alola Elite Four',
 Sgiver:'Island Kahuna',Strainer:'Alola Trainer',Sether:'Aether Foundation',
 enc_Bw1077:'Black & White · Dreamyard',
 enc_Gb507:'Indigo Plateau',enc_Gb487:'Kanto Gym',enc_Gb486:'Indigo League',enc_Gb513:'Oak’s Lab',enc_Gb518:'Agatha’s Chamber',
 enc_Gb386:'Meteor Falls',enc_Gb429:'Hoenn League',enc_Gb364:'Hoenn Gym',enc_Gb406:'Seafloor Cavern',enc_Gb430:'Magma Hideout',enc_Gb408:'Lilycove City',
 enc_Gb465:'Emerald · Battle Tower',enc_Gb467:'Emerald · Battle Dome',enc_Gb463:'Emerald · Battle Palace',enc_Gb458:'Emerald · Battle Arena',enc_Gb469:'Emerald · Battle Factory',enc_Gb468:'Emerald · Battle Pike',enc_Gb462:'Emerald · Battle Pyramid',
 enc_Pl1076:'Sinnoh League',enc_Pl1087:'Sinnoh Gym',enc_Pl1190:'Distortion World',enc_Pl1072:'Spear Pillar',enc_Pl1094:'Galactic HQ',enc_Pl1020:'Survival Area',enc_Pl1088:'Sandgem Lab',
 enc_Pl1092:'Platinum · Battle Tower',enc_Pl1195:'Platinum · Battle Factory',enc_Pl1191:'Platinum · Battle Arcade',enc_Pl1193:'Platinum · Battle Castle',enc_Pl1192:'Platinum · Battle Hall',
 enc_He1085:'Johto League',enc_He1065:'Johto Gym',enc_He1084:'Johto Victory Road',enc_He1018:'New Bark Town',enc_He1094:'Goldenrod Radio Tower',enc_He1079:'Team Rocket HQ',
 enc_Bl1072:'Unova League',enc_Bw1062:'Unova Gym',enc_Bl1062:'Aspertia Gym',enc_Bl1100:'Virbank Gym',enc_Bl1063:'Driftveil Gym',enc_Bl1220:'Mistralton Gym',enc_Bl1222:'Opelucid Gym',enc_Bl1221:'Humilau Gym',enc_Bl1098:'Castelia Gym',enc_Bl1096:'Nimbasa Gym',
 enc_Bl1074:'N’s Castle',enc_Bw1070:'Team Plasma Castle',enc_Bl1194:'Plasma Frigate',enc_Bl1081:'Unova Victory Road',enc_Bl1084:'Black Tower',enc_Bw1067:'Battle Subway',enc_Bl1067:'Black 2 · Battle Subway',
 enc_Xpokemon_league:'Kalos League',enc_Xgym:'Kalos Gym',enc_Xajito:'Team Flare HQ',enc_Xd_champroad:'Kalos Victory Road',enc_Xbattle_house:'Kalos · Battle Maison',
 enc_Sleague02:'Alola League',enc_Schamproad:'Mount Lanakila',enc_Sbase:'Shady House',enc_Shole:'Ultra Space',enc_Smegafloat02:'Aether Paradise',
 enc_Sc05:'Malie City',enc_Scanyon:'Vast Poni Canyon',enc_Sc01:'Hau’oli City',enc_Sc03:'Konikoni City',enc_Scroyal:'Royal Avenue',enc_Sislandfes:'Lush Jungle',enc_Sr_06:'Poni Gauntlet',enc_Sc02:'Heahea City',
 enc_Gb527:'Rival Encounter',enc_Gb495:'Team Rocket Encounter',enc_Gb554:'Kanto Encounter',
 enc_Gb454:'Hoenn Champion Encounter',enc_Gb450:'Hoenn Elite Four Encounter',enc_Gb419:'Team Aqua Encounter',enc_Gb441:'Team Magma Encounter',enc_Gb415:'May Encounter',enc_Gb421:'Brendan Encounter',enc_Gb416:'Hoenn Encounter',
 enc_Pl1114:'Cynthia’s Piano',enc_Pl1113:'Sinnoh Elite Four Encounter',enc_Pl1199:'Frontier Brain Encounter',enc_Pl1103:'Team Galactic Encounter',enc_Pl1109:'Sinnoh Encounter',
 enc_He1112:'Team Rocket Encounter',enc_He1109:'Johto Rival Encounter',enc_He1108:'Johto Encounter',enc_He1107:'Johto Gym Encounter',
 enc_Bl1127:'Team Plasma Encounter',enc_Bl1120:'Unova Elite Four Encounter',enc_Bl1118:'Unova Encounter',
 enc_Xe_champ:'Diantha Encounter',enc_Xe_flare:'Team Flare Encounter',enc_Xeye_06:'Kalos Encounter',
 enc_Sleague01:'Alola League Encounter',enc_Seye03:'Team Skull Encounter',enc_Seye04:'Aether Encounter',enc_Seye01:'Alola Encounter',
};
let currentSong='',shopFadeTimer=null;
function shopTrackKey(){
 const saved=localStorage.frontierShopTrack;
 if(saved&&SHOP_TRACKS.some(([k])=>k===saved))return saved;
 return 'enc_Bw1077';
}
function trackLabel(key,id,kind){
 if(key&&TRACK_TITLES[key])return TRACK_TITLES[key];
 if(kind==='shop')return hasHall(activeBuild)?'Common room':'Rewards Shop';
 const nm=bosses[id]||'Frontier';
 return kind==='room'?nm+' · Arena':kind==='encounter'?nm+' · Encounter':'VS '+nm;
}
function cue(id,kind){
 const sheet=media('audio.json');
 if(!sheet||(!soundtrack(activeBuild)&&id>1))return;
 if(kind==='shop'){
  const key=shopTrackKey();
  if(key==='off')return null;
  const pick=sheet.shopTracks?.[key]?[key,sheet.shopTracks[key]]:
   sheet.roomTracks?.[key]?[key,sheet.roomTracks[key]]:
   sheet.shopTracks?.enc_Bw1077?['enc_Bw1077',sheet.shopTracks.enc_Bw1077]:
   sheet.roomTracks?.enc_Gb465?['enc_Gb465',sheet.roomTracks.enc_Gb465]:
   sheet.roomTracks?.enc_Pl1195?['enc_Pl1195',sheet.roomTracks.enc_Pl1195]:null;
  return pick?{url:media(pick[0]+'.m4a'),meta:pick[1],title:trackLabel(pick[0],id,kind)}:undefined;
 }
 const [keys,tracks]=kind==='room'?[sheet.rooms,sheet.roomTracks]:
  kind==='encounter'?[sheet.encounters,sheet.encTracks]:[sheet.bosses,sheet.tracks];
 const key=keys?.[id],meta=tracks?.[key];
 if(!meta)return;
 return {url:media(key+'.m4a'),meta,title:trackLabel(key,id,kind)};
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
 sequence++;pending.clear();playingURL=null;currentSong='';sound();track.pause();
 if(source)release(source,music.currentTime);
 source=null;
}
async function theme(id,kind='battle'){
 const next=cue(id,kind);
 if(next===null){stopMusic();return}
 // No encounter cue means the room continues. A repeated cue must not restart.
 if(!next&&kind!=='battle')return;
 if(!next&&id>1)return;
 const url=next?.url||media((id?'champion':'summit')+'.m4a');
 const title=next?.title||(id?'Champion Cynthia':'Mt. Silver · Red');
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
   source={node,gain};playingURL=url;currentSong=title;sound();track.pause();return;
  }catch{if(token!==sequence)return}
 }
 track.src=url;
 try{
  await track.play();
  if(token!==sequence){if(track.getAttribute('src')===url)track.pause();return}
  if(source)release(source,music.currentTime);
  source=null;playingURL=url;currentSong=title;sound();
 }catch{}
}
function startRoom(id){
 stopMusic();warmClick();
 theme(id,'room');
 if(cue(id,'room')?.url!==cue(id,'encounter')?.url)warm(id,'encounter');
}
const bosses=['Red','Cynthia'],stats=['HP','Attack','Defense','Speed','Sp. Atk','Sp. Def'];
let boss=0,seed,emu,pace,ram=-1,tick,files,names,phase=0,round=0,speed=Number(localStorage.frontierRate)||1;
const tag=s=>new TextEncoder().encode('FRONTIER-'+s+'-01\0');
function locate(a,magic,ok=()=>true){
 if((a.byteOffset&3)===0){
  const u32=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);
  const w0=(magic[0]|(magic[1]<<8)|(magic[2]<<16)|(magic[3]<<24))>>>0;
  for(let k=u32.indexOf(w0);k>=0;k=u32.indexOf(w0,k+1)){
   const i=k<<2;
   if(magic.every((c,j)=>a[i+j]===c)&&ok(i))return i;
  }
  return -1;
 }
 for(let i=a.indexOf(70);i>=0;i=a.indexOf(70,i+1))
  if(a[i+1]===82&&a[i+2]===79&&magic.every((c,j)=>a[i+j]===c)&&ok(i))return i;
 return -1;
}
const randSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
function choose(i){
 const rec=media('roster.json')?.[i-2];
 const dlg=media('dialogues.json')?.[i];
 if(!bosses[i])return say('Import the latest game ZIP first.');
 boss=i;
 $('title').textContent=bosses[i];
 $('portrait').src=rec?'data:image/png;base64,'+rec.art:media(bosses[i].toLowerCase()+'.png');
 $('opponent').value=i;
 if($('heroTag'))$('heroTag').textContent=dlg?'Frontier · '+dlg.region+' · '+dlg.title:'Frontier Gauntlet · '+bosses.length+' Bosses';
 $('caption').textContent=(rec?.ace?'Ace · '+rec.ace.replace('_',' ')+' · ':'')+'Starting boss · Lv. 100 Singles';
}
function applySeed(n,pickBoss=true){
 $('seed').value=n;
 if(pickBoss&&bosses.length&&Number.isInteger(n)&&n>0)choose(n%bosses.length);
}
$('seed').value=randSeed();
$('seed').oninput=()=>{const n=Number($('seed').value);if(Number.isInteger(n)&&n>0&&n<=4294967295&&bosses.length)choose(n%bosses.length)};
$('random').onclick=()=>applySeed(randSeed(),true);
if($('randBoss'))$('randBoss').onclick=()=>choose(Math.floor(Math.random()*bosses.length));
async function get(path){
 const res=await fetch(path);if(!res.ok)throw Error('Missing '+path);
 return res;
}
let coreBlobs=null,dexPromise=null,dexBuild=null;
function loadCore(){
 return coreBlobs??=Promise.all(['vendor/mgba_libretro.js','vendor/mgba_libretro.wasm'].map(p=>get(p).then(r=>r.blob())));
}
function loadDex(id){
 if(!dexPromise||dexBuild!==id){dexBuild=id;dexPromise=readDex().then(d=>(dex=d))}
 return dexPromise;
}
async function load(id=activeBuild){
 const [[js,wasm],bytes]=await Promise.all([loadCore(),readRom(id),loadDex(id)]);
 const index=locate(bytes,tag('ROM'));
 if(index<0)throw Error('Missing Frontier ROM configuration');
 names=media('names.json');
 return {bytes,index,js,wasm};
}
function warmBoot(){
 if(files||emu||starting||!build)return;
 activeBuild=build;loaded=build;
 files=load(build).catch(()=>{files=null});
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
 $('practice').onclick=()=>{$('seed').value=randSeed();choose(Math.floor(Math.random()*bosses.length));boot(false)};
 $('resume').hidden=$('backup').hidden=!save;
 $('resume').textContent=save?'Resume · '+bosses[save.opponent]+' · Round '+save.round+(save.phase===2?(hasHall(save.build)?' · Common room':' · Rewards'):save.phase===6?' · Arena':save.phase===7?' · Intro':''):'';
 $('go').textContent=save?'New Frontier':'Start Frontier';
 $('resume').onclick=()=>{choose(save.boss);$('seed').value=save.seed;boot(true,save)};
 $('go').onclick=()=>{if(!save||confirm('Replace your saved Frontier run?'))boot(true)};
}
async function boot(frontier,save){
 if(starting||emu)return;
 if(save&&(!bosses[save.boss]||!bosses[save.opponent]))return say('Import the original game ZIP for this run.');
 seed=Number($('seed').value);
 if(!Number.isInteger(seed)||seed<=0||seed>4294967295)return say('Enter a seed between 1 and 4294967295.');
 activeBuild=save?.build||build;v2=modern(activeBuild);
 rule=v2?(save?.rule??Number($('rule').value)):0;
 if(loaded!==activeBuild){files=null;loaded=activeBuild}
 starting=true;$('update').hidden=true;$('pad').inert=true;$('team').disabled=true;$('game').classList.remove('ended');
 // Unlock on gesture. The arena cue follows the actual opponent reported by the ROM.
 if(save?.phase===2)theme(0,'shop');
 else if(!hasIntros(activeBuild)||save?.phase===1)theme(save?.opponent??boss,'battle');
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
 clearTimeout(shopFadeTimer);shopFadeTimer=null;$('game').classList.remove('fadingOut');$('shop').classList.remove('fadingIn');
 intro.cancel();stopMusic();clearInterval(tick);pace?.stop();pace=null;
 if(emu)await emu.exit();for(const c of contexts.splice(0))if(c.state!=='closed')await c.close();emu=null;$('hall').hidden=$('oracle').hidden=$('vision').hidden=true;inHall=false;station=-1;document.body.classList.remove('inHall');phase=round=0;ram=-1;positionPanel();
 document.body.classList.remove('playing');$('update').hidden=false;applySeed(randSeed(),true);await menu();closing=false;$('menu').hidden=false;$('game').hidden=true;$('round').textContent='';say('');
}
$('exit').onclick=()=>phase===3?clearRun().then(()=>stop(true)):stop();
let inHall=false,station=-1;
const desks=['Swap','Train','Move','Item','Nature','Evolve'];
async function visit(n){
 if(!inHall||busy||closing||box().getUint8(25)||box().getUint8(3300))return;
 releaseKeys();
 if(await send(21,n))poll();
}
const updateControls=controls(()=>({emu,box,v2,phase:inHall?6:phase,saver,hall:inHall,visit}));
$('hall').innerHTML=desks.map((t,i)=>'<button data-desk="'+(i+1)+'">'+t+'</button>').join('');
$('hall').onclick=e=>{if(e.target.dataset.desk)visit(+e.target.dataset.desk)};
const lensIcon='<svg class="lensIcon" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><path fill="#110d25" d="M12 1h8v2h5v4h4v5h2v8h-2v5h-4v4h-5v2h-8v-2H7v-4H3v-5H1v-8h2V7h4V3h5z"/><path fill="#e49241" d="M12 3h8v2h5v3h2v4h2v8h-2v4h-3v3h-4v2h-8v-2H8v-3H5v-4H3v-8h2V8h3V5h4z"/><path fill="#ffdf7c" d="M12 3h8v2h5v4H9v15H5v-4H3v-8h2V8h3V5h4z"/><path fill="#57308d" d="M12 6h8v2h4v4h2v8h-2v4h-4v2h-8v-2H8v-4H6v-8h2V8h4z"/><path fill="#b28aff" d="M11 9h10v2h3v4H8v-4h3z"/><path fill="#fff6da" d="M7 15h3v-2h3v-2h6v2h3v2h3v3h-3v2h-3v2h-6v-2h-3v-2H7z"/><path fill="#702bd2" d="M12 13h8v7h-8z"/><path fill="#251444" d="M14 12h4v9h-4z"/><path fill="white" d="M12 12h3v3h-3zM9 4h3v3H9z"/></svg>';
function oracle(b,p){
 const btn=$('oracle'),out=$('vision');
 const show=p===1&&hasHall(activeBuild)&&b.getUint8(3290)&&b.getUint8(3297);
 btn.hidden=!show;
 if(!show){out.hidden=true;return}
 const n=b.getUint8(3291),kind=b.getUint8(3292),id=b.getUint16(3294,true),roll=b.getUint8(3293);
 if(btn.dataset.left!==String(n)){
  btn.dataset.left=n;
  btn.innerHTML=lensIcon+'<span style="color:#ffdb76;letter-spacing:2px">'+'◆'.repeat(n)+'◇'.repeat(3-n)+'</span>';
  btn.title='Oracle Lens · '+n+' of 3 uses left';btn.setAttribute('aria-label',btn.title);
 }
 btn.disabled=!n||!!kind;out.hidden=!kind;
 if(!kind)return;
 let text=kind===1?moveName(id):kind===2?'Switch · '+(id<6?readSlot(12+id).name:'reserve'):names.items[id]||'Use item';
 const noRoll=/^(Seismic Toss|Night Shade|Dragon Rage|Sonic Boom|Super Fang|Nature’s Madness|Nature's Madness|Ruination|Endeavor|Counter|Mirror Coat|Metal Burst|Comeuppance|Bide|Final Gambit|Guillotine|Fissure|Horn Drill|Sheer Cold|Psywave)$/i.test(text.replaceAll('-',' '));
 if(kind===1&&roll&&!noRoll){
  const foe=readSlot(12+b.getUint8(2873)),j=foe.moves.indexOf(id),hp=b.getUint16(36+28*b.getUint8(2872),true);
  const dmg=j>=0&&b.getUint16(2986+6*j,true)?b.getUint16(3162+j*32+2*(roll-85),true):0;
  text+=' · Roll '+roll+'/100'+(hp&&dmg?' · '+(100*dmg/hp).toFixed(1)+'% non-crit':'');
 }
 if(out.textContent!==text)out.textContent=text;
}
$('oracle').onclick=async()=>{
 if(phase!==1||!emu||closing||!hasHall(activeBuild))return;
 for(let i=0;i<30&&phase===1&&emu&&box().getUint8(25);i++)await new Promise(r=>setTimeout(r,16));
 if(!emu||phase!==1||box().getUint8(25)||!box().getUint8(3297))return;
 // Refresh active slots and the 16 damage values on phones without the dock.
 const turn=box().getUint8(3298);
 box().setUint8(25,7);
 for(let i=0;i<60&&emu&&phase===1&&box().getUint8(25);i++)await new Promise(r=>setTimeout(r,16));
 if(!emu||closing||phase!==1||box().getUint8(25)||turn!==box().getUint8(3298)||!box().getUint8(3297))return;
 box().setUint8(25,19);lastRead=0;saver?.changed();
};
const wide=matchMedia('(min-width: 1000px) and (min-height: 530px)');
let dock=false,selection={},arenaSel={chosen:0,swap:false},snapshot='',reading=false,lastRead=0,lastGimmick='';
function positionPanel(){
 const next=wide.matches&&[1,6,7].includes(phase)&&!closing;
 if(next===dock){if(dock&&[6,7].includes(phase))renderArena(true);return}
 const dialog=document.querySelector('dialog');
 if(dialog.open)dialog.close();
 dock=next;selection={};snapshot='';lastRead=0;
 document.body.classList.toggle('docked',dock);
 (dock?$('side'):dialog).append($('match'));
 $('match').hidden=false;
 if(dock){
  if(phase===1)$('match').textContent='Reading teams…';
  else renderArena(true);
 }
}
wide.onchange=positionPanel;
function poll(){
 if(!find())return;
 const b=box(),p=b.getUint8(23),r=b.getUint16(20,true);
 updateControls();
 oracle(b,p);
 const hub=p===2&&hasHall(activeBuild),desk=hub?b.getUint8(3296):-1;
 if(hub&&busy&&desk!==station)return;
 if(hub)$('hall').hidden=!!desk||!!b.getUint8(3300);
 if(p===phase&&r===round&&desk===station){
  const gState=v2?b.getUint8(2874)+':'+b.getUint8(2876)+':'+b.getUint8(2877):'';
  const gimmickChanged=gState!==lastGimmick;
  if(gimmickChanged)lastGimmick=gState;
  if(dock&&phase===1&&!reading&&(gimmickChanged||Date.now()-lastRead>480)&&!$('match').querySelector('select:focus'))inspectTeam(true);
  return;
 }
 station=desk;inHall=hub&&!desk;
 document.body.classList.toggle('inHall',inHall);
 if(!hub)$('hall').hidden=true;
 const active=p===6||p===1||p===7||inHall;
 const prevPhase=phase;
 clearTimeout(shopFadeTimer);shopFadeTimer=null;
 $('game').classList.remove('fadingOut');$('shop').classList.remove('fadingIn');
 $('fight').hidden=p!==6;
 $('team').textContent=p===6?'Lineup':'Team';
 if(hub){
  releaseKeys();intro.cancel();
  if(prevPhase!==2)theme(0,'shop');
 }else if(!active){intro.cancel();if(p===2){if(prevPhase!==1)theme(0,'shop')}else stopMusic();}
 else if(!hasIntros(activeBuild)&&round!==0&&round!==r)theme(b.getUint8(22),'battle');
 else if(hasIntros(activeBuild)&&p===6)startRoom(b.getUint8(22));
 if(p!==phase){releaseKeys();if(p===6)arenaSel={chosen:0,swap:false}}
 phase=p;round=r;updateControls();positionPanel();say('');
 const tierTag=r>=7?' · Apex':r>=5?' · Master':r>=3?' · Tactical':'';
 $('round').textContent=bosses[b.getUint8(22)]+' · Round '+r+tierTag;
 if(dock&&p===1){snapshot='';lastRead=0;$('match').textContent='Reading teams…';}
 if(prevPhase===1&&p===2&&!hub){
  // Short fade-out from battle finish into the Rewards Shop.
  stopMusic();
  $('pad').hidden=true;
  $('game').classList.add('fadingOut');
  shopFadeTimer=setTimeout(()=>{
   shopFadeTimer=null;
   if(phase!==2||closing||!emu)return;
   $('game').classList.remove('fadingOut');
   $('game').classList.add('ended');
   $('shop').hidden=false;
   $('shop').classList.add('fadingIn');
   document.body.classList.remove('playing');
   theme(0,'shop');
   member=offer=0;mode='swap';rewards();$('shop').scrollIntoView();
  },420);
  if(saver)saver.flush();
  return;
 }
 $('game').classList.toggle('ended',!active);
 $('shop').hidden=active;$('pad').hidden=!active||p===7;document.body.classList.toggle('playing',active);
 if(saver){if(p===3)$('exit').textContent='Menu';saver.flush()}
 if(inHall){
  $('round').textContent='Common room · '+b.getUint8(24)+' BP';
  say('Walk up through the centre door to face '+bosses[(b.getUint8(22)+1)%bosses.length]+'.');
  scrollTo(0,0);return;
 }
 if(p===6){say(dock?'Reorder lineup on the right · Walk up and press A or tap Battle':'Lineup to reorder · Walk up and press A or tap Battle');return}
 if(p===7){
  const bid=b.getUint8(22),info=media('dialogues.json')?.[bid];
  const protag=media('protags.json')?.[info?.protag];
  const rec=media('roster.json')?.[bid-2];
  const bossArtUrl=rec?'data:image/png;base64,'+rec.art:media(bosses[bid].toLowerCase()+'.png');
  const mode='full';
  warmClick();
  if(!cue(bid,'encounter')&&!playingURL&&cue(bid,'room'))startRoom(bid);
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
 if(p===2){member=offer=0;mode=desks[desk-1]?.toLowerCase()||'swap';trainDraft=null;evoChoice=0;naturePick=-1;moveState={slot:0,pick:0,q:'',cat:'All',stab:false,sort:'popular',list:[]};rewards();$('shop').scrollIntoView()}
 else if(p===3&&saver&&hasCustomTrain(activeBuild)&&b.getUint8(24)>=5){
  const foeName=bosses[b.getUint8(22)]||'Opponent',pts=b.getUint8(24);
 $('shop').innerHTML='<div class="shopHead"><div class="shopTitle"><h2>Defeated by '+foeName+' · Round '+r+'</h2>'+bpBadge(pts)+'</div></div><div class="evoBox"><p class="evoEmpty">You have <b>'+pts+' BP</b> banked. Spend <b>5 BP</b> to fully heal your team and rematch '+foeName+'.</p></div><button class="primary wide" data-shop="revive">Revive &amp; rematch '+foeName+' · 5 BP ('+(pts-5)+' BP left)</button><button class="wide" data-shop="endrun">End run &amp; return to menu</button>';
  $('exit').textContent='End run';
  $('shop').scrollIntoView();
 }else if(p!==1){
  const foeName=bosses[b.getUint8(22)]||'Opponent';
  const msg=p===4?('Victory vs '+foeName+'!'):p===3?(saver?'Frontier run ended on Round '+r+' vs '+foeName+'.':'Defeated by '+foeName+'.'):'Team unavailable.';
  stop().then(()=>{applySeed(randSeed(),true);say(msg)});
 }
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
const keyboard={ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right',w:'up',W:'up',a:'left',A:'left',s:'down',S:'down',d:'right',D:'right',' ':'a',z:'a',Z:'a',x:'b',X:'b',Shift:'b',q:'l',Q:'l',e:'r',E:'r',Enter:'start'};
const heldKeys=new Set();
function releaseKeys(){
 for(const key of heldKeys)emu?.pressUp(key);
 heldKeys.clear();
}
window.addEventListener('blur',releaseKeys);
window.addEventListener('keydown',e=>{
 if(e.target?.closest?.('input,select,textarea'))return;
 const k=keyboard[e.key];
 if(starting||closing||!emu||(!inHall&&![1,6].includes(phase))||!Object.hasOwn(keyboard,e.key)||document.querySelector('dialog').open)return;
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
 const btn=$('mute');
 if(btn){
  btn.textContent=currentSong?(muted?'🔇 '+currentSong:'♪ '+currentSong):(muted?'🔇 Muted':'♪ Audio');
  btn.classList.toggle('muted',muted);
  btn.title=(muted?'Unmute':'Mute')+(currentSong?' — '+currentSong:'');
  btn.setAttribute('aria-label',btn.title);
 }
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
 if(closing||busy||(cmd===15?phase!==3:phase!==2))return false;
 busy=true;$('exit').disabled=true;
 try{
  const b=box();b.setUint8(26,member);b.setUint8(27,arg);b.setUint16(28,value,true);b.setUint8(25,cmd);
  for(let n=0;n<120;n++){
   await new Promise(r=>setTimeout(r,25));
   if(!emu)return false;
   if(!box().getUint8(25)){
    if(cmd===5||cmd===15){poll();await saver?.flush();scrollTo(0,0);return true}
    const ok=!!box().getUint8(30);
    say(ok?'':'That choice is unavailable.');if(ok&&cmd!==6&&cmd!==14)await saver?.flush();
    return ok;
   }
  }
  say('The game has not responded yet.');return false;
 }finally{busy=false;if(!closing)$('exit').disabled=false}
}
const button=(id,text,on=false,off=false)=>'<button data-shop="'+id+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+text+'</button>';
const select=(id,pairs)=>'<select id="'+id+'">'+pairs.map(([k,x])=>'<option value="'+k+'">'+x+'</option>').join('')+'</select>';
const moveName=id=>dex.moves?.[id]?.name||names.moves[id]||'Move '+id;
const NATURES='Hardy Lonely Brave Adamant Naughty Bold Docile Relaxed Impish Lax Timid Hasty Serious Jolly Naive Modest Mild Quiet Bashful Rash Calm Gentle Sassy Careful Quirky'.split(' ');
const NAT_UP=[-1,1,1,1,1,2,-1,2,2,2,3,3,3,3,3,4,4,4,4,4,5,5,5,5,5];
const NAT_DN=[-1,2,3,4,5,1,-1,3,4,5,1,2,-1,4,5,1,2,3,-1,5,1,2,3,4,-1];
const TYPE_RGB={Normal:'168,167,122',Fire:'238,129,48',Water:'99,144,240',Electric:'247,208,44',Grass:'122,199,76',Ice:'150,217,214',Fighting:'194,46,40',Poison:'163,62,161',Ground:'226,191,101',Flying:'169,143,243',Psychic:'249,85,135',Bug:'166,185,26',Rock:'182,161,54',Ghost:'129,98,172',Dragon:'124,82,252',Dark:'146,116,96',Steel:'183,183,206',Fairy:'214,133,173',Stellar:'112,214,232'};
function readDetails(idx){
 const b=box(),a=2584+idx*24;
 const abilId=b.getUint16(a,true),nat=b.getUint8(a+8),shiny=!!b.getUint8(a+9);
 const abilData=dex.abilities?.[abilId];
 return {abilId,ability:abilData?.name||names.abilities[abilId]||'',abilText:abilData?.text||'',nature:NATURES[nat]||'',natIdx:nat,shiny};
}
function calcStats(m,natIdx){
 const bs=dex.species?.[m.id]?.stats;if(!bs)return null;
 const order=['hp','atk','def','spe','spa','spd'],labels=['HP','Atk','Def','Spe','SpA','SpD'];
 return order.map((k,i)=>{
  const b=bs[k],iv=m.iv[i],ev=m.ev[i];
  if(i===0)return {k:labels[i],val:b===1?1:Math.floor(2*b+iv+Math.floor(ev/4))+110,ev};
  let v=Math.floor(2*b+iv+Math.floor(ev/4))+5;
  const statMap=[0,1,2,3,4,5][i]; // matches NAT_UP/NAT_DN: 1=Atk 2=Def 3=Spe 4=SpA 5=SpD
  if(NAT_UP[natIdx]===statMap&&NAT_DN[natIdx]!==statMap)v=Math.floor(v*1.1);
  else if(NAT_DN[natIdx]===statMap&&NAT_UP[natIdx]!==statMap)v=Math.floor(v*.9);
  return {k:labels[i],val:v,ev};
 });
}
const SHINY_SVG='<svg viewBox="0 0 22 22" fill="none" shape-rendering="crispEdges"><path fill="#f5cf59" d="M7 4h2v4h4v2H9v4H7v-4H3V8h4z"/><path fill="#fff3bb" d="M7 7h2v1h1v2H9v1H7v-1H6V8h1zM17 1h2v3h3v2h-3v3h-2V6h-3V4h3zM18 14h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/></svg>';
const BP_SVG='<svg viewBox="0 0 20 20" fill="none" shape-rendering="crispEdges"><path fill="#c88a1e" d="M9 1h2v2h2v2h2v2h2v2h2v2h-2v2h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3v-2H1V9h2V7h2V5h2V3h2z"/><path fill="#f5cf59" d="M9 3h2v2h2v2h2v2h2v2h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3V9h2V7h2V5h2z"/><path fill="#fff4c2" d="M9 5h2v2h2v2h-2v2H9V9H7V7h2z"/></svg>';
const bpBadge=n=>'<span class="bpBadge'+(n?'':' empty')+'" title="Battle Points — spend in the shop or bank for later rounds"><span class="bpIcon" aria-hidden="true">'+BP_SVG+'</span><strong>'+n+'</strong><small>BP</small></span>';
const shinyMark=on=>on?'<span class="shiny-mark" title="Shiny" aria-hidden="true">'+SHINY_SVG+'</span>':'';
const shinyInline=on=>on?'<span class="shiny-inline" title="Shiny" aria-label="Shiny">'+SHINY_SVG+'</span>':'';
function monCard(m,det,showDet=true){
 const sp=dex.species?.[m.id]||{},itemData=dex.items?.[m.itemId];
 const art=sp.art?.[+!!det.shiny];
 const types=sp.types?.length?sp.types.join(' / '):'';
 const itemName=itemData?.name||m.item||'No item';
 const statsRow=showDet?calcStats(m,det.natIdx):null;
 const evStr=m.ev.map((v,i)=>v?v+' '+['HP','Atk','Def','Spe','SpA','SpD'][i]:'').filter(Boolean).join(' / ');
 const moveCards=m.moves.filter(Boolean).map(id=>{
  const mv=dex.moves?.[id]||{},nm=moveName(id),tc=TYPE_RGB[mv.type]||'140,132,168';
  const meta=[mv.type,mv.category,mv.power?mv.power+' BP':mv.category==='Status'?'':'Var',mv.acc===true?'—':mv.acc?mv.acc+'%':''].filter(Boolean).join(' · ');
  return '<div class="smove" style="--tc:'+tc+'"><b>'+nm+'</b><small>'+meta+'</small>'+(mv.text?'<p>'+mv.text+'</p>':'')+'</div>';
 }).join('');
 return '<div class="monCard"><div class="mcHead">'+(art?'<img alt="" src="data:image/png;base64,'+art+'">':'')+'<div><b>'+shinyInline(det.shiny)+m.name+'</b><small>'+[types,showDet&&det.nature?det.nature+' nature':'',evStr].filter(Boolean).join(' · ')+'</small></div></div>'+
  (showDet&&det.ability?'<div class="mcRow"><b>Ability: '+det.ability+'</b>'+(det.abilText?'<small>'+det.abilText+'</small>':'')+'</div>':'')+
  '<div class="mcRow"><b>Item: '+itemName+'</b>'+(itemData?.text?'<small>'+itemData.text+'</small>':'')+'</div>'+
  (statsRow?'<div class="mcStats">'+statsRow.map(s=>'<span><small>'+s.k+'</small><b>'+s.val+'</b></span>').join('')+'</div>':'')+
  '<div class="mcMoves">'+moveCards+'</div></div>';
}
function viableItems(m,det){
 const sp=dex.species?.[m.id]||{},bs=sp.stats||{},types=sp.types||[];
 const mvs=m.moves.map(id=>dex.moves?.[id]||{}),mvNames=m.moves.map(moveName);
 const phys=mvs.filter(x=>x.category==='Physical').length,spec=mvs.filter(x=>x.category==='Special').length,stat=mvs.filter(x=>x.category==='Status').length;
 const abil=det.ability||'';
 const want=[];
 const add=(...list)=>{for(const x of list)if(x&&!want.includes(x))want.push(x)};
 // 1) Matching Mega Stone when Mega mode is active
 if(rule===1&&dex.items){
  const nm=m.name.replace(/-(?:Mega(?:-[XYZ])?)$/i,'');
  if(!/-(?:Alola|Galar|Hisui|Paldea)\b/i.test(nm))for(const it of Object.values(dex.items))
   if(it?.text&&/Mega Evolve/i.test(it.text)&&new RegExp('\\b'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(it.text))add(it.name);
 }
 // 2) High-synergy items tailored to ability / species / moveset
 if(['Protosynthesis','Quark Drive'].includes(abil))add('Booster Energy');
 if(isNFE(m.name))add('Eviolite');
 if(['Guts','Flare Boost','Quick Feet','Marvel Scale'].includes(abil))add('Flame Orb');
 if(['Poison Heal','Toxic Boost','Quick Feet'].includes(abil))add('Toxic Orb');
 if(mvNames.some(n=>['Shell Smash','Close Combat','Superpower','Draco Meteor','Leaf Storm','Overheat','Headlong Rush','Armor Cannon','V-create','Fleur Cannon'].includes(n)))add('White Herb');
 if(mvNames.some(n=>['Bullet Seed','Icicle Spear','Rock Blast','Scale Shot','Pin Missile','Tail Slap','Bone Rush','Water Shuriken','Population Bomb','Arm Thrust','Fury Attack'].includes(n)))add('Loaded Dice');
 if(mvNames.some(n=>['Hyper Voice','Boomburst','Torch Song','Bug Buzz','Clanging Scales','Uproar','Overdrive','Psychic Noise','Snarl','Alluring Voice','Sparkling Aria'].includes(n)))add('Throat Spray');
 if(mvNames.some(n=>['Meteor Beam','Solar Beam','Solar Blade','Electro Shot','Skull Bash','Sky Attack','Geomancy','Freeze Shock','Ice Burn'].includes(n)))add('Power Herb');
 if(mvNames.some(n=>['Reflect','Light Screen','Aurora Veil'].includes(n)))add('Light Clay');
 if(types.includes('Poison'))add('Black Sludge');
 if(abil==='Drizzle')add('Damp Rock');
 if(abil==='Drought')add('Heat Rock');
 if(abil==='Sand Stream')add('Smooth Rock');
 if(abil==='Snow Warning')add('Icy Rock');
 if(/Surge$/.test(abil))add('Terrain Extender');
 if(mvs.some(x=>typeof x.acc==='number'&&x.acc<90))add('Wide Lens');
 if(['Sniper','Super Luck'].includes(abil))add('Scope Lens');
 // 3) Competitive staples matched to offensive/defensive profile
 add('Life Orb');
 if(phys>=2||(bs.atk||0)>=85)add('Choice Band');
 if(spec>=2||(bs.spa||0)>=85)add('Choice Specs');
 add('Choice Scarf','Heavy-Duty Boots','Leftovers','Focus Sash');
 if(stat===0||phys+spec>=3)add('Assault Vest');
 add('Expert Belt','Rocky Helmet','Sitrus Berry','Clear Amulet','Air Balloon','Weakness Policy','Lum Berry','Covert Cloak','Mental Herb');
 // Resolve item names to exact GBA item IDs
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 const byName=new Map();
 for(const [id,it] of Object.entries(dex.items||{}))if(it?.name&&!byName.has(norm(it.name)))byName.set(norm(it.name),Number(id));
 for(const [id,nm] of Object.entries(names.items||{}))if(nm&&!byName.has(norm(nm)))byName.set(norm(nm),Number(id));
 // Only rank options the shop can offer. Unranked items retain synergy order.
 const ranks=new Map((sp.usage||[]).map((name,i)=>[name,i]));
 const rank=([,name])=>ranks.get(norm(name))??Infinity;
 return want.map(nm=>[byName.get(norm(nm)),nm]).filter(([id])=>id&&id!==m.itemId)
  .sort((a,b)=>rank(a)-rank(b));
}
let trainDraft=null;
function syncTrainDraft(m){
 if(!trainDraft||trainDraft.slot!==member||trainDraft.id!==m.id||trainDraft.baseKey!==m.ev.join(',')+'|'+m.iv.join(',')){
  trainDraft={slot:member,id:m.id,baseKey:m.ev.join(',')+'|'+m.iv.join(','),evs:[...m.ev],ivs:[...m.iv]};
 }
 return trainDraft;
}
function statVal(base,iv,ev,gi,natIdx){
 if(base==null)return 0;
 if(gi===0)return base===1?1:Math.floor(2*base+iv+Math.floor(ev/4))+110;
 let v=Math.floor(2*base+iv+Math.floor(ev/4))+5;
 if(NAT_UP[natIdx]===gi&&NAT_DN[natIdx]!==gi)v=Math.floor(v*1.1);
 else if(NAT_DN[natIdx]===gi&&NAT_UP[natIdx]!==gi)v=Math.floor(v*.9);
 return v;
}
function statBarColor(v,gi){
 const cap=gi===0?480:400,r=v/cap;
 return r<.32?'#f26b5e':r<.52?'#f5a642':r<.72?'#f2db4b':r<.9?'#4ad87a':'#48c7ff';
}
function renderTrainUI(m,mDet){
 const d=syncTrainDraft(m),bs=dex.species?.[m.id]?.stats||{};
 const order=[0,1,2,4,5,3]; // In-game Summary order: HP, Atk, Def, SpA, SpD, Spe
 const labels=['HP','Atk','Def','Spe','SpA','SpD'],keys=['hp','atk','def','spe','spa','spd'];
 const total=d.evs.reduce((a,b)=>a+b,0),rem=510-total;
 const changed=d.evs.some((v,i)=>v!==m.ev[i])||d.ivs.some((v,i)=>v!==m.iv[i]);
 const rows=order.map(gi=>{
  const base=bs[keys[gi]],curV=statVal(base,m.iv[gi],m.ev[gi],gi,mDet.natIdx),newV=statVal(base,d.ivs[gi],d.evs[gi],gi,mDet.natIdx),diff=newV-curV;
  const natMark=gi>0&&NAT_UP[mDet.natIdx]===gi&&NAT_DN[mDet.natIdx]!==gi?'<span class="natUp" title="+10% nature">▲</span>':gi>0&&NAT_DN[mDet.natIdx]===gi&&NAT_UP[mDet.natIdx]!==gi?'<span class="natDn" title="-10% nature">▼</span>':'';
  const pct=Math.min(100,Math.round(100*newV/(gi===0?520:440)));
  const col=statBarColor(newV,gi);
  const delta=diff?'<span class="tDelta '+(diff>0?'up':'dn')+'">'+(diff>0?'+':'')+diff+'</span>':'';
  return '<div class="tRow" data-gi="'+gi+'"><span class="tLbl">'+labels[gi]+natMark+'</span>'+
   '<span class="tVal">'+newV+delta+'</span>'+
   '<span class="sBar"><i style="width:'+pct+'%;background:'+col+'"></i></span>'+
   '<span class="evCtrl"><span>EV</span><input type="range" data-evr="'+gi+'" min="0" max="252" step="4" value="'+d.evs[gi]+'"><input type="number" data-evn="'+gi+'" min="0" max="252" value="'+d.evs[gi]+'"><button type="button" class="tMini" data-evset="'+gi+':0">0</button><button type="button" class="tMini hi" data-evset="'+gi+':252">252</button></span>'+
   '<span class="ivCtrl"><span>IV</span><input type="number" data-ivn="'+gi+'" min="0" max="31" value="'+d.ivs[gi]+'"><button type="button" class="tMini'+(d.ivs[gi]===31?'':' hi')+'" data-ivset="'+gi+':'+(d.ivs[gi]===31?0:31)+'">'+(d.ivs[gi]===31?'0':'31')+'</button></span></div>';
 }).join('');
 const hpTypes='Fighting Flying Poison Ground Rock Bug Ghost Steel Fire Water Grass Electric Psychic Ice Dragon Dark'.split(' ');
 const hasHP=m.moves.some(id=>moveName(id)==='Hidden Power');
 const hpType=hpTypes[Math.floor(d.ivs.reduce((s,v,j)=>s+((v&1)<<j),0)*15/63)];
 return '<div class="trainBox"><div class="trainTop"><b>EV / IV Stat Screen</b><div class="trainBtns"><button type="button" data-tact="clearEv">Clear EVs</button><button type="button" data-tact="maxIv">Max IVs (31)</button><button type="button" data-tact="reset">Reset</button></div></div>'+
  '<div class="evHud"><small>EVs '+total+' / 510</small><span class="evMeter"><i style="width:'+Math.min(100,Math.round(100*total/510))+'%"></i></span><small class="evRem'+(rem<=2?' full':'')+'">'+(rem>0?rem+' left':'Maxed')+'</small></div>'+
  '<div class="tRows">'+rows+'</div>'+(hasHP?'<div class="hpTag">Hidden Power type: <b>'+hpType+'</b></div>':'')+'</div>'+
  button('setstats',changed?'Apply EV / IV changes · 1 BP':'Adjust any EV or IV above · 1 BP',false,!changed||total>510);
}
function bindTrainEvents(m,mDet){
 const boxEl=$('shop').querySelector('.trainBox');if(!boxEl)return;
 const d=syncTrainDraft(m),bs=dex.species?.[m.id]?.stats||{};
 const keys=['hp','atk','def','spe','spa','spd'];
 const hpTypes='Fighting Flying Poison Ground Rock Bug Ghost Steel Fire Water Grass Electric Psychic Ice Dragon Dark'.split(' ');
 const updateDom=()=>{
  const total=d.evs.reduce((a,b)=>a+b,0),rem=510-total;
  const changed=d.evs.some((v,i)=>v!==m.ev[i])||d.ivs.some((v,i)=>v!==m.iv[i]);
  const hud=boxEl.querySelector('.evHud');
  if(hud){
   hud.children[0].textContent='EVs '+total+' / 510';
   hud.querySelector('.evMeter i').style.width=Math.min(100,Math.round(100*total/510))+'%';
   const rEl=hud.querySelector('.evRem');rEl.textContent=rem>0?rem+' left':'Maxed';rEl.classList.toggle('full',rem<=2);
  }
  for(const row of boxEl.querySelectorAll('.tRow')){
   const gi=+row.dataset.gi,base=bs[keys[gi]];
   const curV=statVal(base,m.iv[gi],m.ev[gi],gi,mDet.natIdx),newV=statVal(base,d.ivs[gi],d.evs[gi],gi,mDet.natIdx),diff=newV-curV;
   row.querySelector('.tVal').innerHTML=newV+(diff?'<span class="tDelta '+(diff>0?'up':'dn')+'">'+(diff>0?'+':'')+diff+'</span>':'');
   const bar=row.querySelector('.sBar i');
   bar.style.width=Math.min(100,Math.round(100*newV/(gi===0?520:440)))+'%';
   bar.style.background=statBarColor(newV,gi);
   const rIn=row.querySelector('[data-evr]'),nIn=row.querySelector('[data-evn]'),ivIn=row.querySelector('[data-ivn]');
   if(rIn&&+rIn.value!==d.evs[gi])rIn.value=d.evs[gi];
   if(nIn&&document.activeElement!==nIn)nIn.value=d.evs[gi];
   if(ivIn&&document.activeElement!==ivIn)ivIn.value=d.ivs[gi];
   const ivBtn=row.querySelector('[data-ivset]');
   if(ivBtn){ivBtn.textContent=d.ivs[gi]===31?'0':'31';ivBtn.dataset.ivset=gi+':'+(d.ivs[gi]===31?0:31);ivBtn.classList.toggle('hi',d.ivs[gi]!==31)}
  }
  const hpEl=boxEl.querySelector('.hpTag b');
  if(hpEl)hpEl.textContent=hpTypes[Math.floor(d.ivs.reduce((s,v,j)=>s+((v&1)<<j),0)*15/63)];
  const apply=$('shop').querySelector('[data-shop="setstats"]');
  if(apply){apply.disabled=!changed||total>510;apply.textContent=changed?'Apply EV / IV changes · 1 BP':'Adjust any EV or IV above · 1 BP'}
 };
 const setEv=(gi,val)=>{
  val=Math.max(0,Math.min(252,Math.floor(Number(val)||0)));
  const other=d.evs.reduce((s,v,i)=>s+(i===gi?0:v),0);
  d.evs[gi]=Math.min(val,Math.max(0,510-other));
  updateDom();
 };
 const setIv=(gi,val)=>{
  d.ivs[gi]=Math.max(0,Math.min(31,Math.floor(Number(val)||0)));
  updateDom();
 };
 for(const el of boxEl.querySelectorAll('[data-evr]'))el.oninput=e=>setEv(+el.dataset.evr,e.target.value);
 for(const el of boxEl.querySelectorAll('[data-evn]'))el.oninput=e=>setEv(+el.dataset.evn,e.target.value);
 for(const el of boxEl.querySelectorAll('[data-ivn]'))el.oninput=e=>setIv(+el.dataset.ivn,e.target.value);
 for(const el of boxEl.querySelectorAll('[data-evset]'))el.onclick=()=>{const [gi,v]=el.dataset.evset.split(':').map(Number);setEv(gi,v)};
 for(const el of boxEl.querySelectorAll('[data-ivset]'))el.onclick=()=>{const [gi,v]=el.dataset.ivset.split(':').map(Number);setIv(gi,v)};
 for(const el of boxEl.querySelectorAll('[data-tact]'))el.onclick=()=>{
  const act=el.dataset.tact;
  if(act==='clearEv')d.evs=[0,0,0,0,0,0];
  else if(act==='maxIv')d.ivs=[31,31,31,31,31,31];
  else if(act==='reset'){d.evs=[...m.ev];d.ivs=[...m.iv]}
  updateDom();
 };
}
let evoChoice=0,naturePick=-1,moveState={slot:0,pick:0,q:'',cat:'All',stab:false,sort:'popular',list:[]};
const NAT_STAT_NAMES=['','Atk','Def','Spe','SpA','SpD'];
function natEffect(i){
 const u=NAT_UP[i],d=NAT_DN[i];
 return u>=0&&u!==d?'+'+NAT_STAT_NAMES[u]+' / −'+NAT_STAT_NAMES[d]:'Neutral';
}
function renderNatureUI(m,mDet){
 if(naturePick<0||naturePick>=25)naturePick=mDet.natIdx;
 const bs=dex.species?.[m.id]?.stats||{};
 const order=[0,1,2,4,5,3],labels=['HP','Atk','Def','Spe','SpA','SpD'],keys=['hp','atk','def','spe','spa','spd'];
 const cmp=order.map(gi=>{
  const a=statVal(bs[keys[gi]],m.iv[gi],m.ev[gi],gi,mDet.natIdx);
  const b=statVal(bs[keys[gi]],m.iv[gi],m.ev[gi],gi,naturePick);
  const diff=b-a;
  return '<span><small>'+labels[gi]+'</small><b>'+b+'</b>'+(diff?'<em class="'+(diff>0?'up':'dn')+'">'+(diff>0?'+':'')+diff+'</em>':'')+'</span>';
 }).join('');
 const groups=[
  ['+Atk',[3,1,2,4]],
  ['+SpA',[15,16,17,19]],
  ['+Spe',[13,10,11,14]],
  ['+Def',[8,5,7,9]],
  ['+SpD',[23,20,21,22]],
  ['Neutral',[0,6,12,18,24]],
 ];
 const gridHtml=groups.map(([lbl,idxs])=>'<div class="natGrp"><span class="natCap">'+lbl+'</span><div class="natGrid">'+idxs.map(i=>{
  const isCur=i===mDet.natIdx,isPick=i===naturePick;
  return '<button type="button" data-shop="natpick:'+i+'" aria-pressed="'+isPick+'" class="'+(isCur?'curNat':'')+'"><b>'+NATURES[i]+'</b><small>'+natEffect(i)+'</small></button>';
 }).join('')+'</div></div>').join('');
 const changed=naturePick!==mDet.natIdx;
 const btnLbl=changed?'Change to '+NATURES[naturePick]+' ('+natEffect(naturePick)+') · 1 BP':'Current nature: '+NATURES[mDet.natIdx]+' · Pick another';
 return '<div class="evoBox"><div class="evoStats">'+cmp+'</div><div class="natGroups">'+gridHtml+'</div></div>'+
  button('setnature',btnLbl,false,!changed);
}
function renderMoveRows(m){
 const q=moveState.q.trim().toLowerCase();
 let items=moveState.list.filter(mv=>{
  if(moveState.cat!=='All'&&mv.cat!==moveState.cat)return false;
  if(moveState.stab&&!mv.stab)return false;
  if(q&&!mv.hay.includes(q))return false;
  return true;
 });
 if(moveState.sort==='popular')items.sort((a,b)=>(a.pop-b.pop)||(a.gpop-b.gpop)||(b.stab-a.stab)||((b.power||0)-(a.power||0))||a.name.localeCompare(b.name));
 else if(moveState.sort==='power')items.sort((a,b)=>(b.power||0)-(a.power||0)||(b.stab-a.stab)||a.name.localeCompare(b.name));
 else if(moveState.sort==='type')items.sort((a,b)=>a.type.localeCompare(b.type)||(b.power||0)-(a.power||0)||a.name.localeCompare(b.name));
 else items.sort((a,b)=>a.name.localeCompare(b.name));
 if(!items.some(x=>x.id===moveState.pick))moveState.pick=items[0]?.id||0;
 const catTag=c=>c==='Physical'?'Phys':c==='Special'?'Spec':'Stat';
 const html=items.length?items.map(mv=>{
  const tc=TYPE_RGB[mv.type]||'140,132,168',cShort=catTag(mv.cat);
  const acc=mv.acc===true?'—':mv.acc?mv.acc+'%':'—';
  const pow=mv.cat==='Status'?'—':mv.power?String(mv.power):'Var';
  const popTag=mv.pop<12?'<em class="mvPop" title="Competitive usage rank #'+(mv.pop+1)+'">#'+(mv.pop+1)+'</em>':'';
  return '<button type="button" class="mvRow" style="--tc:'+tc+'" data-mvpick="'+mv.id+'" aria-pressed="'+(mv.id===moveState.pick)+'">'+
   '<span class="mvTop"><span class="mvName">'+mv.name+popTag+(mv.stab?'<em class="mvStab">STAB</em>':'')+'</span>'+
   '<span class="mvType">'+mv.type+'</span><span class="mvCat '+cShort+'">'+cShort+'</span>'+
   '<span class="mvNum">'+pow+'</span><span class="mvNum">'+acc+'</span></span>'+
   '<span class="mvDesc">'+(mv.text||'No additional effect.')+'</span></button>';
 }).join(''):'<p class="evoEmpty" style="padding:14px 0">No learnable moves match that filter.</p>';
 const picked=items.find(x=>x.id===moveState.pick);
 const oldName=moveName(m.moves[moveState.slot]);
 const btnLbl=picked?'Replace '+oldName+' with '+picked.name+' · 1 BP':'Select a move to teach · 1 BP';
 return {html,picked,btnLbl};
}
function renderMoveUI(m){
 const slots=m.moves.map((id,i)=>{
  const mv=dex.moves?.[id]||{},tc=TYPE_RGB[mv.type]||'140,132,168';
  const meta=[mv.type,mv.category==='Status'?'Status':mv.power?mv.power+' BP':'Var'].filter(Boolean).join(' · ');
  return '<button type="button" style="--tc:'+tc+'" data-mvslot="'+i+'" aria-pressed="'+(i===moveState.slot)+'"><b>'+moveName(id)+'</b><small>'+meta+'</small></button>';
 }).join('');
 const {html,picked,btnLbl}=renderMoveRows(m);
 return '<div class="mvPicker"><span class="mvCap">1. Replace move slot</span><div class="mvSlots">'+slots+'</div>'+
  '<span class="mvCap">2. Choose new move ('+moveState.list.length+' learnable)</span>'+
  '<div class="mvBar"><input id="mvSearch" type="search" placeholder="Search move, type, or effect…" value="'+moveState.q.replace(/"/g,'&quot;')+'">'+
  '<div class="mvFilters">'+['All','Physical','Special','Status'].map(c=>'<button type="button" data-mvcat="'+c+'" aria-pressed="'+(moveState.cat===c)+'">'+c+'</button>').join('')+
  '<button type="button" data-mvstab="1" aria-pressed="'+moveState.stab+'">STAB</button><span class="mvSep"></span>'+
  [['popular','Popular'],['power','Power ↓'],['name','A–Z'],['type','Type']].map(([k,lbl])=>'<button type="button" data-mvsort="'+k+'" aria-pressed="'+(moveState.sort===k)+'">'+lbl+'</button>').join('')+'</div></div>'+
  '<div class="mvHead"><span>Move</span><span>Type</span><span>Cat</span><span>Pow</span><span>Acc</span></div>'+
  '<div class="mvList" id="mvList">'+html+'</div></div>'+
  button('teach',btnLbl,false,!picked);
}
function bindMoveEvents(m){
 const pk=$('shop').querySelector('.mvPicker');if(!pk)return;
 const refresh=()=>{
  const {html,picked,btnLbl}=renderMoveRows(m);
  const list=$('mvList');if(list)list.innerHTML=html;
  const tBtn=$('shop').querySelector('[data-shop="teach"]');
  if(tBtn){tBtn.disabled=!picked;tBtn.textContent=btnLbl}
  for(const el of pk.querySelectorAll('[data-mvslot]'))el.setAttribute('aria-pressed',String(+el.dataset.mvslot===moveState.slot));
  for(const el of pk.querySelectorAll('[data-mvcat]'))el.setAttribute('aria-pressed',String(el.dataset.mvcat===moveState.cat));
  for(const el of pk.querySelectorAll('[data-mvstab]'))el.setAttribute('aria-pressed',String(moveState.stab));
  for(const el of pk.querySelectorAll('[data-mvsort]'))el.setAttribute('aria-pressed',String(el.dataset.mvsort===moveState.sort));
 };
 const sIn=$('mvSearch');
 if(sIn)sIn.oninput=e=>{moveState.q=e.target.value;refresh()};
 const mvList=$('mvList');
 if(mvList)mvList.onclick=e=>{const btn=e.target.closest('[data-mvpick]');if(!btn)return;moveState.pick=+btn.dataset.mvpick;refresh()};
 for(const el of pk.querySelectorAll('[data-mvslot]'))el.onclick=()=>{moveState.slot=+el.dataset.mvslot;refresh()};
 for(const el of pk.querySelectorAll('[data-mvcat]'))el.onclick=()=>{moveState.cat=el.dataset.mvcat;refresh()};
 for(const el of pk.querySelectorAll('[data-mvstab]'))el.onclick=()=>{moveState.stab=!moveState.stab;refresh()};
 for(const el of pk.querySelectorAll('[data-mvsort]'))el.onclick=()=>{moveState.sort=el.dataset.mvsort;refresh()};
}
function renderEvolveUI(m,mDet,evos,points){
 if(!evos.length)return '<div class="evoBox"><p class="evoEmpty">'+m.name+' cannot evolve further (or its evolution is already on your team).</p></div>';
 if(!evos.includes(evoChoice))evoChoice=evos[0];
 const tid=evoChoice,curSp=dex.species?.[m.id]||{},nxtSp=dex.species?.[tid]||{};
 const curArt=curSp.art?.[+!!mDet.shiny],nxtArt=nxtSp.art?.[+!!mDet.shiny];
 const nxtName=nxtSp.name||names.species[tid]||'Species '+tid;
 const order=[0,1,2,4,5,3],labels=['HP','Atk','Def','Spe','SpA','SpD'],keys=['hp','atk','def','spe','spa','spd'];
 const cmp=order.map(gi=>{
  const a=statVal(curSp.stats?.[keys[gi]],m.iv[gi],m.ev[gi],gi,mDet.natIdx);
  const b=statVal(nxtSp.stats?.[keys[gi]],m.iv[gi],m.ev[gi],gi,mDet.natIdx);
  const diff=b-a;
  return '<span><small>'+labels[gi]+'</small><b>'+b+'</b>'+(diff?'<em class="'+(diff>0?'up':'dn')+'">'+(diff>0?'+':'')+diff+'</em>':'')+'</span>';
 }).join('');
 const branches=evos.length>1?'<div class="evoBranches">'+evos.map(id=>{
  const nm=dex.species?.[id]?.name||names.species[id]||'Species '+id;
  return '<button type="button" data-shop="evopick:'+id+'" aria-pressed="'+(id===tid)+'">'+nm+'</button>';
 }).join('')+'</div>':'';
 return '<div class="evoBox">'+branches+
  '<div class="evoPair"><div class="evoMon">'+(curArt?'<img alt="" src="data:image/png;base64,'+curArt+'">':'')+'<b>'+m.name+'</b><small>'+(curSp.types||[]).join(' / ')+'</small></div>'+
  '<span class="evoArrow">→</span>'+
  '<div class="evoMon">'+(nxtArt?'<img alt="" src="data:image/png;base64,'+nxtArt+'">':'')+'<b>'+nxtName+'</b><small>'+(nxtSp.types||[]).join(' / ')+'</small></div></div>'+
  '<div class="evoStats">'+cmp+'</div></div>'+
  button('evolve',points>=2?'Evolve '+m.name+' → '+nxtName+' · 2 BP':'Need 2 BP to evolve (bank unused BP)',false,points<2);
}
async function rewards(){
 const b=box(),points=b.getUint8(24),canItem=typeof hasItemShop==='function'&&hasItemShop(activeBuild),canTrain=typeof hasCustomTrain==='function'&&hasCustomTrain(activeBuild),canNature=typeof hasNatureShop==='function'&&hasNatureShop(activeBuild),tiered=typeof hasTieredSwap==='function'&&hasTieredSwap(activeBuild);
 if(mode==='item'&&!canItem)mode='swap';
 if(mode==='evolve'&&!canTrain)mode='swap';
 if(mode==='nature'&&!canNature)mode='swap';
 const swapMeta=id=>{
  if(!tiered)return {cost:1,tier:''};
  const info=popularMoves.t?.[id];
  return {cost:info?.[0]||1,tier:info?.[1]||''};
 };
 const grid=(start,key,chosen)=>'<div class="grid">'+stats.map((_,i)=>{
  const m=readSlot(i+start),d=readDetails(start+i);
  const art=dex.species?.[m.id]?.art?.[+!!d.shiny];
  let badge='';
  if(start===6&&m.name&&tiered){
   const {cost,tier}=swapMeta(m.id);
   badge='<span class="tierPill t'+cost+'">'+(tier?tier+' · ':'')+cost+' BP</span>';
  }
  return button(key+i,shinyMark(d.shiny)+(art?'<img alt="" src="data:image/png;base64,'+art+'">':'')+(m.name||'Taken')+badge,i===chosen,!m.name);
 }).join('')+'</div>';
 const m=readSlot(member),mDet=readDetails(member);
 let controls='';
 if(points&&mode==='swap'){
  if(!readSlot(offer+6).name)offer=stats.findIndex((_,i)=>readSlot(i+6).name);
  const offMon=readSlot(6+offer),offDet=readDetails(6+offer);
  const {cost:offCost,tier:offTier}=offMon.name?swapMeta(offMon.id):{cost:1,tier:''};
  const swapLbl=points>=offCost?'Replace '+m.name+' with '+offMon.name+' · '+offCost+' BP'+(offTier?' ('+offTier+')':''):'Need '+offCost+' BP to recruit '+offMon.name+(offTier?' ('+offTier+')':'');
  controls='<div class="row"><h3>Recruit</h3>'+button('roll','Reroll · 1 BP')+'</div>'+grid(6,'o',offer)+
   (offMon.name?monCard(offMon,offDet,canItem)+button('swap',swapLbl,false,points<offCost):'');
 }else if(points&&mode==='train'){
  if(canTrain){
   controls=renderTrainUI(m,mDet);
  }else{
   const choices=stats.flatMap((s,i)=>stats.flatMap((t,j)=>i!==j&&m.ev[j]>=252-m.ev[i]&&(m.ev[i]<252||m.iv[i]<31&&j===(i?0:1))?[[i+','+j,s+(m.ev[i]<252?' · take '+(252-m.ev[i])+' EVs from '+t:' · perfect IV')]]:[]));
   controls=select('train',choices)+button('train','Max stat · 1 BP',false,!choices.length);
  }
 }else if(points&&mode==='move'){
  if(!await send(6))return;
  const myTypes=dex.species?.[m.id]?.types||[];
  const spRanks=new Map((popularMoves.s?.[m.id]||[]).map((id,idx)=>[id,idx]));
  const glRanks=new Map((popularMoves.g||[]).map((id,idx)=>[id,idx]));
  const moves=[];
  for(let j=0;j<1024;j++){
   const id=box().getUint16(536+j*2,true);if(!id)break;
   if(!m.moves.includes(id)){
    const mv=dex.moves?.[id]||{},nm=moveName(id),tp=mv.type||'Normal',cat=mv.category||'Status',txt=mv.text||'';
    moves.push({id,name:nm,type:tp,cat,power:mv.power||0,acc:mv.acc,prio:mv.priority||0,text:txt,hay:(nm+' '+tp+' '+cat+' '+txt).toLowerCase(),stab:cat!=='Status'&&myTypes.includes(tp),pop:spRanks.get(id)??9999,gpop:glRanks.get(id)??9999});
   }
  }
  moveState.list=moves;
  controls=renderMoveUI(m);
 }else if(points&&mode==='item'){
  const items=viableItems(m,mDet);
  const firstDesc=items[0]?(dex.items?.[items[0][0]]?.text||''):'';
  controls=select('itemPick',items)+'<small id="itemDesc" class="itemDesc">'+firstDesc+'</small>'+button('equip','Equip item · 1 BP',false,!items.length);
 }else if(points&&mode==='nature'){
  controls=renderNatureUI(m,mDet);
 }else if(points&&mode==='evolve'){
  if(!await send(14))return;
  const evos=[];
  for(let j=0;j<32;j++){const id=box().getUint16(536+j*2,true);if(!id)break;evos.push(id)}
  controls=renderEvolveUI(m,mDet,evos,points);
 }
 const tabList=canNature?['Swap','Train','Move','Item','Nature','Evolve']:canTrain?['Swap','Train','Move','Item','Evolve']:canItem?['Swap','Train','Move','Item']:['Swap','Train','Move'];
 const tabLabel=l=>l==='Evolve'&&isNFE(m.name)?'Evolve ★':l;
 const nextBoss=bosses[expanded(activeBuild)?(b.getUint8(22)+1)%bosses.length:1-b.getUint8(22)];
 const nextLbl='Heal & face '+nextBoss+(canTrain&&points?' (bank '+points+' BP)':'');
 const sheet=media('audio.json');
 const availTracks=SHOP_TRACKS.filter(([k])=>k==='off'||sheet?.shopTracks?.[k]||sheet?.roomTracks?.[k]);
 const curTrack=shopTrackKey();
 const trackPick=availTracks.length>1?'<label class="shopMusic" title="Shop music"><span>♪</span><select id="shopTrack" aria-label="Shop music">'+availTracks.map(([k,lbl])=>'<option value="'+k+'"'+(k===curTrack?' selected':'')+'>'+lbl+'</option>').join('')+'</select></label>':'';
 const hub=hasHall(activeBuild);
 const lens=hub&&mode==='item'?'<button class="lensBuy" data-shop="lens" '+(b.getUint8(3290)||points<5?'disabled':'')+'>'+lensIcon+'<span>Oracle Lens · '+(b.getUint8(3290)?'Owned':'5 BP')+'<small>Reveal the enemy action and first damage roll 3 times per battle for this run.</small></span></button>':'';
 const back=hub?button('back','Back to hall'):'';
 $('shop').innerHTML='<div class="shopHead"><div class="shopTitle">'+(hub?back:'<h2>Victory</h2>')+''+bpBadge(points)+'</div>'+trackPick+'</div>'+lens+grid(0,'m',member)+monCard(m,mDet,true)+(points?'<div class="tabs">'+tabList.map(label=>button('tab'+label.toLowerCase(),tabLabel(label),mode===label.toLowerCase())).join('')+'</div>'+controls:'')+(hub?back:'<button class="primary wide" data-shop="next">'+nextLbl+'</button>');
 const st=$('shopTrack');
 if(st)st.onchange=()=>{localStorage.frontierShopTrack=st.value;theme(0,'shop')};
 if(points&&mode==='train'&&canTrain)bindTrainEvents(m,mDet);
 if(points&&mode==='move')bindMoveEvents(m);
 const ip=$('itemPick');
 if(ip)ip.onchange=()=>{const d=$('itemDesc');if(d)d.textContent=dex.items?.[+ip.value]?.text||''};
}
$('shop').onclick=async e=>{
 const btn=e.target.closest?.('[data-shop]');if(!btn)return;
 const a=btn.dataset.shop;if(!a||busy)return;
 if(phase===3){
  if(a==='revive'){await send(15);return}
  if(a==='endrun'){
   const foeName=bosses[box().getUint8(22)]||'Opponent',r=box().getUint16(20,true);
   await clearRun();
   stop(true).then(()=>{applySeed(randSeed(),true);say('Frontier run ended on Round '+r+' vs '+foeName+'.')});
  }
  return;
 }
 if(phase!==2)return;
 const canTrain=typeof hasCustomTrain==='function'&&hasCustomTrain(activeBuild);
 if(/^m\d$/.test(a)){member=+a[1];trainDraft=null;evoChoice=0;naturePick=-1;moveState={slot:0,pick:0,q:'',cat:'All',stab:false,sort:'popular',list:[]}}
 else if(/^o\d$/.test(a))offer=+a[1];
 else if(a.startsWith('tab'))mode=a.slice(3);
 else if(a.startsWith('evopick:')){evoChoice=+a.slice(8)}
 else if(a.startsWith('natpick:')){naturePick=+a.slice(8)}
 else if(a==='back'){if(await send(20))poll();return}
 else if(a==='lens')await send(18);
 else if(a==='next'){if(canTrain||!box().getUint8(24)||confirm('Leave unused BP behind?'))await send(5);return}
 else if(a==='swap'){await send(1,offer);trainDraft=null;evoChoice=0;naturePick=-1;moveState={slot:0,pick:0,q:'',cat:'All',stab:false,sort:'popular',list:[]}}
 else if(a==='roll')await send(2);
 else if(a==='train')await send(3,...$('train').value.split(',').map(Number));
 else if(a==='setstats'&&trainDraft){
  const bv=box();
  for(let j=0;j<6;j++){bv.setUint16(536+2*j,trainDraft.evs[j],true);bv.setUint16(536+2*(6+j),trainDraft.ivs[j],true)}
  if(await send(12))trainDraft=null;
 }
 else if(a==='setnature'&&naturePick>=0&&naturePick<25){if(await send(16,naturePick)){trainDraft=null;naturePick=-1}}
 else if(a==='evolve'&&evoChoice){if(await send(13,0,evoChoice)){trainDraft=null;evoChoice=0;naturePick=-1;moveState={slot:0,pick:0,q:'',cat:'All',stab:false,sort:'popular',list:[]}}}
 else if(a==='teach'&&moveState.pick){if(await send(4,moveState.slot,moveState.pick))moveState.pick=0}
 else if(a==='equip')await send(11,0,+$('itemPick').value);
 rewards();
};

if(window.AudioContext)window.AudioContext=class extends window.AudioContext{
 constructor(...args){super(...args);this.output=this.createGain();this.output.connect(super.destination);contexts.push(this);sound()}
 get destination(){return this.output??super.destination}
};


import {teamPanel,arenaPanel} from './panel.js';
$('fight').onclick=()=>{
 if(phase===6&&!busy&&!closing&&box().getUint8(23)===6){box().setUint8(25,8);saver?.changed()}
};
async function swapSlot(from,to){
 if(busy||phase!==6||from===to)return;
 busy=true;$('match').inert=true;
 try{
  const b=box();b.setUint8(26,from);b.setUint8(27,to);b.setUint8(25,9);
  for(let n=0;n<80&&box().getUint8(25);n++)await new Promise(r=>setTimeout(r,20));
  if(!box().getUint8(25)){arenaSel={...arenaSel,chosen:to,swap:false};renderArena(dock);await saver?.flush()}
 }finally{busy=false;$('match').inert=false}
}
async function scoutFoe(){
 if(busy||phase!==6||closing||!emu||!hasArenaScout(activeBuild))return;
 busy=true;$('match').inert=true;
 try{
  const b=box();b.setUint8(25,17);
  for(let n=0;n<80&&box().getUint8(25);n++)await new Promise(r=>setTimeout(r,20));
  if(!box().getUint8(25)){renderArena(dock);await saver?.flush()}
 }finally{busy=false;$('match').inert=false}
}
function renderArena(isDock){
 if(!emu||![6,7].includes(phase)||closing)return;
 arenaPanel({dock:isDock,state:arenaSel,box,readSlot,names,moveName,dex,rule,v2,canReorder:phase===6,canScout:hasArenaScout(activeBuild)&&!!saver,onSwap:swapSlot,onScout:scoutFoe});
}
function lineup(){renderArena(false)}
$('team').onclick=()=>inspectTeam(false);
async function inspectTeam(auto){
 if(auto!==dock||reading)return;
 if(phase===6&&!starting&&!closing)return renderArena(auto);
 if(!emu||phase!==1||box().getUint8(25)||closing||starting)return;
 reading=true;lastRead=Date.now();
 try{
 box().setUint8(25,7);
 for(let n=0;n<60;n++){
  await new Promise(r=>setTimeout(r,20));
  if(!emu||phase!==1)return;
  if(!box().getUint8(25)){
   if(auto){
    const u8=heap(),off=ram;
    const hash=(h,s,n)=>{for(let i=off+s,e=i+n;i<e;i++){h^=u8[i];h=Math.imul(h,16777619)}return h};
    let h=2166136261;
    h=hash(h,32,504);h=hash(h,2584,290);h=hash(h,2874,1);h=hash(h,2876,2);h=hash(h,2879,latest(activeBuild)?155:1);
    const signature=String(h>>>0);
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
 picker.hidden=false;picker.replaceChildren();
 const groups=new Map();
 [{name:'Red',region:'Kanto'},{name:'Cynthia',region:'Sinnoh'},...roster].forEach(({name,region},i)=>{
  if(!groups.has(region)){const group=document.createElement('optgroup');group.label=region;groups.set(region,group);picker.append(group)}
  groups.get(region).append(new Option(name,i));
 });
 for(const [region,group] of groups)group.label=region+' ('+group.children.length+')';
 picker.onchange=()=>choose(+picker.value);
 applySeed(randSeed(),true);await menu();
 if(typeof requestIdleCallback==='function')requestIdleCallback(warmBoot,{timeout:600});
 else setTimeout(warmBoot,120);
});
