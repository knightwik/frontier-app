import {estimate} from './vendor/estimate.js';
export function teamPanel({box,readSlot,pace,names,moveName,say}){
 const dialog=document.querySelector('dialog'),panel=document.getElementById('match');
 const b=box();
 const read=(i)=>{
  const m=readSlot(i<6?i:i+6),a=2584+i*24,j=32+(i<6?i:i+6)*28;
  const bytes=(k,n)=>Array.from({length:n},(_,x)=>b.getUint8(a+k+x));
  return {...m,hp:b.getUint16(j+2,true),max:b.getUint16(j+4,true),ability:names.abilities[b.getUint16(a,true)],speed:b.getUint16(a+2,true),status:b.getUint32(a+4,true),nature:b.getUint8(a+8),shiny:b.getUint8(a+9),boost:bytes(10,5).map(v=>v>127?v-256:v),pp:bytes(16,4),total:bytes(20,4)};
 };
 const team=Array.from({length:12},(_,i)=>read(i));
 if(!team[0].max||!team[6].max)return say('Wait until both teams enter battle.');
 let mine=b.getUint8(2872)%6,theirs=6+b.getUint8(2873)%6,flip=false,crit=false;
 const hp=m=>Math.ceil(100*m.hp/m.max)+'%';
 const tag=m=>m.boost.map((n,i)=>n?['Atk','Def','Spe','SpA','SpD'][i]+(n>0?'+':'')+n:'').filter(Boolean).join(' ');
 const info=m=>'<div><b>'+m.name+' '+hp(m)+'</b><small>'+m.ability+' · '+(m.item||'No item')+'</small><small>'+tag(m)+'</small></div>';
 function draw(){
  const a=team[mine],o=team[theirs],[p,q]=flip?[o,a]:[a,o];
  panel.innerHTML='<div class="grid">'+team.slice(0,6).map((m,i)=>'<button class="'+(m.hp?'':'out')+'" data-mine="'+i+'" aria-pressed="'+(i===mine)+'">'+(m.shiny?'✦ ':'')+m.name+'<small>'+hp(m)+' '+(m.hp?(m.speed===o.speed?'=':m.speed>o.speed?'↑':'↓'):'')+'</small></button>').join('')+'</div>'+
   '<select aria-label="Opponent">'+team.slice(6).filter(m=>m.max).map((m,i)=>'<option value="'+(i+6)+'" '+(i+6===theirs?'selected':'')+'>'+m.name+' · '+hp(m)+'</option>').join('')+'</select><div class="duo">'+info(a)+info(o)+'</div>'+
   '<div class="tabs"><button id="dealt" aria-pressed="'+!flip+'">Dealt</button><button id="taken" aria-pressed="'+flip+'">Taken</button><button id="crit" aria-pressed="'+crit+'">Crit</button></div>'+
   '<small>Speed '+a.speed+' vs '+o.speed+' · Estimates before priority and field effects</small>'+
   p.moves.map((x,i)=>'<p>'+moveName(x)+' · '+p.pp[i]+'/'+p.total[i]+' PP<small class="pos">'+estimate(p,q,moveName(x),crit)+'</small></p>').join('');
  for(const el of panel.querySelectorAll('[data-mine]'))el.onclick=()=>{mine=+el.dataset.mine;draw()};
  panel.querySelector('select').onchange=e=>{theirs=+e.target.value;draw()};
  panel.querySelector('#dealt').onclick=()=>{flip=false;draw()};
  panel.querySelector('#taken').onclick=()=>{flip=true;draw()};
  panel.querySelector('#crit').onclick=()=>{crit=!crit;draw()};
 }
 draw();dialog.showModal();pace.pause();
 dialog.onclose=()=>pace.resume();
 dialog.onclick=e=>{if(e.target===dialog||e.target.id==='close')dialog.close()};
}
