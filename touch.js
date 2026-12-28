const $=id=>document.getElementById(id),sleep=n=>new Promise(r=>setTimeout(r,n));
export function controls(state){
 let enabled=localStorage.frontierTouch==='1',start,held=false,timer;
 const wake=()=>{document.body.classList.remove('idle');clearTimeout(timer);timer=setTimeout(()=>document.body.classList.add('idle'),5000)};
 $('game').addEventListener('pointerdown',e=>{if(e.target.closest('button'))wake()});
 $('touch').onclick=()=>{enabled=!enabled;localStorage.frontierTouch=+enabled;update()};
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
 $('full').hidden=!document.fullscreenEnabled;
 const pulse=async key=>{
  const {emu}=state();if(!emu)return;
  emu.pressDown(key);await sleep(42);
  if(state().emu===emu){emu.pressUp(key);state().saver?.changed()}
  await sleep(32);
 };
 $('special').onclick=()=>pulse('start');
 const screen=$('screen');
 screen.onpointerdown=e=>{
  if(!enabled||held||![1,6].includes(state().phase))return;
  screen.setPointerCapture(e.pointerId);
  start=[e.clientX,e.clientY,e.pointerId];
 };
 screen.onpointercancel=()=>start=null;
 screen.onpointerup=async e=>{
  if(!start||start[2]!==e.pointerId||held)return;
  const {emu,box,v2,phase}=state(),dx=e.clientX-start[0],dy=e.clientY-start[1];
  start=null;if(!emu||![1,6].includes(phase))return;
  const rect=screen.getBoundingClientRect(),x=240*(e.clientX-rect.left)/rect.width,y=160*(e.clientY-rect.top)/rect.height;
  const kind=v2?box().getUint8(2874):0;
  held=true;
  try{
   if(Math.max(Math.abs(dx),Math.abs(dy))>22)return await pulse(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');
   if(phase===6){
    if(y<52&&x>86&&x<154)return $('fight').click();
    const sx=x-box().getUint8(2954),sy=y-box().getUint8(2955);
    return await pulse(Math.abs(sx)>Math.abs(sy)?sx>0?'right':'left':sy>0?'down':'up');
   }
   let target;
   if(kind===8){
    if(x<102)return await pulse(x<51?'left':'right');
    if(y<8||y>136)return;
    target=Math.min(box().getUint8(2878)-1,Math.floor((y-8)/16));
   }
   if(kind===9&&x>140)target=+(y>=136);
   if(kind===1&&x>=120&&y>=112)target=+(x>=176)+2*(y>=136);
   if(kind===2&&x<160&&y>=112)target=+(x>=80)+2*(y>=136);
   if(kind===3&&x<88&&y>=16&&y<108)target=0;
   if(kind===3&&x>=88&&y>=8&&y<128)target=1+Math.floor((y-8)/24);
   if(kind===5&&x>=188&&y>=60&&y<=115)target=+(y>=88);
   if(kind===6)return await pulse(y<35?(x<120?'left':'right'):x<90?(y<90?'up':'down'):'a');
   if(kind===7&&x>=90&&y>=26)target=Math.min(4,Math.floor((y-26)/24));
   if(kind===4&&x>=144&&y<=156&&y>=152-box().getUint8(2878)*16)target=Math.max(0,box().getUint8(2878)-1-Math.floor((151-y)/16));
   if(target===undefined){
    if(kind===3&&y>=132)return await pulse('b');
    if((kind===1||kind===2)&&x<32&&y<112)return await pulse('l');
    if(!kind)return await pulse('a');
    return;
   }
   for(let i=0;i<=7&&state().emu===emu&&box().getUint8(2874)===kind;i++){
    const c=box().getUint8(2875);
    if(target===c)return await pulse('a');
    const key=kind<=2?((c^target)&1?(target&1?'right':'left'):target>c?'down':'up'):
      kind===3&&target===0?'left':kind===3&&c===0?'right':target>c?'down':'up';
    await pulse(key);
    for(let n=0;n<10&&state().emu===emu&&box().getUint8(2875)===c;n++)await sleep(20);
   }
  }finally{held=false}
 };
 function update(){
  const {phase,v2,box}=state();
  document.body.classList.toggle('touch',enabled);
  $('touch').textContent=enabled?'Buttons':'Touch';
  const b=phase===1&&v2?box():null,usable=b?.getUint8(2874)===2?b.getUint8(2876):0;
  $('special').hidden=!usable;
  if(usable){$('special').textContent=['','Mega','Burst','Z-Move','Dynamax','Tera'][usable];$('special').setAttribute('aria-pressed',String(!!b.getUint8(2877)))}
 }
 wake();return update;
}
