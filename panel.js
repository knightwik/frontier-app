import {estimate} from './vendor/estimate.js';
export function teamPanel({dock,selection,box,readSlot,pace,names,moveName,say,dex,v2,rule,v3,v4}){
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
  const side=+(i>=6),active=i%6===b.getUint8(2872+side),entry=v3?b.getUint16(3008+i*2,true):0;
  const flags=v3?b.getUint8(3032+side):0;
  return {...m,side,active,entry,flags,seeded:active&&(flags&1),sub:v2&&i%6===b.getUint8(2872+(i>=6?1:0))?b.getUint8(2952+(i>=6?1:0)):0,weather,terrain,friend:ex(0),tera:types[ex(1)],gimmick:ex(2),acc:v2?ex(3)-6:0,evasion:v2?ex(4)-6:0,screen:v2?b.getUint32(i<6?2884:2888,true):0,abilityData,itemData,item:itemData?.name||m.item,hp:b.getUint16(j+2,true),max:b.getUint16(j+4,true),ability:abilityData?.name||names.abilities[b.getUint16(a,true)],speed:b.getUint16(a+2,true),status:b.getUint32(a+4,true),nature:b.getUint8(a+8),shiny:b.getUint8(a+9),boost:bytes(10,5).map(v=>v>127?v-256:v),pp:bytes(16,4),total:bytes(20,4)};
 };
 const team=Array.from({length:12},(_,i)=>read(i));
 for(const m of team)if(!m.active){
  let mult=(m.screen&16?2:1)*(m.item==='Choice Scarf'?1.5:1);
  if(m.status&64&&m.ability!=='Quick Feet')mult*=.5;
  if(m.status&&m.ability==='Quick Feet')mult*=1.5;
  if((m.ability==='Swift Swim'&&weather?.includes('Rain'))||(m.ability==='Chlorophyll'&&weather?.includes('Sun'))||(m.ability==='Sand Rush'&&weather==='Sand')||(m.ability==='Slush Rush'&&['Snow','Hail'].includes(weather))||(m.ability==='Surge Surfer'&&terrain==='Electric'))mult*=2;
  if(m.flags&4&&m.item!=='Heavy-Duty Boots'&&m.ability!=='Levitate'&&!dex.species?.[m.id]?.types?.includes('Flying'))mult*=2/3;
  m.speed=Math.floor(m.speed*mult);
 }
 if(!team[0].max||!team[6].max)return dock?undefined:say('Wait until both teams enter battle.');
 const current=b.getUint8(2872)%6,enemy=6+b.getUint8(2873)%6;
 if(selection.active!==current||selection.enemy!==enemy)Object.assign(selection,{active:current,enemy,mine:current,theirs:enemy});
 let {mine,theirs,crit=false}=selection;
 const hp=m=>Math.ceil(100*m.hp/m.max)+'%';
 const tag=m=>[...m.boost,m.acc,m.evasion].map((n,i)=>n?['Atk','Def','Spe','SpA','SpD','Acc','Eva'][i]+(n>0?'+':'')+n:'').filter(Boolean).join(' ');
 const art=m=>{const src=dex.species?.[m.id]?.art?.[+!!m.shiny];return src?'<img alt="" src="data:image/png;base64,'+src+'">':''};
 const status=m=>['SLP','PSN','BRN','FRZ','PAR','TOX'].find((_,i)=>m.status&[7,8,16,32,64,128][i])||'';
 const statLine=(m,v,i)=>{
  const key=['hp','atk','def','spe','spa','spd'][i],base=dex.species?.[m.id]?.stats?.[key];
  return ['HP','Atk','Def','Spe','SpA','SpD'][i]+' '+(base??'–')+' / '+v+' / '+m.iv[i];
 };
 const nature='Hardy Lonely Brave Adamant Naughty Bold Docile Relaxed Impish Lax Timid Hasty Serious Jolly Naive Modest Mild Quiet Bashful Rash Calm Gentle Sassy Careful Quirky'.split(' ');
 const info=m=>'<div><b>'+m.name+' '+hp(m)+'</b><small>'+[dex.species?.[m.id]?.types?.join('/'),status(m),tag(m),m.seeded?'Leech Seed':'',m.active&&m.flags&2?'Confused':'',m.entry?'Entry −'+(100*m.entry/m.max).toFixed(1)+'%':'',m.sub?"Substitute":"",rule===3?'Tera '+m.tera:'',m.gimmick===4?'Dynamax':m.gimmick===5?'Terastallized':'',m.screen&1?'Reflect':'',m.screen&2?'Light Screen':'',m.screen&32?'Veil':'',m.screen&16?'Tailwind':''].filter(Boolean).join(' · ')+'</small><details><summary>'+m.ability+' · '+(m.item||'No item')+'</summary><p>'+(m.abilityData?.text||'')+'</p><p>'+(m.itemData?.text||'')+'</p><small>Lv. 100 · '+nature[m.nature]+'<br>Base / EV / IV</small>'+m.ev.map((v,i)=>statLine(m,v,i)).join('<br>')+'</details></div>';
 function row(p,q,id,i,normal=false){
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
  const offset=2960+24*p.side+6*i;
  const native=v3&&p.active&&q.active&&(!crit||normal);
  const max=native?b.getUint16(offset+2,true):0;
  const nativeAcc=native?b.getUint16(offset+4,true):0;
  const rolls=v4&&max?Array.from({length:16},(_,r)=>b.getUint16(3034+32*(4*p.side+i)+2*r,true)):null;
  const ref=max?'<p>Engine estimate '+(100*b.getUint16(offset,true)/q.max).toFixed(1)+'–'+(100*max/q.max).toFixed(1)+'%</p>':'';
  const result=q.entry>=q.hp&&q.hp?'Faints on entry':p.entry>=p.hp&&p.hp?'Faints on entry':estimate({...p,hp:Math.max(0,p.hp-p.entry),nativeAcc,rolls,accuracy:meta.acc,bp:['Return','Frustration'].includes(name)?bp:undefined},{...q,hp:Math.max(0,q.hp-q.entry)},name,normal?false:crit,extra);
  const statusMove=meta.category==='Status';
  const chance=extra.hit||(nativeAcc>0&&nativeAcc<=100?nativeAcc+'%':null)||((meta.acc===true?100:meta.acc||0)+'%');
  const pp=p.pp[i]+'/'+p.total[i]+' PP';
  const content='<details class="attack"><summary><span class="attackName">'+display+'</span><span class="hit">'+chance+' hit</span><strong>'+(extra.avg||(statusMove?'Status':'—'))+'</strong><small>'+(extra.range===extra.avg?'':extra.range||(statusMove?meta.type:result))+'</small></summary><small>'+pp+' · '+detail+'</small>'+ref+'<p>'+(meta.text||'')+'</p>'+(extra.odds?'<p>'+extra.odds+'</p><p>'+extra.effect+'</p><details><summary>Damage rolls</summary>'+extra.rolls+'</details>':'')+'</details>';
  return {content,ko:p.pp[i]&&(meta.priority??0)>=0?Math.min(extra.conditional ? .99 : 1,extra.ko||0):0};
 }
 function draw(){
  const a=team[mine],o=team[theirs];
  Object.assign(selection,{mine,theirs,crit});
  const opened=[...panel.querySelectorAll('details')].map(d=>d.open);
  function speed(m){
   if(!m.hp||!o.hp)return '';
   if(m.speed===o.speed)return ' =';
   if((m.speed>o.speed)===!!trick)return ' ↓';
   const best=Math.max(...m.moves.map((id,i)=>row(m,o,id,i,true).ko));
   return ' ↑'+(best>0?'<span class="strike '+(best>=.999999?'sure':'')+'">'+(best>=.999999?'KO':'KO?')+'</span>':'');
  }
  const column=(p,q,label)=>'<div class="column"><h3>'+label+'</h3>'+info(p)+p.moves.map((id,i)=>row(p,q,id,i).content).join('')+'</div>';
  panel.innerHTML='<div class="grid roster">'+team.slice(0,6).map((m,i)=>'<button class="'+(m.hp?'':'out')+'" data-mine="'+i+'" aria-pressed="'+(i===mine)+'">'+art(m)+(m.shiny?'✦ ':'')+m.name+'<small>'+hp(m)+speed(m)+'</small></button>').join('')+'</div>'+
   '<div class="target"><select aria-label="Opponent">'+team.slice(6).map((m,i)=>m.max?'<option value="'+(i+6)+'" '+(i+6===theirs?'selected':'')+'>'+m.name+' · '+hp(m)+'</option>':'').join('')+'</select><button id="crit" aria-pressed="'+crit+'">Crit</button></div>'+
   '<small class="field">'+['Speed '+a.speed+' vs '+o.speed,weather,terrain,trick?'Trick Room':''].filter(Boolean).join(' · ')+'</small>'+
   '<div class="both">'+column(a,o,'Dealt')+column(o,a,'Taken')+'</div>'+
   '<details class="key"><summary>How to read damage</summary>Bold numbers show average damage on hit. The range uses maximum HP. ↑ means faster before priority. KO? means possible and KO means all modeled rolls KO including hit chance, without forcing critical hits. Bench estimates include entry damage. Conditional effects can change results.</details>';
  for(const el of panel.querySelectorAll('[data-mine]'))el.onclick=()=>{mine=+el.dataset.mine;draw()};
  panel.querySelector('select').onchange=e=>{theirs=+e.target.value;e.target.blur();draw()};
  panel.querySelector('#crit').onclick=()=>{crit=!crit;draw()};
  panel.querySelectorAll('details').forEach((el,i)=>el.open=!!opened[i]);
 }
 draw();if(dock)return;
dialog.showModal();dialog.scrollTop=0;pace.pause();
 dialog.onclose=()=>pace.resume();
 dialog.onclick=e=>{if(e.target===dialog||e.target.id==='close')dialog.close()};
}
