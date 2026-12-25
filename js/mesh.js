// Compact mesh format for models/*.bin. Each triangle is one byte: which recent edge it grows from and which
// corner it adds. New corners are stored as small corrections to a guess, so most take 5 to 6 bytes.
const unpackMesh=(buf,at,nv,ni,b,step)=>{
  const u=new Uint8Array(buf); let p=at; const vi=()=>{ let r=0,s=0,c; do{ c=u[p++]; r+=(c&127)*2**s; s+=7; }while(c&128); return r; }, zz=()=>{ const n=vi(); return n&1?-(n+1)/2:n/2; };
  const nt=ni/3, codes=p; p+=nt; const idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni), q=new Int32Array(nv*3), E=new Int32Array(45), V=new Int32Array(14); let en=0,vn=0,next=0,o=0;
  const fresh=(x,y,z)=>{ const i=next++, j=i*3; q[j]=x+zz(); q[j+1]=y+zz(); q[j+2]=z+zz(); return i; }, edge=(a,c,d)=>{ const k=en%15*3; E[k]=a; E[k+1]=c; E[k+2]=d; en++; }, vert=i=>{ V[vn%14]=i; vn++; };
  const loose=()=>{ const r=vi(); if(r) return next-r; const l=(next-1)*3; return next?fresh(q[l],q[l+1],q[l+2]):fresh(0,0,0); };
  for(let t=0;t<nt;t++){ const c=u[codes+t], e=c>>4, k=c&15; let A,B,C;
    if(e===15){ A=loose(); B=loose(); C=loose(); vert(A); vert(B); vert(C); edge(B,A,C); edge(C,B,A); edge(A,C,B); }
    else { const s=((en-1-e)%15+15)%15*3; A=E[s]; B=E[s+1]; const D=E[s+2]*3, a=A*3, d=B*3;
      if(k===0){ C=fresh(q[a]+q[d]-q[D],q[a+1]+q[d+1]-q[D+1],q[a+2]+q[d+2]-q[D+2]); vert(C); } else if(k===15){ C=next-vi(); vert(C); } else C=V[((vn-k)%14+14)%14];
      edge(A,C,B); edge(C,B,A); }
    idx[o++]=A; idx[o++]=B; idx[o++]=C; }
  const pos=new Float32Array(nv*3); for(let i=0;i<nv*3;i++) pos[i]=b[i%3]+q[i]*step;
  const nor=new Int8Array(nv*4); for(let i=0;i<nv;i++){ let x=(u[p++]-127)/127,y=(u[p++]-127)/127; const z=1-Math.abs(x)-Math.abs(y); if(z<0){ const X=x; x=(1-Math.abs(y))*(X<0?-1:1); y=(1-Math.abs(X))*(y<0?-1:1); } const l=127/Math.hypot(x,y,z); nor[i*4]=x*l; nor[i*4+1]=y*l; nor[i*4+2]=z*l; }
  const tis=new Uint8Array(nv); for(let i=0,f=0;i<nv;f^=1){ const n=vi(); if(f) tis.fill(1,i,i+n); i+=n; }
  return {idx,pos,nor,tis,end:p};
};
