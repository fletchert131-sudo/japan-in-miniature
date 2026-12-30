import * as T from 'three'
export const mix=(a,b,r)=>a+(b-a)*r
export const sat=v=>Math.min(1,Math.max(0,v))
export const polar=(x,y,z,r,a)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)]
export const iso=(s,y,f)=>[(s+f)*Math.SQRT1_2,y,(f-s)*Math.SQRT1_2]
export const tint=(color,m)=>Math.min(255,Math.floor((color>>16)*m))*65536+Math.min(255,Math.floor((color>>8&255)*m))*256+Math.min(255,Math.floor((color&255)*m))
const pi=Math.PI,tau=2*pi
export function shop(seed){
 const ran=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 const pick=arr=>arr[ran()*arr.length|0]
 let a=new Float32Array(12*120000),ix=new Uint32Array(200000),i=0,n=0
 function room(){
  if(i+48>a.length){let b=new Float32Array(a.length*2);b.set(a);a=b}
  if(n+6>ix.length){let b=new Uint32Array(ix.length*2);b.set(ix);ix=b}
 }
 function v(p,c,k,u,w,nx,ny,nz){
  a[i++]=p[0];a[i++]=p[1];a[i++]=p[2]
  a[i++]=nx;a[i++]=ny;a[i++]=nz
  a[i++]=(c>>16)/255;a[i++]=(c>>8&255)/255;a[i++]=(c&255)/255
  a[i++]=k;a[i++]=u;a[i++]=w
 }
 const norm=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3()
 function face(p,q,r,s,c,k=0,u=0,w=0,U=1,V=1){
  room()
  A.set(q[0]-p[0],q[1]-p[1],q[2]-p[2])
  B.set(r[0]-p[0],r[1]-p[1],r[2]-p[2])
  norm.crossVectors(A,B).normalize()
  let {x,y,z}=norm
  const j=i/12
  v(p,c,k,u,w,x,y,z);v(q,c,k,U,w,x,y,z);v(r,c,k,U,V,x,y,z)
  ix[n++]=j;ix[n++]=j+1;ix[n++]=j+2
  if(s){v(s,c,k,u,V,x,y,z);ix[n++]=j;ix[n++]=j+2;ix[n++]=j+3}
 }
 function box(x,y,z,w,h,d,c,k=0,turn=0,roof=c){
  let ct=Math.cos(turn),st=Math.sin(turn)
  const pt=(l,b,m)=>[x+(ct*l*w+st*m*d)/2,y+b*h,z+(ct*m*d-st*l*w)/2]
  let a=pt(-1,0,1),b=pt(1,0,1),e=pt(1,0,-1),f=pt(-1,0,-1)
  let A=pt(-1,1,1),B=pt(1,1,1),E=pt(1,1,-1),F=pt(-1,1,-1)
  face(a,b,B,A,c,k,0,0,w,h);face(b,e,E,B,c,k,0,0,d,h)
  face(e,f,F,E,c,k,0,0,w,h);face(f,a,A,F,c,k,0,0,d,h)
  face(A,B,E,F,roof,k===3||k===4||k===6?0:k,0,0,w,d)
  if(y>.05)face(f,e,b,a,tint(c,.6))
 }
 function rod(p,q,r,c,k=0,r2=r,N=5){
  const dir=new T.Vector3().fromArray(q).sub(new T.Vector3().fromArray(p)).normalize()
  let X=new T.Vector3(0,1,0)
  if(Math.abs(dir.y)>.94)X.set(0,0,1)
  X.cross(dir).normalize()
  let Y=dir.clone().cross(X)
  let a,b,base
  for(let j=0;j<=N;j++){
   const x=Math.cos(tau*j/N),y=Math.sin(tau*j/N)
   let dx=x*X.x+y*Y.x,dy=x*X.y+y*Y.y,dz=x*X.z+y*Y.z
   let d=[p[0]+dx*r,p[1]+dy*r,p[2]+dz*r],e=[q[0]+dx*r2,q[1]+dy*r2,q[2]+dz*r2]
   if(j){face(a,d,e,r2?b:null,c,k);if(r2&&j>1&&j<N)face(base,b,e,null,c,k)}
   else base=e
   a=d;b=e
  }
 }
 function rock(x,y,z,w,h,d,c,k=0,N=6){
  let top=[x+w*(ran()-.5)*.34,y+h,z],bottom=[x,y-h,z],last
  for(let j=0;j<=N;j++){
   const angle=tau*j/N,dr=.8+.32*ran()
   const p=j===N?first:[x+w*dr*Math.sin(angle),y+(ran()-.5)*.56*h,z+d*dr*Math.cos(angle)]
   if(j){
    face(last,p,top,null,tint(c,.87+ran()*.26),k)
    face(p,last,bottom,null,tint(c,.55+ran()*.31),k)
   }else var first=p
   last=p
  }
 }
 function tree(x,y,z,h,kind='green',rich=1){
  const bark=kind==='snow'?0x504039:0x513327
  rod([x,y-.23,z],[x,y+h*.78,z],h*.043,bark,0,h*.018)
  if(kind==='snow'||kind==='pine'){
   for(let j=0;j<4;j++){
    const b=y+(.14+j*.185)*h,w=h*(.245-j*.036)
    rod([x,b,z],[x,b+h*.385,z],w,0x263e3f,0,0,7)
    if(kind==='snow')rod([x,b+.045*h,z],[x,b+h*.414,z],w*.985,0xf5f7ff,5,0,7)
   }
   return
  }
  const pink=kind==='sakura'
  const leaf=tint(pink?pick([0xffb6c7,0xf4869c,0xffccd1,0xf991af]):pick([0x758846,0x4e7526,0x72932d,0x386541,0x87982a,0x346439]),.88+ran()*.17)
  const R=h*(pink?.415:.32)
  rock(x,y+h*.64,z,R,h*.301,R,tint(leaf,.78),5,7)
  for(let j=0;j<(rich?pink?14:8:3);j++){
   const t=j*2.4,g=ran(),r=R*Math.sqrt(1-g*g)*(.58+.45*ran())
   const p=polar(x,y+h*(.596+g*.29),z,r,t),w=R*(.4+ran()*.39)
   if(j<3&&rich)rod([x,y+h*.3,z],p,h*.025,bark,0,h*.012,4)
   rock(...p,w,w*.84,w,tint(leaf,(.72+.27*g+ran()*.28)),5,5)
   if(rich)for(let l=0;l<(pink?11:5);l++){
    const a=l*2.399963,dy=l/(pink?11:5),dx=Math.sqrt(1-dy*dy)
    const [sx,sy,sz]=polar(p[0],p[1]+(dy-.22)*w,p[2],dx*w*.74,a)
    const q=w*(.23+.14*Math.cos(a*11))
    const color=tint(leaf,.92+dy*.18+Math.cos(a*4)*.096)
    face([sx-q,sy,sz],[sx,sy-q*.6,sz+q],[sx+q,sy,sz],[sx,sy+q,sz-q],color,5)
    face([sx,sy,sz-q],[sx,sy+q*.88,sz],[sx,sy,sz+q],null,color,5)
   }
  }
 }
 function finish(){
  const g=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(a.slice(0,i),12)
  g.setIndex(new T.BufferAttribute(ix.slice(0,n),1))
  for(const [key,n,offset] of [['position',3,0],['normal',3,3],['dye',3,6],['detail',3,9]])g.setAttribute(key,new T.InterleavedBufferAttribute(buffer,n,offset))
  g.computeBoundingSphere()
  return g
 }
 return {ran,pick,face,box,rod,rock,tree,finish}
}
