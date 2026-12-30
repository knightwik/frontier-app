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
 const screen=$('screen'),stick=$('stick');
 let drag=null,dir=null,running=false;
 function release(){
  if(dir)drag?.emu.pressUp(dir);
  if(running)drag?.emu.pressUp('b');
  if(drag)state().saver?.changed();
  drag=dir=null;running=false;stick.firstElementChild.style.transform='';
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(state().phase!==6||state().emu!==drag.emu)return release();
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,r=Math.hypot(dx,dy),k=Math.min(1,34/Math.max(1,r));
  stick.firstElementChild.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
  let next=null;
  if(r>=11){
   const ax=Math.abs(dx),ay=Math.abs(dy);
   // Angular hysteresis prevents slight thumb wobble from flipping directions mid-stride.
   const horiz=dir==='left'||dir==='right'?ax*1.25>=ay:dir==='up'||dir==='down'?ax>ay*1.25:ax>=ay;
   next=horiz?(dx>0?'right':'left'):(dy>0?'down':'up');
  }
  const wantRun=!!next&&r>=38;
  if(wantRun!==running){
   if(wantRun)drag.emu.pressDown('b');else drag.emu.pressUp('b');
   running=wantRun;
  }
  if(next===dir)return;
  if(dir)drag.emu.pressUp(dir);
  dir=next;if(dir)drag.emu.pressDown(dir);
 }
 stick.onpointerdown=e=>{
  const {emu,phase}=state();
  if(!enabled||phase!==6||!emu||drag)return;
  e.preventDefault();stick.setPointerCapture(e.pointerId);
  const rect=stick.getBoundingClientRect();
  drag={emu,id:e.pointerId,x:rect.left+rect.width/2,y:rect.top+rect.height/2};
  move(e);
 };
 stick.onpointermove=move;
 stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(drag?.id===e.pointerId)release()};
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',release);
 $('exit').addEventListener('click',release,true);
 $('team').addEventListener('click',release,true);
 screen.oncontextmenu=e=>{
  const {emu,phase}=state();
  if(!emu||![1,6].includes(phase))return;
  e.preventDefault();
  if(!held)pulse('b');
 };
 screen.onpointerdown=e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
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
   if(kind===11&&Math.abs(dx)>22&&Math.abs(dx)>Math.abs(dy))return await pulse(dx>0?'r':'l');
   if(Math.max(Math.abs(dx),Math.abs(dy))>22)return await pulse(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');
   if(phase===6){
    if(y<52&&state().hall){if(x<101||x>139)state().visit(x<101?Math.max(1,Math.min(3,1+Math.round((x-24)/32))):Math.max(4,Math.min(6,4+Math.round((x-152)/32))));else await pulse('up');return}
    if(y<52&&x>86&&x<154)return $('fight').click();
    const sx=x-box().getUint8(2954),sy=y-box().getUint8(2955);
    return await pulse(Math.abs(sx)>Math.abs(sy)?sx>0?'right':'left':sy>0?'down':'up');
   }
   if(kind===12)return await pulse('b');
   if(kind===11)return await pulse(y>133?'b':x<128?(x<64?'l':'r'):y<82?'up':'down');
   let target;
   if(kind===10){
    if(y>141)return await pulse('b');
    target=+(y>=80);
   }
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
  if(phase!==6||!enabled)release();
  document.body.classList.toggle('arena',phase===6);
  document.body.classList.toggle('touch',enabled);
  $('touch').textContent=enabled?'Buttons':'Touch';
  const b=phase===1&&v2?box():null,usable=b?.getUint8(2874)===2?b.getUint8(2876):0;
  const kind=b?.getUint8(2874),left=document.querySelector('[data-key=l]'),right=document.querySelector('[data-key=r]');
  left.hidden=![11,12].includes(kind);
  left.textContent=kind===11?'Prev':'Close';
  right.hidden=kind!==11;

  $('special').hidden=!usable;
  if(usable){$('special').textContent=['','Mega','Burst','Z-Move','Dynamax','Tera'][usable];$('special').setAttribute('aria-pressed',String(!!b.getUint8(2877)))}
 }
 wake();return update;
}
