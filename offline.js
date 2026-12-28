const update=document.getElementById('update');
if('serviceWorker' in navigator){
 let apply=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(apply)location.reload()});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const offer=()=>{if(reg.waiting)update.textContent='Apply update'};
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)update.textContent='Apply update'})});
  offer();
  update.onclick=async()=>{
   if(reg.waiting){apply=true;reg.waiting.postMessage('apply');return}
   update.textContent='Checking…';
   try{await reg.update();update.textContent=reg.installing?'Updating…':'Up to date';offer()}
   catch{update.textContent='Offline'}
   setTimeout(()=>{update.textContent='Check update';offer()},3500);
  };
  navigator.serviceWorker.ready.then(()=>document.getElementById('offline').textContent='Offline ready');
 }).catch(()=>document.getElementById('offline').textContent='Offline install failed. Reopen online.');
}
