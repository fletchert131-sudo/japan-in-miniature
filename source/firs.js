import * as T from 'three'
import {shop,tint} from './miniature.js'

function fir(kind){
 const {ran,pick,rod,face,rock,finish}=shop(4119+kind)
 const bark=0x594337,tufts=shop(83917+kind)
 rod([0,-1,0],[0,9.95,0],.213,bark,0,.023,8)
 for(let tier=0;tier<11;tier++){
  const f=tier/11,count=8-Math.floor(f*4)
  for(let j=0;j<count;j++){
   const a=j*6.283/count+1.35*tier+ran()*.38
   const x=Math.cos(a),z=Math.sin(a),h=2.38+f*7.64+ran()*.48
   const len=(.82+ran()*.45)*(2.14-kind*.16)*(1-.85*f)
   const width=len*(.215+ran()*.16),drop=1.18*(1-.82*f)
   const point=(r,w,y)=>[x*r*len-z*w*width,h-drop*r+y,z*r*len+x*w*width]
   const green=pick([0x1c3936,0x18383d,0x2d4940,0x2c4e45])
   for(const s of [-1,1]){
    let prev
    for(let k=0;k<=6;k++){
     const t=k/6,b=(1-Math.abs(t-.59)*1.3)*(.63+ran()*.66)
     const thick=(.46+.2*ran())*(1-.67*f)*(1-.56*t)
     const q=Math.min(1,t*1.11)
     const edge=point(q+ran()*.14,s*b,-drop*(.18+ran()*.25))
     const row=[point(t,0,-drop*.21),edge,point(q,s*b*.94,-drop*.135),point(t,0,thick+.09*Math.sin(k))]
     if(prev){
      face(prev[0],prev[1],row[1],row[0],green,11)
      face(prev[1],prev[2],row[2],row[1],green,11)
      face(prev[2],prev[3],row[3],row[2],tint(0xfffcfc,.904+ran()*.096),12)
     }
     prev=row
    }
    face(prev[0],prev[1],prev[2],prev[3],0xe3e6ee,12)
    if(j%2===0||s===1){
     const rnd=tufts.ran
     for(let i=0;i<3;i++){
      const q=.16*(1-.52*f)*(.84+rnd()*.9)
      const p=point(.69+i*.164,s*(.32+.24*rnd()),-drop*.06)
      rock(...p,q*1.42,q*.86,q*1.42,0xfff8ee,12,6)
      const tip=point(.78+i*.183,s*(.33+.28*rnd()),-drop*(.16+rnd()*.44))
      rod(p,tip,.054,green,11,.011,3)
      if(i>0)rock(...tip,q*.46,q*.39,q*.46,0xfbf7f7,12,4)
     }
    }
   }
  }
 }
 rod([0,9.2,0],[0,10.27,0],.36,0xfaf7ef,12,.056,6)
 return finish()
}

function birch(){
 const {ran,rod,rock,finish}=shop(367)
 function branch(p,angle,len,w,tilt,n){
  const q=[p[0]+Math.sin(angle)*len*tilt,p[1]+len*Math.sqrt(1-tilt*tilt),p[2]+Math.cos(angle)*len*tilt]
  rod(p,q,w,n>2?0x887565:0x66504a,13,w*.61,6)
  const cap=v=>[v[0]-w*.65,v[1]+w*.84,v[2]-.02]
  rod(cap(p),cap(q),w*.84,0xfdf7ef,12,w*.68,5)
  if(n>0){
   branch(q,angle+.45-ran()*.95,len*(.74+ran()*.13),w*.72,Math.max(.09,tilt*.86),n-1)
   for(const e of [-1,1])branch(q,angle+e*(.79+ran()*1.77),len*(.52+ran()*.28),w*.54,.43+ran()*.5,n-1)
  }else {
   rock(...q,.115+ran()*.23,.11+ran()*.2,.24,0xfbf7ef,12,6)
   for(let i=-1;i<=1;i++){
    const tip=[q[0]+Math.cos(angle+i)*.47,q[1]+.12+.3*ran(),q[2]+Math.sin(angle+i)*.47]
    rod(q,tip,.024,0x432b18,0,.012,3)
    rock(...tip,.11,.079+ran()*.114,.128,0xfffefa,12,5)
   }
  }
 }
 branch([0,-.65,0],2.32,3,.355,.116,4)
 return finish()
}
export function forest(points,material){
 const group=new T.Group(),m=new T.Object3D()
 for(let j=0;j<4;j++){
  const trees=points.filter(p=>p.kind===j)
  const mesh=new T.InstancedMesh(j===3?birch():fir(j),material,trees.length)
  trees.forEach(({x,y,z,yaw,h},i)=>{
   m.position.set(x,y,z)
   m.rotation.y=yaw
   m.scale.setScalar(h*.1)
   m.updateMatrix()
   mesh.setMatrixAt(i,m.matrix)
  })
  group.add(mesh)
 }
 return group
}
