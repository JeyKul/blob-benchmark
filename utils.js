export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export const dpr = () => window.devicePixelRatio || 1;
export function hslToRgb(h, s, l) {
  let r,g,b;
  if (s===0) r=g=b=l;
  else {
    const hue2rgb = (p,q,t)=>{ if (t<0) t+=1; if (t>1) t-=1; if(t<1/6) return p+(q-p)*6*t; if(t<1/2) return q; if(t<2/3) return p+(q-p)*(2/3-t)*6; return p; };
    const q = l<0.5 ? l*(1+s) : l + s - l*s;
    const p = 2*l - q;
    r = hue2rgb(p,q,h+1/3); g = hue2rgb(p,q,h); b = hue2rgb(p,q,h-1/3);
  }
  return [r,g,b];
}
export function mat4_identity(){ return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
export function mat4_perspective(fovyDeg, aspect, near, far){ const f=1.0/Math.tan(fovyDeg*Math.PI/180/2); const nf=1/(near-far); const out=new Float32Array(16); out[0]=f/aspect; out[5]=f; out[10]=(far+near)*nf; out[11]=-1; out[14]=(2*far*near)*nf; out[15]=0; return out; }
export function mat4_lookAt(eye,center,up){ const [ex,ey,ez]=eye,[cx,cy,cz]=center,[ux,uy,uz]=up; let zx=ex-cx, zy=ey-cy, zz=ez-cz; let l=Math.hypot(zx,zy,zz); zx/=l; zy/=l; zz/=l; let xx=uy*zz-uz*zy, xy=uz*zx-ux*zz, xz=ux*zy-uy*zx; l=Math.hypot(xx,xy,xz); xx/=l; xy/=l; xz/=l; let yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx; const out=new Float32Array(16); out[0]=xx; out[1]=yx; out[2]=zx; out[3]=0; out[4]=xy; out[5]=yy; out[6]=zy; out[7]=0; out[8]=xz; out[9]=yz; out[10]=zz; out[11]=0; out[12]=-(xx*ex+xy*ey+xz*ez); out[13]=-(yx*ex+yy*ey+yz*ez); out[14]=-(zx*ex+zy*ey+zz*ez); out[15]=1; return out; }
export function mat4_translate(m, v){ const out=new Float32Array(m); out[12]=m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12]; out[13]=m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13]; out[14]=m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]; out[15]=m[3]*v[0]+m[7]*v[1]+m[11]*v[2]+m[15]; return out;}
export function mat4_scale(m,s){ const out=new Float32Array(m); out[0]*=s[0]; out[1]*=s[0]; out[2]*=s[0]; out[3]*=s[0]; out[4]*=s[1]; out[5]*=s[1]; out[6]*=s[1]; out[7]*=s[1]; out[8]*=s[2]; out[9]*=s[2]; out[10]*=s[2]; out[11]*=s[2]; return out; }
export function mat4_rotateY(m,rad){ const s=Math.sin(rad), c=Math.cos(rad); const r=new Float32Array([c,0,s,0,0,1,0,0,-s,0,c,0,0,0,0,1]); return mat4_mul(m,r); }
export function mat4_rotateX(m,rad){ const s=Math.sin(rad), c=Math.cos(rad); const r=new Float32Array([1,0,0,0,0,c,-s,0,0,s,c,0,0,0,0,1]); return mat4_mul(m,r); }
export function mat4_mul(a,b){ const out=new Float32Array(16); for(let i=0;i<4;i++){ for(let j=0;j<4;j++){ let s=0; for(let k=0;k<4;k++) s+=a[i*4+k]*b[k*4+j]; out[i*4+j]=s; } } return out; }
