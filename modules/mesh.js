// modules/mesh.js - icosphere generator (same as before), returns mesh with bind and indexCount
export function createIcosphereMesh(subdiv=2){
  // Build normalized icosphere positions & indices (CPU)
  const t = (1 + Math.sqrt(5))/2;
  let verts = [
    -1,t,0, 1,t,0, -1,-t,0, 1,-t,0,
    0,-1,t, 0,1,t, 0,-1,-t, 0,1,-t,
    t,0,-1, t,0,1, -t,0,-1, -t,0,1
  ];
  let indices = [
    0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,
    1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,
    3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,
    4,9,5,2,4,11,6,2,10,8,6,7,9,8,1
  ];
  const normalize = (x,y,z) => { const l=Math.hypot(x,y,z); return [x/l, y/l, z/l]; };
  const midCache = {};
  const getMid = (i1,i2) => {
    const key = i1<i2?`${i1}_${i2}`:`${i2}_${i1}`;
    if (midCache[key] !== undefined) return midCache[key];
    const v1=[verts[3*i1], verts[3*i1+1], verts[3*i1+2]];
    const v2=[verts[3*i2], verts[3*i2+1], verts[3*i2+2]];
    const m = normalize((v1[0]+v2[0])/2, (v1[1]+v2[1])/2, (v1[2]+v2[2])/2);
    verts.push(m[0], m[1], m[2]);
    const idx = verts.length/3 - 1; midCache[key] = idx; return idx;
  };
  for (let s=0;s<subdiv;s++){
    const newIdx = [];
    for (let i=0;i<indices.length;i+=3){
      const a=indices[i], b=indices[i+1], c=indices[i+2];
      const ab=getMid(a,b), bc=getMid(b,c), ca=getMid(c,a);
      newIdx.push(a,ab,ca, b,bc,ab, c,ca,bc, ab,bc,ca);
    }
    indices = newIdx;
  }
  // return raw arrays; actual GL buffers created by blurbox module on demand
  return { positions: new Float32Array(verts), indices: new Uint32Array(indices), boundsRadius: 1.0 };
}
