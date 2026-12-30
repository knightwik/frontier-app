import {estimate,megaInfo} from './vendor/estimate.js';
function portrait(m,dex){
 const src=dex.species?.[m.id]?.art?.[+!!m.shiny];
 const item=dex.items?.[m.itemId];
 if(!src)return '';
 const badge=item?.icon?'<img class="held" alt="'+item.name+'" title="'+item.name+'" src="data:image/png;base64,'+item.icon+'">':'';
 return '<span class="portrait"><img alt="" src="data:image/png;base64,'+src+'">'+badge+'</span>';
}
const TYPES='- Normal Fighting Flying Poison Ground Rock Bug Ghost Steel Unknown Fire Water Grass Electric Psychic Ice Dragon Dark Fairy Stellar'.split(' ');
const TYPE_COLORS={Normal:'168,167,122',Fire:'238,129,48',Water:'99,144,240',Electric:'247,208,44',Grass:'122,199,76',Ice:'150,217,214',Fighting:'194,46,40',Poison:'163,62,161',Ground:'226,191,101',Flying:'169,143,243',Psychic:'249,85,135',Bug:'166,185,26',Rock:'182,161,54',Ghost:'129,98,172',Dragon:'124,82,252',Dark:'146,116,96',Steel:'183,183,206',Fairy:'214,133,173',Stellar:'112,214,232'};
const NATURES='Hardy Lonely Brave Adamant Naughty Bold Docile Relaxed Impish Lax Timid Hasty Serious Jolly Naive Modest Mild Quiet Bashful Rash Calm Gentle Sassy Careful Quirky'.split(' ');
const NAT_UP=[-1,1,1,1,1,2,-1,2,2,2,3,3,3,3,3,4,4,4,4,4,5,5,5,5,5];
const NAT_DN=[-1,2,3,4,5,1,-1,3,4,5,1,2,-1,4,5,1,2,3,-1,5,1,2,3,4,-1];
const SHINY_SVG='<svg viewBox="0 0 22 22" fill="none" shape-rendering="crispEdges"><path fill="#f5cf59" d="M7 4h2v4h4v2H9v4H7v-4H3V8h4z"/><path fill="#fff3bb" d="M7 7h2v1h1v2H9v1H7v-1H6V8h1zM17 1h2v3h3v2h-3v3h-2V6h-3V4h3zM18 14h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/></svg>';
const shinyCorner=m=>m.shiny?'<span class="shiny-mark" title="Shiny" aria-hidden="true">'+SHINY_SVG+'</span>':'';
const shinyTag=m=>m.shiny?'<span class="shiny-inline" title="Shiny" aria-label="Shiny">'+SHINY_SVG+'</span>':'';
const hpBar=(m,compact=false)=>{
 const raw=m.max?Math.max(0,Math.min(100,100*m.hp/m.max)):0;
 const pct=m.max?Math.ceil(raw):0;
 const zone=raw>50?'hi':raw>20?'mid':'lo';
 const label=compact?pct+'%':pct+'% · '+m.hp+'/'+m.max;
 return '<span class="hpbar'+(compact?' mini':'')+' '+zone+'"><i style="width:'+raw.toFixed(1)+'%"></i><span>'+label+'</span></span>';
};
const monInfoDropdown=(m,natName,statRows,statHeader)=>{
 const abDesc=m.abilityData?.text||'No description available.';
 const itemIcon=m.itemData?.icon?'<img class="ddItemIco" alt="" src="data:image/png;base64,'+m.itemData.icon+'">':'';
 const itemBlock=m.item
  ?'<div class="ddEntry">'+itemIcon+'<div><b>'+m.item+':</b> '+(m.itemData?.text||'No description available.')+'</div></div>'
  :'<div class="ddEntry ddEmpty"><div><b>Item:</b> None</div></div>';
 return '<details class="monDrop"><summary>'+m.ability+' · '+(m.item||'No item')+'</summary>'+
  '<div class="ddBody">'+
   '<div class="ddEntry"><div><b>'+m.ability+':</b> '+abDesc+'</div></div>'+
   itemBlock+
   '<div class="ddStats"><small>Lv. 100 · '+natName+' · '+statHeader+'</small><div class="ddStatGrid">'+statRows+'</div></div>'+
  '</div></details>';
};
const isMegaName=n=>/\bMega(?:\s+[XYZ])?$|(?:-Mega(?:-[XYZ])?)$/i.test(n);
const koFmt=x=>x>0&&x<.005?'<1%':x<1&&x>.995?'>99%':Math.round(100*x)+'%';
const intimImmune=new Set(['Clear Body','White Smoke','Full Metal Body','Hyper Cutter','Inner Focus','Oblivious','Own Tempo','Scrappy']);
const cloneMon=m=>({...m,boost:[...m.boost]});
function applyIntimidate(src,dst){
 const triggers=src.hp&&src.ability==='Intimidate'&&(!src.active||(src.megaPreview&&!src.hadIntimidate));
 if(!triggers||dst.sub||dst.item==='Clear Amulet'||intimImmune.has(dst.ability))return;
 if(dst.ability==='Guard Dog'||dst.ability==='Contrary'){
  dst.boost[0]=Math.min(6,dst.boost[0]+1);dst.intimidated=true;return;
 }
 if(dst.ability==='Mirror Armor'){
  if(!intimImmune.has(src.ability)&&src.item!=='Clear Amulet')src.boost[0]=Math.max(-6,src.boost[0]-1);
  dst.intimidated=true;return;
 }
 if(dst.boost[0]>-6){
  dst.boost[0]=Math.max(-6,dst.boost[0]-1);
  if(dst.ability==='Defiant')dst.boost[0]=Math.min(6,dst.boost[0]+2);
  if(dst.ability==='Competitive')dst.boost[3]=Math.min(6,dst.boost[3]+2);
  if(dst.ability==='Rattled'||dst.item==='Adrenaline Orb')dst.boost[2]=Math.min(6,dst.boost[2]+1);
  dst.intimidated=true;
 }
}
function pairFor(p0,q0){
 const p=cloneMon(p0),q=cloneMon(q0);
 applyIntimidate(p,q);
 applyIntimidate(q,p);
 return [p,q];
}
function calcStat(base,iv,ev,i,nat){
 if(base==null)return null;
 if(i===0)return base===1?1:Math.floor(2*base+iv+Math.floor(ev/4))+110;
 let v=Math.floor(2*base+iv+Math.floor(ev/4))+5;
 if(NAT_UP[nat]===i&&NAT_DN[nat]!==i)v=Math.floor(v*1.1);
 else if(NAT_DN[nat]===i&&NAT_UP[nat]!==i)v=Math.floor(v*.9);
 return v;
}
function applySpeedMult(m,baseSpe,dex){
 let mult=(m.screen&16?2:1)*(m.item==='Choice Scarf'?1.5:1);
 if(m.status&64&&m.ability!=='Quick Feet')mult*=.5;
 if(m.status&&m.ability==='Quick Feet')mult*=1.5;
 if((m.ability==='Swift Swim'&&m.weather?.includes('Rain'))||(m.ability==='Chlorophyll'&&m.weather?.includes('Sun'))||(m.ability==='Sand Rush'&&m.weather==='Sand')||(m.ability==='Slush Rush'&&['Snow','Hail'].includes(m.weather))||(m.ability==='Surge Surfer'&&m.terrain==='Electric'))mult*=2;
 if(!m.active&&m.flags&4&&m.item!=='Heavy-Duty Boots'&&m.ability!=='Levitate'&&!(m.typesOverride||dex.species?.[m.id]?.types)?.includes('Flying'))mult*=2/3;
 return Math.floor(baseSpe*mult);
}
const abilityMapCache=new WeakMap();
function abilityByName(dex,name){
 if(!dex?.abilities||!name)return undefined;
 let map=abilityMapCache.get(dex);
 if(!map){
  map=new Map();
  for(const a of Object.values(dex.abilities))if(a?.name)map.set(a.name,a);
  abilityMapCache.set(dex,map);
 }
 return map.get(name);
}
function applyMegaTo(src,foeRef,dex){
 const mega=megaInfo(src.name,src.item);
 if(!mega)return null;
 const m=cloneMon(src);
 m.hadIntimidate=m.ability==='Intimidate';
 m.name=mega.name;m.megaPreview=true;m.typesOverride=mega.types;m.statsOverride=mega.stats;
 if(mega.ability){m.ability=mega.ability;m.abilityData=abilityByName(dex,m.ability)}
 const rawSpe=Math.floor(2*mega.stats.spe+m.iv[3]+Math.floor(m.ev[3]/4))+5;
 const natSpe=[10,11,13,14].includes(m.nature)?Math.floor(rawSpe*1.1):[2,7,17,22].includes(m.nature)?Math.floor(rawSpe*.9):rawSpe;
 const st=m.boost[2];
 const stagedSpe=st>=0?Math.floor(natSpe*(2+st)/2):Math.floor(natSpe*2/(2-st));
 const wMap={Drought:'Sun',Drizzle:'Rain','Sand Stream':'Sand','Snow Warning':'Snow'};
 if(wMap[m.ability]){m.weather=wMap[m.ability];if(foeRef)foeRef.weather=wMap[m.ability]}
 m.speed=applySpeedMult(m,stagedSpe,dex);
 return m;
}
function buildMoveRow(p,q,id,i,{b,dex,moveName,v2,v3,v4,crit,normal=false,prebattle=false,badgeOnly=false}){
 const meta=dex.moves?.[id]||{};
 const delayed=['Future Sight','Doom Desire'].includes(moveName(id));
 const canFlag=!delayed&&(prebattle||p.pp[i])&&(meta.priority??0)>=0;
 if(badgeOnly&&(!canFlag||meta.category==='Status'))return {content:'',ko:0,koNoCrit:0};
 let name=moveName(id),bp=meta.power,display=name,moveType=meta.type;
 if(v2&&['Return','Frustration'].includes(name))bp=Math.max(1,Math.floor((name==='Return'?p.friend:255-p.friend)*.4));
 if(name==='Hidden Power'){
  const type=TYPES.slice(2).filter(t=>t!=='Unknown')[Math.floor(p.iv.reduce((s,v,j)=>s+((v&1)<<j),0)*15/63)];
  moveType=type;
  name+=' '+type;if(!badgeOnly)display='Hidden Power <span style="color:#'+['f08c83','c0b0ff','dd96ef','e4c67a','ccb276','c8db67','bda3ff','bac9df','ff9763','84beff','9ee984','ffe378','ff96c9','9eeafa','aa94ff','c8b9af'][TYPES.slice(2).filter(t=>t!=='Unknown').indexOf(type)]+'">('+type+')</span>';
 }
 if(name==='Eruption'||name==='Water Spout'||name==='Dragon Energy')bp=Math.max(1,Math.floor(150*p.hp/p.max));
 if(name==='Crush Grip'||name==='Wring Out'||name==='Hard Press')bp=Math.max(1,Math.floor((name==='Hard Press'?100:120)*q.hp/q.max));
 if(name==='Gyro Ball')bp=Math.min(150,1+Math.floor(25*q.speed/Math.max(1,p.speed)));
 if(name==='Stored Power'||name==='Power Trip')bp=20+20*[...p.boost,p.acc,p.evasion].reduce((v,n)=>v+Math.max(n,0),0);
 if(name==='Electro Ball')bp=[40,60,80,120,150][Math.min(4,Math.floor(p.speed/Math.max(1,q.speed)))];
 const extra=badgeOnly?{badgeOnly:true}:{};
 const offset=2960+24*p.side+6*i;
 const native=!prebattle&&v3&&p.active&&q.active&&!p.megaPreview&&!q.megaPreview&&!p.intimidated&&!q.intimidated&&(!crit||normal);
 const max=native?b.getUint16(offset+2,true):0;
 const nativeAcc=native?b.getUint16(offset+4,true):0;
 const rolls=!prebattle&&v4&&max?Array.from({length:16},(_,r)=>b.getUint16(3034+32*(4*p.side+i)+2*r,true)):null;
 const result=q.entry>=q.hp&&q.hp?'Faints on entry':p.entry>=p.hp&&p.hp?'Faints on entry':estimate({...p,hp:Math.max(0,p.hp-p.entry),nativeAcc,rolls,accuracy:meta.acc,bp:['Return','Frustration'].includes(name)?bp:undefined},{...q,hp:Math.max(0,q.hp-q.entry)},name,normal?false:crit,extra);
 if(badgeOnly)return {content:'',ko:Math.min(extra.conditional?.99:1,extra.ko||0),koNoCrit:Math.min(extra.conditional?.99:1,extra.koNoCrit||0)};
 const hit=meta.acc===true?'Always hits':meta.acc?meta.acc+'% accuracy':'';
 const detail=[meta.type,meta.category,bp?'Power '+bp:meta.category==='Status'?'':'Variable power',hit,meta.priority?'Priority '+meta.priority:''].filter(Boolean).join(' · ');
 const ref=max?'<p>Engine estimate '+(100*b.getUint16(offset,true)/q.max).toFixed(1)+'–'+(100*max/q.max).toFixed(1)+'%</p>':'';
 const statusMove=meta.category==='Status';
 const chance=extra.hit||(nativeAcc>0&&nativeAcc<=100?nativeAcc+'%':null)||((meta.acc===true?100:meta.acc||0)+'%');
 const pp=prebattle?'':p.pp[i]+'/'+p.total[i]+' PP · ';
 const tc=TYPE_COLORS[moveType]||'140,132,168';
 const rangeText=extra.range&&extra.range!==extra.avg?extra.range:(!statusMove&&!extra.avg&&result!=='—'?result:'');
 const koProb=extra.ko||0;
 const koText=extra.avg&&!statusMove?(extra.survive?'0% KO ('+extra.survive+')':koFmt(koProb)+' KO'):(statusMove?(moveType||''):'');
 const koCls='ko'+(extra.avg&&!statusMove?(koProb>=.999999?' sure':koProb>0||extra.survive?' maybe':''):'');
 const content='<details class="attack" style="--tc:'+tc+'"><summary><span class="attackName">'+display+'</span><span class="hit">'+chance+' hit</span><strong class="avg">'+(extra.avg||(statusMove?'Status':'—'))+'</strong><span class="'+koCls+'">'+koText+'</span>'+(rangeText?'<span class="range">'+rangeText+'</span>':'')+'</summary><small>'+pp+detail+'</small>'+ref+'<p>'+(meta.text||'')+'</p>'+(extra.odds?'<p>'+extra.odds+'</p><p>'+extra.effect+'</p><details><summary>Damage rolls</summary>'+extra.rolls+'</details>':'')+'</details>';
 return {content,ko:canFlag?Math.min(extra.conditional?.99:1,extra.ko||0):0,koNoCrit:canFlag?Math.min(extra.conditional?.99:1,extra.koNoCrit||0):0};
}
const $=id=>document.getElementById(id);
export function arenaPanel({dock,state,box,readSlot,names,moveName,dex,rule,v2,canReorder=true,canScout=false,onSwap,onScout}){
 const dialog=document.querySelector('dialog'),panel=document.getElementById('match'),b=box();
 const art=m=>portrait(m,dex);
 const scouted=Boolean(canScout&&b.getUint8(2883));
 const readArenaMon=i=>{
  const m=readSlot(i<6?i:i+6),a=2584+i*24,j=32+(i<6?i:i+6)*28;
  const abilityId=b.getUint16(a,true),abilityData=dex.abilities?.[abilityId],itemData=dex.items?.[m.itemId];
  const nature=b.getUint8(a+8),shiny=!!b.getUint8(a+9);
  const bs=dex.species?.[m.id]?.stats;
  const item=itemData?.name||m.item;
  const rawSpe=b.getUint16(a+2,true)||calcStat(bs?.spe,m.iv[3],m.ev[3],3,nature)||0;
  const speed=applySpeedMult({item,ability:abilityData?.name||names.abilities[abilityId]||'',status:0,screen:0,flags:0,active:false},rawSpe,dex);
  const tera=v2?TYPES[b.getUint8(2892+5*i+1)]:'';
  const friend=v2?b.getUint8(2892+5*i):255;
  return {...m,side:+(i>=6),active:false,entry:0,flags:0,seeded:false,sub:0,weather:undefined,terrain:undefined,friend,tera,gimmick:0,acc:0,evasion:0,screen:0,abilityData,itemData,item,ability:abilityData?.name||names.abilities[abilityId]||'',nature,shiny,speed,status:0,boost:[0,0,0,0,0],pp:[1,1,1,1],total:[1,1,1,1],hp:b.getUint16(j+2,true),max:b.getUint16(j+4,true)};
 };
 const team=Array.from({length:scouted?12:6},(_,i)=>readArenaMon(i));
 if(!team[0].max)return;
 state.chosen=Math.max(0,Math.min(5,state.chosen||0));
 state.swap=Boolean(state.swap&&canReorder);
 if(scouted){
  if(state.theirs==null||state.theirs<6||state.theirs>11||!team[state.theirs]?.max)state.theirs=6;
  if(state.foeMega===undefined)state.foeMega=true;
  if(state.crit===undefined)state.crit=false;
 }
 const statGrid=(m)=>m.ev.map((v,i)=>{
  const key=['hp','atk','def','spe','spa','spd'][i],base=(m.statsOverride||dex.species?.[m.id]?.stats)?.[key];
  const val=calcStat(base,m.iv[i],v,i,m.nature);
  return '<span><b>'+['HP','Atk','Def','Spe','SpA','SpD'][i]+'</b> '+(val!=null?val+' · ':'')+(base??'–')+'/'+v+'/'+m.iv[i]+'</span>';
 }).join('');
 function moveCard(m,id){
  const meta=dex.moves?.[id]||{};
  let name=moveName(id),display=name,moveType=meta.type;
  if(name==='Hidden Power'){
   const type=TYPES.slice(2).filter(t=>t!=='Unknown')[Math.floor(m.iv.reduce((s,v,j)=>s+((v&1)<<j),0)*15/63)];
   moveType=type;
   display='Hidden Power ('+type+')';
  }
  const statusMove=meta.category==='Status';
  const tc=TYPE_COLORS[moveType]||'140,132,168';
  const acc=meta.acc===true?'100% hit':meta.acc?meta.acc+'% hit':'—';
  const mainVal=statusMove?'Status':meta.power?meta.power+' BP':'Variable';
  const catLabel=[meta.category||'',meta.priority?(meta.priority>0?'+'+meta.priority:meta.priority)+' prio':''].filter(Boolean).join(' · ');
  const detail=[moveType,meta.category,meta.power?'Power '+meta.power:statusMove?'':'Variable power',meta.acc===true?'Always hits':meta.acc?meta.acc+'% accuracy':'',meta.priority?'Priority '+meta.priority:''].filter(Boolean).join(' · ');
  return '<details class="attack" style="--tc:'+tc+'"><summary><span class="attackName">'+display+'</span><span class="hit">'+acc+'</span><strong class="avg">'+mainVal+'</strong><span class="ko">'+catLabel+'</span><span class="range">'+(moveType||'')+'</span></summary><small>'+detail+'</small><p>'+(meta.text||'No additional effect.')+'</p></details>';
 }
 if(scouted){
  const foeCanMega=f=>rule===1&&!f.megaPreview&&!isMegaName(f.name)&&!!megaInfo(f.name,f.item);
  const foeMegaCount=team.slice(6).filter(x=>x.max&&foeCanMega(x)).length;
  const effectiveFoe=(f0,allyRef)=>{
   const simMega=foeMegaCount===1?true:state.foeMega;
   if(simMega&&foeCanMega(f0)){const mf=applyMegaTo(f0,allyRef,dex);if(mf)return mf}
   return cloneMon(f0);
  };
  const pairWithFoe=(p0,f0)=>{const p=cloneMon(p0);const q=effectiveFoe(f0,p);return pairFor(p,q)};
  const row=(p,q,id,i,normal=false,badgeOnly=false)=>buildMoveRow(p,q,id,i,{b,dex,moveName,v2,v3:false,v4:false,crit:state.crit,normal,prebattle:true,badgeOnly});
  const badgeCache=new Map();
  const getBadges=()=>{
   const k=state.theirs+':'+(foeMegaCount===1?1:+state.foeMega);
   let arr=badgeCache.get(k);
   if(!arr){arr=team.slice(0,6).map(m=>koBadge(m));badgeCache.set(k,arr)}
   return arr;
  };
  const koBadge=m0=>{
   const [m,foe]=pairWithFoe(m0,team[state.theirs]);
   const cmp=(a,b)=>a===b?0:a>b?1:-1;
   const baseCmp=cmp(m.speed,foe.speed);
   const baseSpd=baseCmp===0?{cls:'tie',text:'= Tie',tip:'Speed tie ('+m.speed+' vs '+foe.speed+')'}:baseCmp<0?{cls:'slow',text:'▼ Slow',tip:'Slower ('+m.speed+' vs '+foe.speed+')'}:{cls:'fast',text:'▲ Fast',tip:'Faster ('+m.speed+' vs '+foe.speed+')'};
   const baseRows=m.moves.filter(Boolean).map((id,i)=>row(m,foe,id,i,true,true));
   const baseBest=Math.max(0,...baseRows.map(r=>r.ko)),baseNoCrit=Math.max(0,...baseRows.map(r=>r.koNoCrit));
   let megaBest=0,megaNoCrit=0,megaSpd=null;
   if(rule===1&&!m0.megaPreview){
    const mCopy=cloneMon(m0),foeCopy=effectiveFoe(team[state.theirs],mCopy),mMega=applyMegaTo(mCopy,foeCopy,dex);
    if(mMega){
     const [mp,fq]=pairFor(mMega,foeCopy);
     const megaRows=mp.moves.filter(Boolean).map((id,i)=>row(mp,fq,id,i,true,true));
     megaBest=Math.max(0,...megaRows.map(r=>r.ko));megaNoCrit=Math.max(0,...megaRows.map(r=>r.koNoCrit));
     const megaCmp=cmp(mp.speed,fq.speed);
     if(baseCmp<1&&megaCmp===1)megaSpd={cls:'mfast',text:'▲ M·Fast',tip:'Faster after Mega Evolution ('+mp.speed+' vs '+fq.speed+')'};
     else if(baseCmp<0&&megaCmp===0)megaSpd={cls:'mtie',text:'= M·Tie',tip:'Speed tie after Mega Evolution ('+mp.speed+' vs '+fq.speed+')'};
    }
   }
   const basePossible=baseNoCrit>0||baseBest>=.10,megaPossible=megaNoCrit>0||megaBest>=.10;
   if(baseBest>=.999999)return {spd:baseSpd,badge:{cls:'sure',text:'KO',tip:'Guaranteed KO'},note:''};
   if(megaBest>=.999999)return {spd:megaSpd||baseSpd,badge:{cls:'sure mega',text:'M·KO',tip:megaSpd?'Faster & guaranteed KO after Mega Evolution':'Guaranteed KO only after Mega Evolution'},note:megaSpd?'Faster & KO after Mega':'KO after Mega'};
   if(basePossible)return {spd:baseSpd,badge:{cls:'',text:'KO?',tip:'Possible KO ('+koFmt(baseBest)+')'},note:''};
   if(megaPossible)return {spd:megaSpd||baseSpd,badge:{cls:'mega',text:'M·KO?',tip:(megaSpd?'Faster & possible':'Possible')+' KO only after Mega Evolution ('+koFmt(megaBest)+')'},note:(megaSpd?'Faster & KO only after Mega (':'KO only after Mega (')+koFmt(megaBest)+')'};
   return {spd:baseSpd,badge:null,note:''};
  };
  const headInfo=(m,note='')=>'<div><div class="monHead"><b>'+shinyTag(m)+m.name+'</b>'+hpBar(m)+'</div><small>'+[(m.typesOverride||dex.species?.[m.id]?.types)?.join('/'),m.megaPreview?'Mega preview':'',note?'<span class="megaNote">'+note+'</span>':'',m.intimidated?'Intimidate':'',rule===3&&m.tera?'Tera '+m.tera:''].filter(Boolean).join(' · ')+'</small>'+monInfoDropdown(m,NATURES[m.nature]||'Hardy',statGrid(m),'Stat · Base/EV/IV')+'</div>';
  function drawScout(keepDealt=true,keepTaken=true){
   const cols=panel.querySelectorAll('.both .column');
   const openDealt=keepDealt&&cols[0]?[...cols[0].querySelectorAll('details')].map(d=>d.open):[];
   const openTaken=keepTaken&&cols[1]?[...cols[1].querySelectorAll('details')].map(d=>d.open):[];
   const [a,o]=pairWithFoe(team[state.chosen],team[state.theirs]);
   const showFoeMegaToggle=foeMegaCount>1&&foeCanMega(team[state.theirs]);
   const badgesArr=getBadges();
   const mineBadge=badgesArr[state.chosen];
   const foes=team.slice(6).map((m,i)=>({m,idx:i+6})).filter(x=>x.m.max);
   const foeMegaBtn=showFoeMegaToggle?'<button id="foeMega" class="foeMega" aria-pressed="'+state.foeMega+'">Foe Mega</button>':'';
   panel.classList.add('hasFoes');panel.classList.remove('preOnly');
   panel.innerHTML='<div class="grid roster mineRoster">'+team.slice(0,6).map((x,i)=>{
     const r=badgesArr[i];
     const badges=(i===0?'<span class="strike sure">Lead</span>':'')+(r.spd?'<span class="spd '+r.spd.cls+'" title="'+r.spd.tip+'">'+r.spd.text+'</span>':'')+(r.badge?'<span class="strike '+r.badge.cls+'" title="'+r.badge.tip+'">'+r.badge.text+'</span>':'');
     return '<button class="'+(i===0?'lead':'')+'" data-slot="'+i+'" aria-pressed="'+(i===state.chosen)+'">'+shinyCorner(x)+art(x)+'<span class="rmeta"><span class="rname">'+x.name+'</span>'+hpBar(x,true)+'<span class="rstat">'+badges+'</span></span></button>';
    }).join('')+'</div>'+
    '<div class="grid roster foes">'+foes.map(({m,idx})=>{
     const disp=foeCanMega(m)&&(foeMegaCount===1||state.foeMega)?megaInfo(m.name,m.item)?.name||m.name:m.name;
     return '<button data-theirs="'+idx+'" aria-pressed="'+(idx===state.theirs)+'">'+shinyCorner(m)+art(m)+'<span class="rmeta"><span class="rname">'+disp+'</span>'+hpBar(m,true)+'</span></button>';
    }).join('')+'</div>'+
    '<div class="matchBody">'+
     '<div class="target arenaAct"><button id="leadBtn" '+(state.chosen===0||!canReorder?'disabled':'')+'>Make lead</button><button id="swapBtn" aria-pressed="'+state.swap+'" '+(!canReorder?'disabled':'')+'>'+(state.swap?'Cancel swap':'Swap')+'</button><span class="scoutTag" title="BP earned for winning this round is halved (⌊BP/2⌋)">Scouted · ½ BP</span></div>'+
     (state.swap?'<small class="field swapHint">Select a teammate to swap with '+team[state.chosen].name+'</small>':'')+
     '<div class="target"><small class="field">Speed '+a.speed+' vs '+o.speed+'</small>'+foeMegaBtn+'<button id="crit" aria-pressed="'+state.crit+'">Crit</button></div>'+
     '<div class="both"><div class="column"><h3>Dealt'+(state.chosen===0?' (Lead)':'')+'</h3>'+headInfo(a,mineBadge.note)+a.moves.filter(Boolean).map((id,i)=>row(a,o,id,i).content).join('')+'</div>'+
      '<div class="column"><h3>Taken (Enemy)</h3>'+headInfo(o)+o.moves.filter(Boolean).map((id,i)=>row(o,a,id,i).content).join('')+'</div></div>'+
    '</div>';
   for(const el of panel.querySelectorAll('[data-slot]'))el.onclick=()=>{
    const target=+el.dataset.slot;
    if(state.swap&&canReorder){if(target!==state.chosen)onSwap(state.chosen,target);else{state.swap=false;drawScout(true,true)}return}
    const same=target===state.chosen;state.chosen=target;drawScout(same,true);
   };
   for(const el of panel.querySelectorAll('[data-theirs]'))el.onclick=()=>{
    const next=+el.dataset.theirs,same=next===state.theirs;state.theirs=next;drawScout(true,same);
   };
   panel.querySelector('#leadBtn').onclick=()=>{if(canReorder&&state.chosen)onSwap(state.chosen,0)};
   panel.querySelector('#swapBtn').onclick=()=>{if(!canReorder)return;state.swap=!state.swap;drawScout(true,true)};
   const fm=panel.querySelector('#foeMega');if(fm)fm.onclick=()=>{state.foeMega=!state.foeMega;drawScout(true,true)};
   panel.querySelector('#crit').onclick=()=>{state.crit=!state.crit;drawScout(true,true)};
   const newCols=panel.querySelectorAll('.both .column');
   if(newCols[0])newCols[0].querySelectorAll('details').forEach((el,i)=>el.open=!!openDealt[i]);
   if(newCols[1])newCols[1].querySelectorAll('details').forEach((el,i)=>el.open=!!openTaken[i]);
  }
  drawScout(true,true);
  if(dock)return;
  $('formation').hidden=true;panel.hidden=false;
  if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
  dialog.onclose=()=>{state.swap=false};
  dialog.onclick=e=>{if(e.target===dialog||e.target.id==='close')dialog.close()};
  return;
 }
 function draw(keepOpen=true){
  const opened=keepOpen?[...panel.querySelectorAll('details')].map(d=>d.open):[];
  const m=team[state.chosen];
  const headInfo='<div><div class="monHead"><b>'+shinyTag(m)+m.name+'</b>'+hpBar(m)+'</div><small>'+[dex.species?.[m.id]?.types?.join('/'),m.speed?'Speed '+m.speed:'',m.item==='Choice Scarf'?'Scarf':'',rule===3&&m.tera?'Tera '+m.tera:''].filter(Boolean).join(' · ')+'</small>'+monInfoDropdown(m,NATURES[m.nature]||'Hardy',statGrid(m),'Stat · Base/EV/IV')+'</div>';
  const scoutBtn=canScout&&canReorder?'<button id="scoutBtn" class="scoutBtn" title="Reveal full enemy team before battle (halves BP earned this round)">Scout enemy (½ BP)</button>':'';
  panel.classList.add('preOnly');panel.classList.remove('hasFoes');
  panel.innerHTML='<div class="grid roster mineRoster">'+team.map((x,i)=>'<button class="'+(i===0?'lead':'')+'" data-slot="'+i+'" aria-pressed="'+(i===state.chosen)+'">'+shinyCorner(x)+art(x)+'<span class="rmeta"><span class="rname">'+x.name+'</span>'+hpBar(x,true)+'<span class="rstat">'+(i===0?'<span class="strike sure">Lead</span>':(x.speed?'Spe '+x.speed:''))+'</span></span></button>').join('')+'</div>'+
   '<div class="matchBody">'+
    '<div class="target arenaAct"><button id="leadBtn" '+(state.chosen===0||!canReorder?'disabled':'')+'>Make lead</button><button id="swapBtn" aria-pressed="'+state.swap+'" '+(!canReorder?'disabled':'')+'>'+(state.swap?'Cancel swap':'Swap position')+'</button>'+scoutBtn+'</div>'+
    (state.swap?'<small class="field swapHint">Select a teammate above to swap with '+m.name+'</small>':'<small class="field">Pre-battle lineup · Lead: '+team[0].name+'</small>')+
    '<div class="prebattle"><div class="column"><h3>'+(state.chosen===0?'Lead':'Slot '+(state.chosen+1))+'</h3>'+headInfo+m.moves.filter(Boolean).map(id=>moveCard(m,id)).join('')+'</div></div>'+
   '</div>';
  for(const el of panel.querySelectorAll('[data-slot]'))el.onclick=()=>{
   const target=+el.dataset.slot;
   if(state.swap&&canReorder){if(target!==state.chosen)onSwap(state.chosen,target);else{state.swap=false;draw(true)}return}
   const changed=target!==state.chosen;
   state.chosen=target;draw(!changed);
  };
  panel.querySelector('#leadBtn').onclick=()=>{if(canReorder&&state.chosen)onSwap(state.chosen,0)};
  panel.querySelector('#swapBtn').onclick=()=>{if(!canReorder)return;state.swap=!state.swap;draw(true)};
  const sb=panel.querySelector('#scoutBtn');
  if(sb)sb.onclick=()=>{
   if(onScout&&confirm('Reveal full enemy team info (moves, items, abilities, stats & damage calcs) before battle?\n\nBP earned for winning this round will be halved (⌊BP/2⌋).'))onScout();
  };
  panel.querySelectorAll('details').forEach((el,i)=>el.open=!!opened[i]);
 }
 draw(true);if(dock)return;
 $('formation').hidden=true;panel.hidden=false;
 if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
 dialog.onclose=()=>{state.swap=false};
 dialog.onclick=e=>{if(e.target===dialog||e.target.id==='close')dialog.close()};
}
export function teamPanel({dock,selection,box,readSlot,pace,names,moveName,say,dex,v2,rule,v3,v4}){
 const dialog=document.querySelector('dialog'),panel=document.getElementById('match');
 const b=box();
 const weatherBits=v2?b.getUint16(2880,true):0;
 const weather=['','Rain','Heavy Rain','Rain','Sun','Harsh Sunshine','Sand','Hail','Snow','','Strong Winds'].find((n,i)=>weatherBits&(1<<i))||undefined;
 const terrain=v2?[undefined,'Grassy','Misty','Electric','Psychic'][b.getUint8(2879)]:undefined;
 const trick=v2&&b.getUint8(2882);
 const read=(i)=>{
  const m=readSlot(i<6?i:i+6),a=2584+i*24,j=32+(i<6?i:i+6)*28;
  const bytes=(k,n)=>Array.from({length:n},(_,x)=>b.getUint8(a+k+x));
  const ex=k=>v2?b.getUint8(2892+5*i+k):0;
  const abilityId=b.getUint16(a,true),abilityData=dex.abilities?.[abilityId],itemData=dex.items?.[m.itemId];
  const side=+(i>=6),active=i%6===b.getUint8(2872+side),entry=v3?b.getUint16(3008+i*2,true):0;
  const flags=v3?b.getUint8(3032+side):0;
  return {...m,side,active,entry,flags,seeded:active&&(flags&1),sub:v2&&i%6===b.getUint8(2872+(i>=6?1:0))?b.getUint8(2952+(i>=6?1:0)):0,weather,terrain,friend:ex(0),tera:TYPES[ex(1)],gimmick:ex(2),acc:v2?ex(3)-6:0,evasion:v2?ex(4)-6:0,screen:v2?b.getUint32(i<6?2884:2888,true):0,abilityData,itemData,item:itemData?.name||m.item,hp:b.getUint16(j+2,true),max:b.getUint16(j+4,true),ability:abilityData?.name||names.abilities[b.getUint16(a,true)],speed:b.getUint16(a+2,true),status:b.getUint32(a+4,true),nature:b.getUint8(a+8),shiny:b.getUint8(a+9),boost:bytes(10,5).map(v=>v>127?v-256:v),pp:bytes(16,4),total:bytes(20,4)};
 };
 const team=Array.from({length:12},(_,i)=>read(i));
 const current=b.getUint8(2872)%6,enemy=6+b.getUint8(2873)%6;
 const megaPending=v2&&b.getUint8(2874)===2&&b.getUint8(2876)===1&&!!b.getUint8(2877);
 if(megaPending&&team[current]?.hp){
  const m=team[current],mega=megaInfo(m.name,m.item);
  if(mega){
   m.hadIntimidate=m.ability==='Intimidate';
   m.name=mega.name;m.megaPreview=true;m.typesOverride=mega.types;m.statsOverride=mega.stats;
   if(mega.ability){m.ability=mega.ability;m.abilityData=abilityByName(dex,m.ability)}
   const rawSpe=Math.floor(2*mega.stats.spe+m.iv[3]+Math.floor(m.ev[3]/4))+5;
   const natSpe=[10,11,13,14].includes(m.nature)?Math.floor(rawSpe*1.1):[2,7,17,22].includes(m.nature)?Math.floor(rawSpe*.9):rawSpe;
   const st=m.boost[2];
   const stagedSpe=st>=0?Math.floor(natSpe*(2+st)/2):Math.floor(natSpe*2/(2-st));
   const wMap={Drought:'Sun',Drizzle:'Rain','Sand Stream':'Sand','Snow Warning':'Snow'};
   if(wMap[m.ability]){const nw=wMap[m.ability];for(const x of team)x.weather=nw}
   m.speed=applySpeedMult(m,stagedSpe,dex);
  }
 }
 for(const m of team)if(!m.active)m.speed=applySpeedMult(m,m.speed,dex);
 if(!team[0].max||!team[6].max)return dock?undefined:say('Wait until both teams enter battle.');
 const prevMine=selection.mine,prevTheirs=selection.theirs;
 if(selection.active!==current||selection.enemy!==enemy)Object.assign(selection,{active:current,enemy,mine:current,theirs:enemy});
 let {mine,theirs,crit=false,foeMega=true}=selection;
 const tag=m=>[...m.boost,m.acc,m.evasion].map((n,i)=>n?['Atk','Def','Spe','SpA','SpD','Acc','Eva'][i]+(n>0?'+':'')+n:'').filter(Boolean).join(' ');
 const art=m=>portrait(m,dex);
 const status=m=>['SLP','PSN','BRN','FRZ','PAR','TOX'].find((_,i)=>m.status&[7,8,16,32,64,128][i])||'';
 const statGrid=m=>m.ev.map((v,i)=>{
  const key=['hp','atk','def','spe','spa','spd'][i],base=(m.statsOverride||dex.species?.[m.id]?.stats)?.[key];
  return '<span><b>'+['HP','Atk','Def','Spe','SpA','SpD'][i]+'</b> '+(base??'–')+'/'+v+'/'+m.iv[i]+'</span>';
 }).join('');
 const info=(m,note='')=>'<div><div class="monHead"><b>'+shinyTag(m)+m.name+'</b>'+hpBar(m)+'</div><small>'+[(m.typesOverride||dex.species?.[m.id]?.types)?.join('/'),status(m),tag(m),m.megaPreview?'Mega preview':'',note?'<span class="megaNote">'+note+'</span>':'',m.intimidated?'Intimidate':'',m.seeded?'Leech Seed':'',m.active&&m.flags&2?'Confused':'',m.entry?'Entry −'+(100*m.entry/m.max).toFixed(1)+'%':'',m.sub?'Substitute':'',rule===3?'Tera '+m.tera:'',m.gimmick===4?'Dynamax':m.gimmick===5?'Terastallized':'',m.screen&1?'Reflect':'',m.screen&2?'Light Screen':'',m.screen&32?'Veil':'',m.screen&16?'Tailwind':''].filter(Boolean).join(' · ')+'</small>'+monInfoDropdown(m,NATURES[m.nature]||'Hardy',statGrid(m),'Base/EV/IV')+'</div>';
 const row=(p,q,id,i,normal=false,badgeOnly=false)=>buildMoveRow(p,q,id,i,{b,dex,moveName,v2,v3,v4,crit,normal,badgeOnly});
 const alreadyMega=team.slice(0,6).some(x=>!x.megaPreview&&(x.gimmick===1||isMegaName(x.name)));
 const foeAlreadyMega=team.slice(6).some(x=>!x.megaPreview&&(x.gimmick===1||isMegaName(x.name)));
 const foeCanMega=f=>rule===1&&!foeAlreadyMega&&!f.megaPreview&&f.gimmick!==1&&!isMegaName(f.name)&&!!megaInfo(f.name,f.item);
 const foeMegaCount=team.slice(6).filter(x=>x.max&&foeCanMega(x)).length;
 function effectiveFoe(f0,allyRef){
  const simMega=foeMegaCount===1?true:foeMega;
  if(simMega&&foeCanMega(f0)){const mf=applyMegaTo(f0,allyRef,dex);if(mf)return mf}
  return cloneMon(f0);
 }
 function pairWithFoe(p0,f0){const p=cloneMon(p0);const q=effectiveFoe(f0,p);return pairFor(p,q)}
 const badgeCache=new Map();
 function getBadges(){
  const k=theirs+':'+(foeMegaCount===1?1:+foeMega);
  let arr=badgeCache.get(k);
  if(!arr){arr=team.slice(0,6).map(m=>koBadge(m));badgeCache.set(k,arr)}
  return arr;
 }
 function koBadge(m0){
  if(!m0.hp||!team[theirs].hp)return {spd:null,badge:null,note:''};
  const [m,foe]=pairWithFoe(m0,team[theirs]);
  const cmp=(a,b)=>a===b?0:(a>b)===!!trick?-1:1;
  const baseCmp=cmp(m.speed,foe.speed);
  const baseSpd=baseCmp===0?{cls:'tie',text:'= Tie',tip:'Speed tie ('+m.speed+' vs '+foe.speed+')'}:baseCmp<0?{cls:'slow',text:'▼ Slow',tip:'Slower ('+m.speed+' vs '+foe.speed+')'}:{cls:'fast',text:'▲ Fast',tip:'Faster ('+m.speed+' vs '+foe.speed+')'};
  const baseRows=m.moves.map((id,i)=>row(m,foe,id,i,true,true));
  const baseBest=Math.max(0,...baseRows.map(r=>r.ko));
  const baseNoCrit=Math.max(0,...baseRows.map(r=>r.koNoCrit));
  let megaBest=0,megaNoCrit=0,megaSpd=null;
  if(rule===1&&!alreadyMega&&!m0.megaPreview){
   const mCopy=cloneMon(m0);
   const foeCopy=effectiveFoe(team[theirs],mCopy);
   const mMega=applyMegaTo(mCopy,foeCopy,dex);
   if(mMega){
    const [mp,fq]=pairFor(mMega,foeCopy);
    const megaRows=mp.moves.map((id,i)=>row(mp,fq,id,i,true,true));
    megaBest=Math.max(0,...megaRows.map(r=>r.ko));
    megaNoCrit=Math.max(0,...megaRows.map(r=>r.koNoCrit));
    const megaCmp=cmp(mp.speed,fq.speed);
    if(baseCmp<1&&megaCmp===1)megaSpd={cls:'mfast',text:'▲ M·Fast',tip:'Faster after Mega Evolution ('+mp.speed+' vs '+fq.speed+')'};
    else if(baseCmp<0&&megaCmp===0)megaSpd={cls:'mtie',text:'= M·Tie',tip:'Speed tie after Mega Evolution ('+mp.speed+' vs '+fq.speed+')'};
   }
  }
  const basePossible=baseNoCrit>0||baseBest>=.10;
  const megaPossible=megaNoCrit>0||megaBest>=.10;
  if(baseBest>=.999999)return {spd:baseSpd,badge:{cls:'sure',text:'KO',tip:'Guaranteed KO'},note:''};
  if(megaBest>=.999999)return {spd:megaSpd||baseSpd,badge:{cls:'sure mega',text:'M·KO',tip:megaSpd?'Faster & guaranteed KO after Mega Evolution':'Guaranteed KO only after Mega Evolution'},note:megaSpd?'Faster & KO after Mega':'KO after Mega'};
  if(basePossible)return {spd:baseSpd,badge:{cls:'',text:'KO?',tip:'Possible KO ('+koFmt(baseBest)+')'},note:''};
  if(megaPossible)return {spd:megaSpd||baseSpd,badge:{cls:'mega',text:'M·KO?',tip:(megaSpd?'Faster & possible':'Possible')+' KO only after Mega Evolution ('+koFmt(megaBest)+')'},note:(megaSpd?'Faster & KO only after Mega (':'KO only after Mega (')+koFmt(megaBest)+')'};
  return {spd:baseSpd,badge:null,note:''};
 }
 function draw(keepDealt=true,keepTaken=true){
  const [a,o]=pairWithFoe(team[mine],team[theirs]);
  const showFoeMegaToggle=foeMegaCount>1&&foeCanMega(team[theirs]);
  Object.assign(selection,{mine,theirs,crit,foeMega});
  const cols=panel.querySelectorAll('.both .column');
  const openDealt=keepDealt&&cols[0]?[...cols[0].querySelectorAll('details')].map(d=>d.open):[];
  const openTaken=keepTaken&&cols[1]?[...cols[1].querySelectorAll('details')].map(d=>d.open):[];
  const openKey=!!panel.querySelector('details.key')?.open;
  const badgesArr=getBadges();
  const mineBadge=badgesArr[mine];
  const speedHtml=r=>(r.spd?'<span class="spd '+r.spd.cls+'" title="'+r.spd.tip+'">'+r.spd.text+'</span>':'')+(r.badge?'<span class="strike '+r.badge.cls+'" title="'+r.badge.tip+'">'+r.badge.text+'</span>':'');
  const foes=team.slice(6).map((m,i)=>({m,idx:i+6})).filter(x=>x.m.max).sort((x,y)=>(y.m.hp>0)-(x.m.hp>0)||x.idx-y.idx);
  const column=(p,q,label,note='')=>'<div class="column"><h3>'+label+'</h3>'+info(p,note)+p.moves.map((id,i)=>row(p,q,id,i).content).join('')+'</div>';
  const foeMegaBtn=showFoeMegaToggle?'<button id="foeMega" class="foeMega" aria-pressed="'+foeMega+'" title="Simulate opponent Mega Evolution">Foe Mega</button>':'';
  const foeStrip='<div class="grid roster foes">'+foes.map(({m,idx})=>{
   const disp=foeCanMega(m)&&(foeMegaCount===1||foeMega)?megaInfo(m.name,m.item)?.name||m.name:m.name;
   return '<button class="'+(m.hp?'':'out')+'" data-theirs="'+idx+'" aria-pressed="'+(idx===theirs)+'">'+shinyCorner(m)+art(m)+'<span class="rmeta"><span class="rname">'+disp+'</span>'+hpBar(m,true)+'</span></button>';
  }).join('')+'</div>';
  panel.classList.add('hasFoes');panel.classList.remove('preOnly');
  panel.innerHTML='<div class="grid roster mineRoster">'+team.slice(0,6).map((m,i)=>'<button class="'+(m.hp?'':'out')+'" data-mine="'+i+'" aria-pressed="'+(i===mine)+'">'+shinyCorner(m)+art(m)+'<span class="rmeta"><span class="rname">'+m.name+'</span>'+hpBar(m,true)+'<span class="rstat">'+speedHtml(badgesArr[i])+'</span></span></button>').join('')+'</div>'+
   foeStrip+
   '<div class="matchBody">'+
    '<div class="target"><small class="field">'+['Speed '+a.speed+' vs '+o.speed,a.weather,terrain,trick?'Trick Room':''].filter(Boolean).join(' · ')+'</small>'+foeMegaBtn+'<button id="crit" aria-pressed="'+crit+'">Crit</button></div>'+
    '<div class="both">'+column(a,o,'Dealt',mineBadge.note)+column(o,a,'Taken')+'</div>'+
    '<details class="key"><summary>How to read damage</summary>Bold numbers show average non-crit damage on hit. Smaller numbers show the damage range. Hit chance and KO chance (factoring in accuracy and weighted crit probability) appear on the right. Color-coded Fast / Slow / Tie pills show turn order. Delayed moves (Future Sight, Doom Desire) do not trigger top KO badges. Purple M·KO / M·KO? badges show KOs only possible after Mega Evolution (and M·Fast when Mega flips speed order). Single enemy Mega Stone holders are automatically simulated as Mega. Bench Intimidate auto-applies −1 Atk on switch-in.</details>'+
   '</div>';
  for(const el of panel.querySelectorAll('[data-mine]'))el.onclick=()=>{const next=+el.dataset.mine,same=next===mine;mine=next;draw(same,true)};
  for(const el of panel.querySelectorAll('[data-theirs]'))el.onclick=()=>{const next=+el.dataset.theirs,same=next===theirs;theirs=next;draw(true,same)};
  const fm=panel.querySelector('#foeMega');if(fm)fm.onclick=()=>{foeMega=!foeMega;draw(true,true)};
  panel.querySelector('#crit').onclick=()=>{crit=!crit;draw(true,true)};
  const newCols=panel.querySelectorAll('.both .column');
  if(newCols[0])newCols[0].querySelectorAll('details').forEach((el,i)=>el.open=!!openDealt[i]);
  if(newCols[1])newCols[1].querySelectorAll('details').forEach((el,i)=>el.open=!!openTaken[i]);
  const keyEl=panel.querySelector('details.key');if(keyEl)keyEl.open=openKey;
 }
 draw(prevMine===undefined||prevMine===mine,prevTheirs===undefined||prevTheirs===theirs);if(dock)return;
 dialog.showModal();dialog.scrollTop=0;pace.pause();
 dialog.onclose=()=>pace.resume();
 dialog.onclick=e=>{if(e.target===dialog||e.target.id==='close')dialog.close()};
}
