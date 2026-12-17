let pts=window.POINTS,rows=[];const $=i=>document.getElementById(i),f=v=>v===undefined?"–":v<1?v.toPrecision(3):v.toFixed(1);
function showPairs(){$("top").innerHTML="";for(const [s,a,b] of topPairs(pts,200)){const li=document.createElement("li");li.textContent=`${a} dan ${b} (skor ${s.toFixed(2)})`;$("top").appendChild(li);}}
$("osm").onclick=async()=>{$("osm").disabled=true;$("src").textContent="Mengambil data dari OpenStreetMap…";
 const kinds=["townhall","bus_station","hospital","university","marketplace","police","school","bank","place_of_worship","restaurant"];
 const q=`[out:json][timeout:60];nwr["amenity"~"^(${kinds.join("|")})$"]["name"](-6.97,107.54,-6.84,107.74);out center;`;
 const servers=["https://overpass-api.de/api/interpreter","https://maps.mail.ru/osm/tools/overpass/api/interpreter","https://overpass.private.coffee/api/interpreter"],errors=[];
 let ok=false;
 for(const url of servers){const host=new URL(url).hostname;$("src").textContent=`Mengambil data dari ${host}…`;
  try{const res=await fetch(url,{method:"POST",body:new URLSearchParams({data:q}),signal:AbortSignal.timeout(60000)});if(!res.ok)throw new Error("HTTP "+res.status);
   const list=(await res.json()).elements.sort((a,b)=>kinds.indexOf(a.tags.amenity)-kinds.indexOf(b.tags.amenity)).map(e=>[e.tags.name,e.lat??e.center.lat,e.lon??e.center.lon]);
   if(!list.length)throw new Error("data kosong");pts=list;ok=true;$("src").textContent=`Sumber: OpenStreetMap, ${list.length} lokasi di Bandung.`;showPairs();break;}
  catch(err){errors.push(`${host}: ${err.message}`);console.error(host,err);}}
 if(!ok)$("src").textContent="Gagal mengambil data OSM ("+errors.join("; ")+"). Masih memakai data sebelumnya.";
 $("osm").disabled=false;};
showPairs();
function draw(){const lg=$("log").checked,W=Math.max(260,$("ch").clientWidth),H=300,all=rows.flatMap(r=>[r.it,r.rec]).filter(v=>v>0);if(!all.length){$("ch").innerHTML="";return;}
 const t=v=>lg?Math.log10(v):v,lo=lg?t(Math.min(...all)):0,hi=t(Math.max(...all)),xs=rows.map(r=>t(r.n)),x0=Math.min(...xs),x1=Math.max(...xs);
 const X=n=>60+(t(n)-x0)/(x1-x0||1)*(W-80),Y=v=>H-30-(t(v)-lo)/(hi-lo||1)*(H-50);let s=`<svg viewBox="0 0 ${W} ${H}">`;
 for(let i=0;i<=4;i++){const q=lo+(hi-lo)*i/4,v=lg?10**q:q,y=H-30-i/4*(H-50);s+=`<path d="M60 ${y}H${W-20}" stroke="var(--l)"/><text x="2" y="${y+4}">${f(v)} ms</text>`;}
 for(const [k,c] of [["it","var(--a)"],["rec","var(--b)"]]){const p=rows.filter(r=>r[k]>0);s+=`<polyline fill="none" stroke="${c}" stroke-width="2" points="${p.map(r=>X(r.n)+","+Y(r[k])).join(" ")}"/>`+p.map(r=>`<circle cx="${X(r.n)}" cy="${Y(r[k])}" r="3" style="fill:${c}"><title>n=${r.n}: ${f(r[k])} ms</title></circle>`).join("");}
 rows.forEach((r,i)=>{if(i===0||X(r.n)-X(rows[i-1].n)>28)s+=`<text x="${X(r.n)-8}" y="${H-10}">${r.n}</text>`});$("ch").innerHTML=s+"</svg>";}
$("log").onchange=draw;
$("run").onclick=()=>{const sizes=[...new Set($("sizes").value.split(",").map(Number).filter(n=>Number.isInteger(n)&&n>0&&n<=2048))].sort((a,b)=>a-b);
 if(!sizes.length){$("st").textContent="Isi n antara 1 dan 2048";return;}
 const o={alg:$("alg").value,rep:Math.max(1,+$("rep").value||1),leaf:Math.max(1,+$("leaf").value||64)};rows=[];$("tb").innerHTML="";draw();$("run").disabled=true;
 const w=new Worker("worker.js");$("st").textContent="Menghitung…";
 const end=m=>{$("st").textContent=m;$("run").disabled=false;w.terminate();};w.onerror=()=>end("Gagal (memori?), coba n lebih kecil");
 w.onmessage=e=>{const r=e.data;if(!r)return (summary(),end("Selesai"));rows.push(r);$("tb").innerHTML+=`<tr><td>${r.n}</td><td>${f(r.it)}</td><td>${f(r.rec)}</td><td>${r.it&&r.rec?(r.it/r.rec).toFixed(2):"–"}</td><td>${r.same===undefined?"–":r.same?"Ya":"TIDAK"}</td></tr>`;draw();};
 w.postMessage({pts,sizes,o});};
$("csv").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["n,iteratif_ms,strassen_ms\n"+rows.map(r=>[r.n,r.it??"",r.rec??""].join(",")).join("\n")]));a.download="running_time.csv";a.click();};

function summary(){const r=rows.filter(r=>r.it&&r.rec).pop();if(!r)return;const q=r.it/r.rec;
 $("sum").textContent=`Pada n = ${r.n}, ${q>=1?"Strassen":"iteratif"} lebih cepat ${(q>=1?q:1/q).toFixed(2)} kali.`;}
document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>$("sizes").value=b.dataset.s);
$("run").addEventListener("click",()=>$("sum").textContent="");
addEventListener("resize",draw);
