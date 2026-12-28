const storage=new Promise((resolve,reject)=>{
 const req=indexedDB.open('frontier-mgba-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('local');
 req.onerror=()=>reject(req.error);
 req.onsuccess=()=>resolve(req.result);
});
export async function record(key,value){
 const db=await storage;
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('local',value===undefined?'readonly':'readwrite');
  const s=tx.objectStore('local');
  const req=value===undefined?s.get(key):value===null?s.delete(key):s.put(value,key);
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error||Error('Storage unavailable'));
 });
}
