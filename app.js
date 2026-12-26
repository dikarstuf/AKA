let pts=window.POINTS,rows=[];const $=i=>document.getElementById(i),f=v=>v===undefined?"–":v<1?v.toPrecision(3):v.toFixed(1);
function showPairs(m=200){$("top").innerHTML="";for(const [s,a,b] of topPairs(pts,m)){const li=document.createElement("li");li.textContent=`${a} dan ${b} (skor ${s.toFixed(2)})`;$("top").appendChild(li);}}
$("src").textContent=pts.length>20?`Sumber: OpenStreetMap, ${pts.length} lokasi di Bandung.`:"Memakai 20 lokasi contoh (koordinat perkiraan), bukan data OSM.";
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

function summary(){showPairs(Math.min(500,rows[rows.length-1].n));
const r=rows.filter(r=>r.it&&r.rec).pop();if(!r)return;
 $("sum").textContent=`Pada n = ${r.n}: ${vonis(r)}`;}
function vonis(r){const lambat=Math.max(r.it,r.rec),cepat=Math.min(r.it,r.rec),p=(lambat-cepat)/lambat*100;
 if(p<5)return `kedua algoritma sama cepat (selisih hanya ${p.toFixed(1)}%, masih dalam batas variasi pengukuran).`;
 return `${r.rec<r.it?"Strassen":"Iteratif"} lebih cepat. Waktunya ${p.toFixed(0)}% lebih singkat (${cepat<1?cepat.toPrecision(2):cepat.toFixed(1)} ms berbanding ${lambat<1?lambat.toPrecision(2):lambat.toFixed(1)} ms).`;}
document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>$("sizes").value=b.dataset.s);
$("run").addEventListener("click",()=>$("sum").textContent="");
addEventListener("resize",draw);

// Penjelasan setiap percobaan 
let opsi;
const angka=x=>x.toLocaleString("id-ID");
const kotak=document.createElement("section");
kotak.innerHTML='<h2>Apa yang terjadi?</h2><div id="desc">Jalankan pengujian untuk melihat penjelasan.</div>';
$("tb").closest("section").after(kotak);
$("run").addEventListener("click",()=>{opsi={alg:$("alg").value,leaf:Math.max(1,+$("leaf").value||64),rep:Math.max(1,+$("rep").value||1)};$("desc").textContent="Menghitung…";});
function jelaskan(){
 const pakaiIt=opsi.alg!=="rec",pakaiRec=opsi.alg!=="it";
 $("desc").innerHTML=`<p>Setiap waktu adalah nilai tengah dari ${opsi.rep} ulangan.</p>`+rows.map(r=>{
  const n=r.n;let m=n,s=1,t=0;while(m>opsi.leaf){m=Math.ceil(m/2);s*=2;t++;}
  let h=`<h3>n = ${n}</h3>`;
  if(pakaiIt)h+=`<p><b class="it">Iteratif:</b> tiga perulangan bersarang melakukan ${angka(n**3)} perkalian. Waktu ${f(r.it)} ms.</p>`;
  if(pakaiRec){
   h+=`<p><b class="st">Strassen:</b> `;
   if(t===0)h+=`n tidak melebihi batas basis ${opsi.leaf}, jadi matriks tidak dipecah dan dihitung dengan cara iteratif (${angka(n**3)} perkalian).`;
   else h+=`${m*s>n?`matriks diberi padding menjadi ${m*s} × ${m*s}, lalu `:"matriks "}dipecah ${t} tingkat sampai submatriks ${m} × ${m}. Ada ${angka(7**t)} perkalian submatriks, total ${angka(7**t*m**3)} perkalian, ditambah penjumlahan dan pengurangan matriks.`;
   h+=` Waktu ${f(r.rec)} ms.</p>`;}
  if(pakaiIt&&pakaiRec){
   h+=`<p><b>Perbandingan:</b> ${t===0?"keduanya menjalankan perhitungan yang sama. ":""}${vonis(r)} Hasil kedua matriks ${r.same?"sama":"berbeda"}.</p>`;}
  return h;}).join("");
}
const ringkasanLama=summary;
summary=function(){ringkasanLama();jelaskan();};

// Tambahan untuk rubrik
$("leaf").value=128;
const infoBox=document.createElement("p");infoBox.id="info";infoBox.hidden=true;
infoBox.style.cssText="margin:8px 0 0;padding:10px;border:1px solid var(--l);border-radius:8px;font-size:14px";
document.querySelector(".chips").after(infoBox);
let infoAktif=null;
const tombol=(teks,ukuran,info)=>{
 const b=document.createElement("button");b.type="button";b.append(teks+" ");
 const i=document.createElement("span");i.textContent="ⓘ";i.title="Penjelasan";i.setAttribute("role","button");i.setAttribute("tabindex","0");i.setAttribute("aria-label","Penjelasan "+teks);i.style.cssText="font-size:13px;opacity:.75;margin-left:4px";
 const buka=e=>{e.stopPropagation();if(infoAktif===teks){infoBox.hidden=true;infoAktif=null;}else{infoBox.innerHTML=`<b>${teks}</b><br>${info}`;infoBox.hidden=false;infoAktif=teks;}};
 i.onclick=buka;i.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();buka(e);}};
 b.onclick=()=>{$("sizes").value=ukuran;$("rep").value=5;};
 b.append(i);document.querySelector(".chips").appendChild(b);};
tombol("Uji lengkap","1,10,20,50,100,200,256,300,500,512,768,1024,2048","Menguji 13 ukuran dari 1 sampai 2048 dengan 5 ulangan. Tujuannya menentukan kelas kompleksitas dari kemiringan grafik (iteratif sekitar n³, Strassen sekitar n^2,807) dan mencari ukuran n tempat Strassen mulai lebih cepat daripada iteratif.");
tombol("Uji padding","256,257,512,513,1024,1025","Membandingkan ukuran yang bisa dibagi dua terus (256, 512, 1024) dengan ukuran yang hanya lebih besar satu (257, 513, 1025). Tujuannya melihat kasus terbaik dan terburuk Strassen secara praktis: ukuran yang tidak pas dibagi dua perlu tambahan baris dan kolom nol (padding), sehingga bisa lebih lambat.");
const gambarLama=draw;
draw=function(){gambarLama();const s=$("ch").querySelector("svg");if(!s)return;
 const [,,w,h]=s.getAttribute("viewBox").split(" ").map(Number);s.setAttribute("viewBox",`0 -18 ${w} ${h+36}`);
 s.insertAdjacentHTML("beforeend",`<text x="2" y="-5">Waktu (ms)</text><text x="${w/2}" y="${h+13}" text-anchor="middle">Ukuran matriks (n)</text>`);};
$("log").onchange=draw;addEventListener("resize",()=>draw());
const kasus=document.createElement("section");
kasus.innerHTML=`<h2>Kasus terbaik dan terburuk</h2><div class="scroll"><table><thead><tr><th>Algoritma</th><th>Terbaik</th><th>Rata-rata</th><th>Terburuk</th></tr></thead>
<tbody><tr><td>Iteratif</td><td>Θ(n³)</td><td>Θ(n³)</td><td>Θ(n³)</td></tr><tr><td>Strassen</td><td>Θ(n^2,807)</td><td>Θ(n^2,807)</td><td>Θ(n^2,807)</td></tr></tbody></table></div>
<p>Jumlah operasi hanya bergantung pada n, bukan isi matriks. Pada Strassen, ukuran yang bisa terus dibagi dua tidak butuh padding; ukuran lain ditambah baris dan kolom nol sehingga kerjanya sedikit lebih banyak.</p>`;
$("tb").closest("section").after(kasus);