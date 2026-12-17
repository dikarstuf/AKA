importScripts("core.js");
onmessage=e=>{const{pts,sizes,o}=e.data;for(const n of sizes)postMessage(bench(pts,n,o));postMessage(null);};
