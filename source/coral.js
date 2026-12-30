import * as T from 'three'
import {shop,tint,iso} from './miniature.js'

const tau=2*Math.PI
function soften(g,strength){
 const {position,normal}=g.attributes
 const corners=new Map(),all=[],v=new T.Vector3(),n=new T.Vector3()
 for(let i=0;i<position.count;i++){
  v.fromBufferAttribute(position,i).multiplyScalar(16384).round()
  const key=(v.x*131072+v.y)*131072+v.z
  if(!corners.has(key))corners.set(key,new T.Vector3())
  const avg=corners.get(key)
  avg.add(n.fromBufferAttribute(normal,i))
  all.push(avg)
 }
 for(let i=0;i<all.length;i++){
  n.fromBufferAttribute(normal,i).lerp(all[i].normalize(),strength).normalize()
  normal.setXYZ(i,n.x,n.y,n.z)
 }
 return g
}
function plates(seed,color){
 const {ran,face,rod,rock,finish}=shop(seed)
 rod([0,-.18,0],[0,.63,0],.21,0x725442,21,.098,7)
 for(let tier=0;tier<3;tier++){
  const v=.29+.228*tier,r=(1.14-tier*.155)*(.93+ran()*.14),a=tier*2.47+seed
  const x=Math.cos(a)*.27,z=Math.sin(a)*.27
  let prev
  for(let j=0;j<=89;j++){
   const q=j*tau/89
   const outer=1+.064*Math.cos(q*7+a)+.053*Math.sin(q*11)+.054*Math.cos(q*19+a)+.025*Math.sin(q*23)+.013*Math.sin(q*39+a)
   const roll=.074*Math.sin(q*4+a)+.025*Math.sin(q*11-a)+.032*Math.cos(q+a)
   const row=[[.003,-.24],[.6,-.09],[.918,.019],[1,.044],[.965,.084],[.76,.049],[.51,.008],[.16,-.12],[.003,-.14]].map(([w,y])=>[x+r*w*outer*Math.sin(q),v+y+roll*w,z+r*w*outer*Math.cos(q)])
   if(j)for(let k=1;k<row.length;k++){
    const c=k<=3?tint(color,.57):k===4?0xffdfab:k===5?tint(color,1.25):color
    face(prev[k-1],row[k-1],row[k],prev[k],c,22)
   }
   if(j<89){
    const p=row[4]
    rock(...p,.046,.031+ran()*.034,.038,0xffda97,22,5)
   }
   prev=row
  }
 }
 return soften(finish(),.53)
}

function staghorn(seed,color){
 const {ran,rod,rock,finish}=shop(seed)
 function twig(p,a,dy,len,r,n){
  const t=Math.sqrt(1-dy*dy)*len,q=[p[0]+Math.cos(a)*t,p[1]+len*dy,p[2]+Math.sin(a)*t]
  const c=tint(color,(1.24-.15*n)*(.89+.17*ran()))
  rod(p,q,r,c,21,r*.74,5)
  if(!n){
   const tip=[q[0]+t*.21*Math.cos(a),q[1]+.064,q[2]+t*.21*Math.sin(a)]
   rod(q,tip,r*.78,0xffdea5,21,r*.49,5)
   rock(...tip,r*.55,r*.51,r*.53,0xffefcf,21,5)
   return
  }
  twig(q,a+ran()-.5,.72+ran()*.27,len*.77,r*.73,n-1)
  if(n>1||ran()<.6)twig(q,a+.92+ran()*3.8,.39+ran()*.53,len*.696,r*.61,n-1)
 }
 for(let i=0;i<7;i++){
  const a=i*2.4
  twig([.16*Math.cos(a),-.065,.16*Math.sin(a)],a,.27+ran()*.43,.42+ran()*.16,.107,3)
 }
 return soften(finish(),.76)
}
function sponge(seed){
 const {ran,face,pick,finish}=shop(seed)
 for(let j=0;j<11;j++){
  const a=j*2.41,w=.104+.095*ran(),h=.38+ran()*.72
  const x=Math.cos(a)*.18*Math.sqrt(j),z=Math.sin(a)*.18*Math.sqrt(j)
  let prev
  const c=pick([0xd2592b,0xd57626,0xc84d53])
  for(let k=0;k<=14;k++){
   const v=k*tau/14
   const row=[[-.15,.79],[h*.44,.84],[h,1],[h+.021,.72],[h*.55,.5]].map(([y,r])=>[x*(.81+.54*y)+w*r*Math.cos(v),y+.021*Math.sin(4*v),z*(.81+.54*y)+w*r*Math.sin(v)])
   if(k)for(let l=1;l<row.length;l++)face(prev[l-1],row[l-1],row[l],prev[l],l===3?0xffb745:l===4?0x5e251e:c,21)
   prev=row
  }
 }
 return finish()
}
function brain(seed,color){
 const {ran,face,finish}=shop(seed)
 for(let i=0;i<6;i++){
  const a=2.4*i,r=i?.17+ran()*.37:.72
  const x=i?.55*Math.cos(a):0,z=i?.55*Math.sin(a):0
  let prev
  for(let j=0;j<=7;j++){
   const y=j*.334-.764,w=r*Math.cos(y),row=[]
   for(let k=0;k<=16;k++){
    const q=tau*k/16
    row.push([x+Math.cos(q)*w,r*(.44+Math.sin(y)),z+Math.sin(q)*w])
    if(k&&prev)face(prev[k-1],row[k-1],row[k],prev[k],color,23)
   }
   prev=row
  }
 }
 return soften(finish(),.91)
}
function thicket(seed,color,fan){
 const {ran,rock,rod,finish}=shop(seed)
 const bud=fan?0xffbaa2:0xffedc6
 const detail=shop(seed+952).ran
 function sprout(q,a,r,length,spread,c){
  const tip=[q[0]+length*spread*Math.cos(a),q[1]+length,q[2]+length*spread*Math.sin(a)]
  rod(q,tip,r,c,21,r*.84,6)
  rock(...tip,r*.858,r*1.01,r*.87,bud,24,6)
 }
 function branch(p,a,spread,span,r,n){
  const rot=a+ran()*.58-.29
  const v=Math.sqrt(1-spread*spread),q=[p[0]+Math.cos(rot)*span*spread,p[1]+v*span,p[2]+Math.sin(rot)*span*spread*(fan?.27:1.)]
  const c=tint(color,(1.12-.11*n)*(.91+.24*ran()))
  rod(p,q,r,c,21,r*.79,7)
  for(let j=0;j<(n>2?2:3);j++){
   const t=.25+j*.273+.15*detail(),u=rot+j*2.4+detail()*.73
   const base=p.map((v,i)=>v*(1-t)+t*q[i])
   sprout(base,u,r*.52,span*(.135+.21*detail()),1.24+detail(),tint(c,1.1))
  }
  rock(...q,r*.91,r*.85,r*.95,c,21,6)
  if(n===0){
   sprout(q,rot,r*.82,span*.27,.44,bud)
   return
  }
  branch(q,rot,.25+spread*.47,span*.787,r*.756,n-1)
  branch(q,rot+(ran()<.5?1:-1)*(1.42+ran()*1.69),.21+.57*ran(),span*(.51+.28*ran()),r*.637,n-1)
 }
 for(let j=0;j<13;j++){
  const a=2.4*j
  branch([.3*Math.cos(a),-.18,.3*Math.sin(a)*(fan?.16:1)],a,.28+ran()*.65,.44+ran()*.212,fan?.068:.095,4)
 }
 return soften(finish(),.82)
}

function crowns(){
 const {ran,rock,pick,finish}=shop(774)
 for(let i=0;i<31;i++){
  const q=i*2.4,r=.33*Math.sqrt(i/31),h=.11+.13*ran()
  rock(Math.sin(q)*r,.178-r*r*1.5+ran()*.13,Math.cos(q)*r,h,h*.86,h,pick([0x8da336,0x56881d,0x88a930,0x649129,0x3d7729]),25,6)
 }
 return finish()
}

export function garden({bottom,grove},material){
 const group=new T.Group(),m=new T.Object3D()
 const {rock,ran,pick,finish}=shop(97773)
 const batches=Array.from({length:12},()=>[])
 function colony(s,f,r,height,kind){
  if(Math.abs(s)+Math.abs(f)+r*1.8>70)return
  const base=bottom(s,f)
  if(base>-.94)return
  const h=Math.min(height,-base-.7),p=iso(s,base,f)
  if(h>.3)for(let j=0;j<4;j++){
   const a=2.4*j+1,rw=j?.61:.85
   rock(p[0]+Math.sin(a)*r*.32,base+.23*h,p[2]+Math.cos(a)*r*.32,r*rw,h*(j?.62:.88),r*rw,pick([0x726642,0x92714c,0x705c49,0x736c46,0x71856a]),20,9)
  }
  const add=(g,q,y,b,k)=>batches[k].push([...iso(g,y,q),b,ran()*tau])
  add(s,f,base+.83*h,r,kind)
  if(r>.66&&s>-3&&s<15&&f>30&&f<53){
   for(let j=0;j<6;j++){
    const a=j*2.4+s,b=.54+.31*ran()
    add(s+Math.cos(a)*r*b,f+Math.sin(a)*r*b,base+h*.58,r*(.31+.39*ran()),pick([0,1,1,2,3,4,5,6,7]))
   }
  }
 }
 for(const item of [
  [.39,43.7,1.56,1.62,0],[1.39,44.48,1.04,1.29,9],[2.08,45.9,1.22,1.57,11],
  [2.89,46.39,1.16,1.37,5],[3.38,45.7,.83,1.42,4],[4.12,46.46,1.04,1.81,9],
  [3.5,43.35,1.31,1.16,0],[.966,42.32,1.48,1.5,7],[.74,39.11,1.57,2.29,0],
  [9.51,45.65,1.13,1.06,0],[10.75,46.04,1.22,1.13,10],[8.52,44.37,.89,.91,2],
  [11.92,42.84,1.73,1.46,1],[10.99,40.73,1.46,1.18,6],[12.5,36.3,1.62,2.46,5],
  [5.37,40,1.8,.74,6],[3.25,46.52,.87,2.13,11],[8.25,46.64,.702,1.88,9],[9.54,46.85,.946,1.924,10],[1.54,42.62,1.03,.774,10],[3.23,44.27,.848,1.09,9],[2.32,35.4,1.55,1.1,1],[4.6,33.47,1.77,1.33,0]
 ])colony(...item)
 const reefs=[[-30,34,9,5],[-13,48,9,8],[25,36,11,7],[37,22,9,7],[2,59,8,4],[48,12,6,4],[4,27,17,9],[-7,39,6,9],[17,34,5,12],[12,51,5,4]]
 for(let i=0;i<254;i++){
  const [a,b,x,y]=pick(reefs)
  const s=a+(ran()-.5)*2*x,f=b+(ran()-.5)*2*y
  if(f>32&&f<54&&s>-.8&&s<12.65)continue
  const size=.27+ran()**1.4*1.36
  colony(s,f,size,size*(.36+ran()*.92),pick([0,1,2,3,4,5,6,7]))
 }
 for(let j=0;j<1800;j++){
  const s=-13+36*ran(),f=21+ran()*35,q=ran()*.43
  if(Math.abs(s)+f>69)continue
  rock(...iso(s,bottom(s,f)+q*.14,f),q,q*.59,q*.77,pick([0xa49679,0xac9677,0xc9b591,0x5b8374]),20,6)
 }
 for(const [x,y,z,h] of grove)batches[8].push([x,y,z,h,ran()*tau])
 const geometry=[plates(275,0xc49739),plates(875,0x779c65),staghorn(994,0xe1a156),staghorn(351,0xef7196),brain(818,0x999e49),sponge(55),brain(44,0x55aa92),staghorn(417,0xa48ae1),crowns(),thicket(889,0xffb347,false),thicket(33,0xff5d47,true),thicket(122,0xfa7793,false)]
 const bed=finish()
 group.add(new T.Mesh(bed,material))
 batches.forEach((items,i)=>{
  const mesh=new T.InstancedMesh(geometry[i],material,items.length)
  items.forEach(([x,y,z,r,yaw],j)=>{
   m.position.set(x,y,z)
   m.rotation.y=yaw
   m.scale.setScalar(r)
   m.updateMatrix()
   mesh.setMatrixAt(j,m.matrix)
  })
  group.add(mesh)
 })
 return group
}
