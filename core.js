function mulAdd(A,B,n){const C=new Float64Array(n*n);
 for(let i=0;i<n;i++)for(let k=0;k<n;k++){const a=A[i*n+k];for(let j=0;j<n;j++)C[i*n+j]+=a*B[k*n+j];}return C;}
function add(X,Y,s){const R=new Float64Array(X.length);for(let i=0;i<R.length;i++)R[i]=X[i]+s*Y[i];return R;}
function quad(M,n,r,c){const h=n/2,Q=new Float64Array(h*h);for(let i=0;i<h;i++)Q.set(M.subarray((r*h+i)*n+c*h,(r*h+i)*n+c*h+h),i*h);return Q;}
function strassen(A,B,n,leaf){
 if(n<=leaf||n%2)return mulAdd(A,B,n);
 const h=n/2,a=quad(A,n,0,0),b=quad(A,n,0,1),c=quad(A,n,1,0),d=quad(A,n,1,1),
 e=quad(B,n,0,0),f=quad(B,n,0,1),g=quad(B,n,1,0),k=quad(B,n,1,1),S=(x,y)=>strassen(x,y,h,leaf);
 const p1=S(a,add(f,k,-1)),p2=S(add(a,b,1),k),p3=S(add(c,d,1),e),p4=S(d,add(g,e,-1)),
 p5=S(add(a,d,1),add(e,k,1)),p6=S(add(b,d,-1),add(g,k,1)),p7=S(add(a,c,-1),add(e,f,1));
 const C=new Float64Array(n*n),put=(Q,r,c)=>{for(let i=0;i<h;i++)C.set(Q.subarray(i*h,i*h+h),(r*h+i)*n+c*h)};
 put(add(add(p5,p4,1),add(p6,p2,-1),1),0,0);put(add(p1,p2,1),0,1);put(add(p3,p4,1),1,0);put(add(add(p5,p1,1),add(p3,p7,1),-1),1,1);return C;}
function strassenAny(A,B,n,leaf){let m=n,s=1;while(m>leaf){m=Math.ceil(m/2);s*=2;}const N=m*s;
 if(N===n)return strassen(A,B,n,leaf);
 const pad=M=>{const P=new Float64Array(N*N);for(let i=0;i<n;i++)P.set(M.subarray(i*n,i*n+n),i*N);return P;};
 const R=strassen(pad(A),pad(B),N,leaf),C=new Float64Array(n*n);for(let i=0;i<n;i++)C.set(R.subarray(i*N,i*N+n),i*n);return C;}
function haversine(p,q){const r=Math.PI/180,a=Math.sin((q[1]-p[1])*r/2)**2+Math.cos(p[1]*r)*Math.cos(q[1]*r)*Math.sin((q[2]-p[2])*r/2)**2;return 12742*Math.asin(Math.sqrt(a));}
// D = matriks jarak (km), W = 1/(1+D) = matriks kedekatan. Jika titik kurang dari n, titik diulang.
function build(pts,n){const W=new Float64Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<n;j++)W[i*n+j]=1/(1+haversine(pts[i%pts.length],pts[j%pts.length]));return [W,W];}
// Pasangan lokasi dengan skor agregasi (W x W) tertinggi.
function topPairs(pts,m){const n=Math.min(pts.length,m),[W]=build(pts,n),C=mulAdd(W,W,n),out=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)out.push([C[i*n+j],pts[i][0],pts[j][0]]);return out.sort((a,b)=>b[0]-a[0]).slice(0,5);}
function time(fn,rep){const r=[];let out;for(let x=0;x<rep;x++){let c=0,t=performance.now();do{out=fn();c++;}while(performance.now()-t<20);r.push((performance.now()-t)/c);}
 r.sort((a,b)=>a-b);return [r[r.length>>1],out];}
function bench(pts,n,o){const [A,B]=build(pts,n),res={n};let x,y;
 if(o.alg!=="rec")[res.it,x]=time(()=>mulAdd(A,B,n),o.rep);
 if(o.alg!=="it")[res.rec,y]=time(()=>strassenAny(A,B,n,o.leaf),o.rep);
 if(x&&y)res.same=x.every((v,i)=>Math.abs(v-y[i])<=1e-8*Math.max(1,Math.abs(v)));return res;}
