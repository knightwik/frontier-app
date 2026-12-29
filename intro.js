// Regional dialogue, then a shared Black 2 style challenge.
const $=id=>document.getElementById(id);

function loadImg(src){
 return new Promise(resolve=>{
  if(!src)return resolve(null);
  const img=new Image();
  img.onload=()=>resolve(img);
  img.onerror=()=>resolve(null);
  img.src=src;
 });
}

function makeSilhouette(img){
 if(!img)return null;
 const c=document.createElement('canvas');
 c.width=img.naturalWidth||img.width;
 c.height=img.naturalHeight||img.height;
 const g=c.getContext('2d');
 g.drawImage(img,0,0);
 g.globalCompositeOperation='source-in';
 g.fillStyle='#08080c';
 g.fillRect(0,0,c.width,c.height);
 return c;
}

export function createIntroController(){
 let active=null;

 function cleanup(){
  if(!active)return;
  active.cancelled=true;
  clearTimeout(active.pause);
  active.settle?.('cancelled');
  if(active.raf)cancelAnimationFrame(active.raf);
  active.el?.remove();
  if(active.onKey)window.removeEventListener('keydown',active.onKey,true);
  active=null;
 }

 function runDialogue(container,info,state,font){
  return new Promise(resolve=>{
   state.settle=resolve;
   const lines=info.lines?.length?info.lines:['...'];
   const gen=info.gen||3;
   const box=document.createElement('div');
   box.className='pk-dlg gen-'+gen;
   box.innerHTML='<canvas width="256" height="48" aria-hidden="true"></canvas><span class="pk-dlg-tag"></span><span class="pk-dlg-text" aria-live="polite"></span><i class="pk-arrow"></i><button type="button" class="pk-skip">Skip</button>';
   box.querySelector('.pk-dlg-tag').textContent=info.title+' '+info.name;
   const textEl=box.querySelector('.pk-dlg-text'), arrow=box.querySelector('.pk-arrow');
   container.append(box);
   const ctx=box.querySelector('canvas').getContext('2d');
   const rect=(color,...args)=>{ctx.fillStyle=color;ctx.fillRect(...args)};
   // The reference window has a narrow left bevel and a wider arrow gutter.
   for(let y=0;y<48;y++){
    const d=Math.min(y,47-y),edge=[4,2,1,1][d]??0;
    rect('#15191c',edge,y,256-2*edge,1);
    if(d<1)continue;
    rect('#56656c',edge+1,y,254-2*edge,1);
    if(d<2)continue;
    rect('#92a4ad',edge+2,y,252-2*edge,1);
    rect('#b6c4cc',Math.max(5,edge+2),y,236,1);
    rect('#dde6eb',7,y,232,1);
    rect('#fff',9,y,228,1);
   }
   const glyph=c=>font?.[c]||font?.['?'];
   const width=c=>glyph(c)?.[0]??(c===' '?4:6);
   const measure=s=>Array.from(s).reduce((n,c)=>n+width(c),0);
   const pages=[];
   function wrap(line){
    const rows=[];
    for(const segment of line.split('\n')){
    let row='';
    for(const word of segment.trim().split(/\s+/)){
     if(row&&measure(row+' '+word)>214){rows.push(row);row=''}
     if(row)row+=' ';
     for(const c of word){
      if(measure(row)+width(c)>214){rows.push(row);row=''}
      row+=c;
     }
    }
    if(row)rows.push(row);
    }
    if(rows.length)pages.push({text:rows.slice(0,2).join('\n'),carry:0});
    for(let n=2;n<rows.length;n++)pages.push({text:rows[n-1]+'\n'+rows[n],carry:rows[n-1].length+1});
   }
   const first=lines[0].split(/(?<=[!?])\s+(.+)/);
   wrap(info.name+': '+first[0]);
   if(first[1])wrap(first[1]);
   lines.slice(1).forEach(wrap);
   let idx=0,chars=0,doneLine=false,lastTs=0;
   const current=()=>pages[idx].text;
   const draw=()=>{
    const visible=current().slice(0,Math.floor(chars));
    rect('#fff',9,3,228,42);
    let x=15,y=8;
    for(const c of visible){
     if(c==='\n'){x=15;y+=16;continue}
     const bits=glyph(c);
     if(bits){
      for(let r=1;r<bits.length;r++){
       const mask=bits[r];
       for(let k=0;k<8;k++){
        if(mask&(32768>>k))rect('#393942',x+k,y+r-1,1,1);
        else if(mask&(128>>k))rect('#b5b5bd',x+k,y+r-1,1,1);
       }
      }
     }else{
      // Pre-font v6 archives still open without replacing their saves.
      ctx.font='11px monospace';ctx.fillStyle='#393942';ctx.fillText(c,x,y+12,width(c));
     }
     x+=width(c);
    }
    doneLine=visible.length===current().length;
    arrow.style.visibility=doneLine?'visible':'hidden';
    textEl.textContent=visible;
   };
   const step=ts=>{
    if(state.cancelled)return;
    if(lastTs)chars+=(ts-lastTs)*.055;
    lastTs=ts;draw();
    if(!doneLine)state.raf=requestAnimationFrame(step);
   };
   const startPage=()=>{
    chars=pages[idx].carry;lastTs=0;doneLine=false;textEl.textContent='';draw();
    state.raf=requestAnimationFrame(step);
   };
   startPage();
   const advance=()=>{
    if(state.cancelled)return;
    cancelAnimationFrame(state.raf);
    if(!doneLine){chars=current().length;draw();return}
    state.onPage?.();
    if(++idx>=pages.length){box.remove();return resolve('done')}
    startPage();
   };
   const skip=e=>{
    e?.stopPropagation?.();state.onPage?.();
    cancelAnimationFrame(state.raf);box.remove();resolve('skip');
   };

   box.querySelector('.pk-skip').onclick=skip;
   container.onclick=advance;
   state.onKey=e=>{
    if(e.repeat)return;
    if(['z','Z','Enter',' ','ArrowDown','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();advance();}
    else if(['x','X','Escape'].includes(e.key)){e.preventDefault();e.stopPropagation();skip();}
   };
   window.addEventListener('keydown',state.onKey,true);
  });
 }

 function runVSAnimation(container,info,protagImg,bossImg,protagName,state,onTriggerBattle){
  return new Promise(resolve=>{
   state.settle=resolve;
   const cvs=document.createElement('canvas');
   cvs.width=360;cvs.height=240;
   cvs.className='pk-vs';
   container.replaceChildren(cvs);
   const g=cvs.getContext('2d');
   g.imageSmoothingEnabled=false;
   const bossSil=makeSilhouette(bossImg);
   const dur=4.3;
   let triggered=false;
   const start=performance.now();

   const finish=()=>{
    if(!triggered){triggered=true;onTriggerBattle?.();}
    cancelAnimationFrame(state.raf);
    resolve();
   };
   container.onclick=()=>{if((performance.now()-start)>450)finish()};
   if(state.onKey)window.removeEventListener('keydown',state.onKey,true);
   state.onKey=e=>{if(['x','X','Escape','Enter','z','Z',' '].includes(e.key)&&(performance.now()-start)>450){e.preventDefault();e.stopPropagation();finish()}};
   window.addEventListener('keydown',state.onKey,true);

   const clamp=x=>Math.max(0,Math.min(1,x));
 function fill(color,x=0,y=0,w=360,h=240){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function badge(z){
  g.save();g.translate(180,120);g.scale(z,z);g.lineJoin='miter';g.font='1000 54px Arial Black, Arial';g.textAlign='center';
  const color=g.createLinearGradient(0,-23,0,37);color.addColorStop(0,'#fff900');color.addColorStop(1,'#fd3400');
  for(const [s,x,y] of [['V',-15,13],['S',16,24],['.',33,30]]){
   g.lineWidth=12;g.strokeStyle='#070407';g.strokeText(s,x,y);
   g.lineWidth=5;g.strokeStyle='#fff';g.strokeText(s,x,y);
   g.fillStyle=color;g.fillText(s,x,y)
  }g.restore()
 }
   const frame=now=>{
    if(state.cancelled)return resolve();
    const t=(now-start)/1000;
    if(!triggered&&t>=dur-0.34){triggered=true;onTriggerBattle?.();}
    if(t>=dur){return finish();}
  g.clearRect(0,0,360,240);
  fill('rgba(0,0,0,'+.59*clamp((t-.49)/.2)+')');
  const shift=Math.round(196*(1-clamp((t-.68)/.39)));
  if(t>.68)for(const side of [-1,1]){
   g.save();if(side===1){g.translate(360,0);g.scale(-1,1)}
   g.translate(-shift,0);
   const grad=g.createLinearGradient(0,44,0,116);
   const hues=side<0?['#540200','#ed0902','#ff714b']:['#101b40','#536090','#b9c8ef'];
   [0,1,2,1,0].forEach((v,i)=>grad.addColorStop(i/4,hues[v]));
   if(side===-1){fill(grad,164,40,31,80);fill('white',164,40,31,4);fill('white',164,116,31,4)}
   g.beginPath();g.moveTo(0,40);g.lineTo(190,40);g.lineTo(166,58);g.lineTo(191,77);g.lineTo(166,96);g.lineTo(189,120);g.lineTo(0,120);g.clip();
   fill(grad,0,40,200,80);
   for(let i=0;i<17;i++)fill('#ffffff45',((i*31+t*390)%270)-80,45+i*4,15+i*3,1);
   fill('#fff',0,40,200,4);fill('#fff',0,116,200,4);g.restore()
  }
  for(const side of [-1,1]){
   g.save();g.beginPath();g.rect(0,14,360,106);g.clip();
   g.translate(Math.round(180+side*(100+195*(1-clamp((t-.99)/.42)))),6);
   if(side<0)g.scale(-1,1);
   const portrait=side<0?protagImg:(t<1.86?bossSil:bossImg);
   if(portrait)g.drawImage(portrait,-104,side<0?-8:0,208,208);g.restore()
  }
  if(t>=1.86){
   g.font='bold 15px Arial';g.textAlign='center';g.fillStyle='white';g.shadowColor='black';g.shadowBlur=4;g.fillText(protagName,80,137,110);g.fillText(info.name,280,137,110);g.shadowBlur=0;g.shadowColor='transparent';
   badge(1+Math.pow(clamp((t-3.22)/.76),3)*13)
  }
  const flash=Math.max(1-Math.abs(t-.53)/.29,1-Math.abs(t-1.82)/.19);
  if(flash>0)fill('rgba(255,255,255,'+flash+')');
  if(t>3.96)fill('black');
    state.raf=requestAnimationFrame(frame);
   };
   state.raf=requestAnimationFrame(frame);
  });
 }

 async function play({bossId,info,font,protag,bossArtUrl,mode='full',onPage,onEncounterMusic,onBattleMusic,onStartBattle}){
  cleanup();
  if(mode==='off'||!info){
   onBattleMusic?.();
   onStartBattle?.();
   return;
  }
  const screen=$('screen');
  if(!screen){onBattleMusic?.();onStartBattle?.();return}
  const overlay=document.createElement('div');
  overlay.className='pk-overlay';
  screen.append(overlay);
  const state={el:overlay,onPage,cancelled:false,raf:0,onKey:null};
  active=state;

  // Preload portraits while speech plays (zero delay when VS starts!)
  const protagPromise=loadImg(protag?.art?'data:image/png;base64,'+protag.art:null);
  const bossPromise=loadImg(bossArtUrl);

  if(mode==='full'){
   onEncounterMusic?.();
   const res=await runDialogue(overlay,info,state,font);
   if(state.cancelled||res==='cancelled')return;
   window.removeEventListener('keydown',state.onKey,true);
   overlay.onclick=null;
   // Measured gap from the final advance sound to the battle downbeat.
   // The encounter music continues underneath the confirmation sound.
   if(onPage)await new Promise(resolve=>{
    state.settle=resolve;state.pause=setTimeout(resolve,317);
   });
   if(state.cancelled)return;
  }


  const [protagImg,bossImg]=await Promise.all([protagPromise,bossPromise]);
  if(state.cancelled)return;
  // Decode ahead during dialogue. Never let a blocked audio device trap the player.
  const ready=onBattleMusic?.();
  if(ready?.then)await new Promise(resolve=>{
   state.settle=resolve;
   state.pause=setTimeout(resolve,900);
   ready.then(resolve,resolve);
  });
  clearTimeout(state.pause);
  if(state.cancelled)return;
  await runVSAnimation(overlay,info,protagImg,bossImg,protag?.name||'Leaf',state,onStartBattle);
  if(active===state)cleanup();
 }

 return {play,cancel:cleanup};
}
