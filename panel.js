import {estimate} from './vendor/estimate.js';
export function teamPanel({box,readSlot,pace,names,moveName,say,dex,v2,rule}){
 const dialog=document.querySelector('dialog'),panel=document.getElementById('match');
 const b=box();
 const types='- Normal Fighting Flying Poison Ground Rock Bug Ghost Steel Unknown Fire Water Grass Electric Psychic Ice Dragon Dark Fairy Stellar'.split(' ');
 const weatherBits=v2?b.getUint16(2880,true):0;
 const weather=['','Rain','Heavy Rain','Rain','Sun','Harsh Sunshine','Sand','Hail','Snow','','Strong Winds'].find((n,i)=>weatherBits&(1<<i))||undefined;
 const terrain=v2?[undefined,'Grassy','Misty','Electric','Psychic'][b.getUint8(2879)]:undefined;
 const trick=v2&&b.getUint8(2882);
 const read=(i)=>{
  const m=readSlot(i<6?i:i+6),a=2584+i*24,j=32+(i<6?i:i+6)*28;
  const bytes=(k,n)=>Array.from({length:n},(_,x)=>b.getUint8(a+k+x));
  const ex=k=>v2?b.getUint8(2892+5*i+k):0;
  const abilityId=b.getUint16(a,true),abilityData=dex.abilities?.[abilityId],itemData=dex.items?.[m.itemId];
  return {...m,sub:v2&&i%6===b.getUint8(2872+(i>=6?1:0))?b.getUint8(2952+(i>=6?1:0)):0,weather,terrain,friend:ex(0),tera:types[ex(1)],gimmick:ex(2),acc:v2?ex(3)-6:0,evasion:v2?ex(4)-6:0,screen:v2?b.getUint32(i<6?2884:2888,true):0,abilityData,itemData,item:itemData?.name||m.item,hp:b.getUint16(j+2,true),max:b.getUint16(j+4,true),ability:abilityData?.name||names.abilities[b.getUint16(a,true)],speed:b.getUint16(a+2,true),status:b.getUint32(a+4,true),nature:b.getUint8(a+8),shiny:b.getUint8(a+9),boost:bytes(10,5).map(v=>v>127?v-256:v),pp:bytes(16,4),total:bytes(20,4)};
 };
 const team=Array.from({length:12},(_,i)=>read(i));
 if(!team[0].max||!team[6].max)return say('Wait until both teams enter battle.');
 let mine=b.getUint8(2872)%6,theirs=6+b.getUint8(2873)%6,flip=false,crit=false;
 const hp=m=>Math.ceil(100*m.hp/m.max)+'%';
 const tag=m=>[...m.boost,m.acc,m.evasion].map((n,i)=>n?['Atk','Def','Spe','SpA','SpD','Acc','Eva'][i]+(n>0?'+':'')+n:'').filter(Boolean).join(' ');
 const art=m=>{const src=dex.species?.[m.id]?.art?.[+!!m.shiny];return src?'<img alt="" src="data:image/png;base64,'+src+'">':''};
 const status=m=>['SLP','PSN','BRN','FRZ','PAR','TOX'].find((_,i)=>m.status&[7,8,16,32,64,128][i])||'';
 const statLine=(m,v,i)=>{
  const key=['hp','atk','def','spe','spa','spd'][i],base=dex.species?.[m.id]?.stats?.[key];
  return ['HP','Atk','Def','Spe','SpA','SpD'][i]+' '+(base??'–')+' / '+v+' / '+m.iv[i];
 };
 const nature='Hardy Lonely Brave Adamant Naughty Bold Docile Relaxed Impish Lax Timid Hasty Serious Jolly Naive Modest Mild Quiet Bashful Rash Calm Gentle Sassy Careful Quirky'.split(' ');
 const info=m=>'<div><b>'+m.name+' '+hp(m)+'</b><small>'+[dex.species?.[m.id]?.types?.join('/'),status(m),tag(m),m.sub?"Substitute":"",rule===3?'Tera '+m.tera:'',m.gimmick===4?'Dynamax':m.gimmick===5?'Terastallized':'',m.screen&1?'Reflect':'',m.screen&2?'Light Screen':'',m.screen&32?'Veil':'',m.screen&16?'Tailwind':''].filter(Boolean).join(' · ')+'</small><details><summary>'+m.ability+' · '+(m.item||'No item')+'</summary><p>'+(m.abilityData?.text||'')+'</p><p>'+(m.itemData?.text||'')+'</p><small>Lv. 100 · '+nature[m.nature]+'<br>Base / EV / IV</small>'+m.ev.map((v,i)=>statLine(m,v,i)).join('<br>')+'</details></div>';
 function row(p,q,id,i){
  const meta=dex.moves?.[id]||{};
  let name=moveName(id),bp=meta.power,display=name;
  if(v2&&['Return','Frustration'].includes(name))bp=Math.max(1,Math.floor((name==='Return'?p.friend:255-p.friend)*.4));
  if(name==='Hidden Power'){
   const type=types.slice(2).filter(t=>t!=='Unknown')[Math.floor(p.iv.reduce((s,v,j)=>s+((v&1)<<j),0)*15/63)];
   name+=' '+type;display='Hidden Power <span style="color:#'+['f08c83','c0b0ff','dd96ef','e4c67a','ccb276','c8db67','bda3ff','bac9df','ff9763','84beff','9ee984','ffe378','ff96c9','9eeafa','aa94ff','c8b9af'][types.slice(2).filter(t=>t!=='Unknown').indexOf(type)]+'">('+type+')</span>';
  }
  const hit=meta.acc===true?'Always hits':meta.acc?meta.acc+'% accuracy':'';
  if(name==='Eruption'||name==='Water Spout'||name==='Dragon Energy')bp=Math.max(1,Math.floor(150*p.hp/p.max));
  if(name==='Crush Grip'||name==='Wring Out'||name==='Hard Press')bp=Math.max(1,Math.floor((name==='Hard Press'?100:120)*q.hp/q.max));
  if(name==='Gyro Ball')bp=Math.min(150,1+Math.floor(25*q.speed/Math.max(1,p.speed)));
  if(name==='Stored Power'||name==='Power Trip')bp=20+20*[...p.boost,p.acc,p.evasion].reduce((v,n)=>v+Math.max(n,0),0);
  if(name==='Electro Ball')bp=[40,60,80,120,150][Math.min(4,Math.floor(p.speed/Math.max(1,q.speed)))];
  const detail=[meta.type,meta.category,bp?'Power '+bp:meta.category==='Status'?'':'Variable power',hit,meta.priority?'Priority '+meta.priority:''].filter(Boolean).join(' · ');
  const extra={};
  const result=estimate({...p,accuracy:meta.acc,bp:['Return','Frustration'].includes(name)?bp:undefined},q,name,crit,extra);
  return '<details><summary><b>'+display+'</b> · '+p.pp[i]+'/'+p.total[i]+' PP<small class="pos">'+(result==='—'&&meta.category==='Status'?meta.text||'Status':result)+'</small></summary>'+detail+'<p>'+(meta.text||'')+'</p>'+(extra.odds?'<p>'+extra.odds+'</p><p>'+extra.effect+'</p><details><summary>Damage rolls</summary>'+extra.rolls+'</details>':'')+'</details>';
 }
 function draw(){
  const a=team[mine],o=team[theirs],[p,q]=flip?[o,a]:[a,o];
  panel.innerHTML='<div class="grid">'+team.slice(0,6).map((m,i)=>'<button class="'+(m.hp?'':'out')+'" data-mine="'+i+'" aria-pressed="'+(i===mine)+'">'+art(m)+(m.shiny?'✦ ':'')+m.name+'<small>'+hp(m)+' '+(m.hp?(m.speed===o.speed?'=':(m.speed>o.speed)!==!!trick?'↑':'↓'):'')+'</small></button>').join('')+'</div>'+
   '<select aria-label="Opponent">'+team.slice(6).filter(m=>m.max).map((m,i)=>'<option value="'+(i+6)+'" '+(i+6===theirs?'selected':'')+'>'+m.name+' · '+hp(m)+'</option>').join('')+'</select><div class="duo">'+info(a)+info(o)+'</div>'+
   '<div class="tabs"><button id="dealt" aria-pressed="'+!flip+'">Dealt</button><button id="taken" aria-pressed="'+flip+'">Taken</button><button id="crit" aria-pressed="'+crit+'">Crit</button></div>'+
   '<small>Speed '+a.speed+' vs '+o.speed+' · '+[weather,terrain,trick?'Trick Room':'','Estimates on hit'].filter(Boolean).join(' · ')+'</small>'+
   p.moves.map((x,i)=>row(p,q,x,i)).join('')+'<small>Speed before priority. Damage as % of max HP. Two hits assumes no healing or stat changes. Bench estimates exclude switch-in effects.</small>';
  for(const el of panel.querySelectorAll('[data-mine]'))el.onclick=()=>{mine=+el.dataset.mine;draw()};
  panel.querySelector('select').onchange=e=>{theirs=+e.target.value;draw()};
  panel.querySelector('#dealt').onclick=()=>{flip=false;draw()};
  panel.querySelector('#taken').onclick=()=>{flip=true;draw()};
  panel.querySelector('#crit').onclick=()=>{crit=!crit;draw()};
 }
 draw();dialog.showModal();dialog.scrollTop=0;pace.pause();
 dialog.onclose=()=>pace.resume();
 dialog.onclick=e=>{if(e.target===dialog||e.target.id==='close')dialog.close()};
}
