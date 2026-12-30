import * as T from 'three'
import {iso,shop} from './miniature.js'

const TAU=2*Math.PI
const ease=x=>T.MathUtils.smoothstep(x,0,1)
function shape(){
 const points=[],params=[],indices=[]
 function patch(n,m,kind,point){
  const base=points.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/m
   points.push(...point(u,v))
   params.push(kind,u,v)
   if(!i||!j)continue
   const a=base+j*(n+1)+i
   indices.push(a-n-2,a-1,a,a-n-2,a,a-n-1)
  }
 }
 function ball(x,y,z,w,h,d,k){
  patch(24,14,k,(u,v)=>{
   const a=TAU*u,b=(v-.5)*Math.PI
   return [x+w*Math.cos(b)*Math.cos(a),y+h*Math.sin(b),z+d*Math.cos(b)*Math.sin(a)]
  })
 }
 function loft(sections,k,n=32,side=0){
  const seg=sections.length-1
  const at=(i,j)=>sections[Math.max(0,Math.min(i,seg))][j]
  patch(n,seg*4,k,(u,v)=>{
   const i=Math.min(seg-1,Math.floor(v*seg)),t=v*seg-i
   const sample=j=>{
    const a=at(i-1,j),b=at(i,j),c=at(i+1,j),d=at(i+2,j)
    return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
   }
   const l=sample(0),h=sample(1),w=sample(2),d=sample(3),a=u*TAU
   if(side)return [sample(4)+w*Math.cos(a),h+d*Math.sin(a),side*l]
   return [l,h+w*Math.cos(a),d*Math.sin(a)]
  })
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('detail',new T.Float32BufferAttribute(params,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
 }
 return {patch,ball,loft,finish}
}
export function turtleMesh(){
 const {patch,loft,ball,finish}=shape()
 const shell=(a,r)=>{
  const rear=.5-.5*Math.cos(a)
  const trim=1-.014*(.5+.5*Math.cos(22*a))*r**6
  const x=1.44*Math.cos(a)*trim*(1+.087*rear)*r
  const z=1.058*Math.sin(a)*r*trim*(1+.133*Math.cos(a))
  return [x,z]
 }
 patch(128,42,30,(u,v)=>{
  const r=Math.sin(v*1.55),a=TAU*u
  const [x,z]=shell(a,r)
  return [x,.541*Math.cos(v*1.55)**1.32+.043*(1-Math.abs(z))-.056*x+.037*r**9-.072*r**4,z]
 })
 patch(128,19,31,(u,v)=>{
  const a=TAU*u,r=Math.sin(v*1.55),[x,z]=shell(a,r)
  return [x,-.298*Math.cos(v*1.55)**.76-.055*x-.015,z]
 })
 patch(128,6,38,(u,v)=>{
  const a=TAU*u,[x,z]=shell(a,1)
  return [x*(.998+.008*Math.sin(v*Math.PI)),.038*(1-Math.abs(z))-.055*x+.021-v*.129,z*(.998+.008*Math.sin(v*Math.PI))]
 })
 loft([[.92,-.072,.21,.38],[1.26,-.061,.24,.297],[1.51,.005,.2,.217],[1.78,.093,.197,.194],[1.91,.143,.147,.166]],32)
 loft([[1.62,.107,.116,.137],[1.78,.161,.212,.21],[1.958,.19,.243,.241],[2.077,.196,.219,.221],[2.179,.18,.189,.196],[2.265,.152,.153,.151],[2.317,.132,.096,.104],[2.34,.107,.052,.063],[2.348,.093,.003,.003]],35,48)
 loft([[-1.24,-.061,.157,.163],[-1.48,-.074,.103,.085],[-1.69,-.113,.021,.017]],32)
 for(const side of [-1,1]){
  loft([[.49,-.093,.19,.114,.93],[.76,-.076,.325,.155,1.067],[1.12,-.09,.372,.12,1.23],[1.49,-.129,.34,.096,1.24],[1.87,-.201,.277,.061,1.083],[2.21,-.244,.184,.04,.844],[2.52,-.232,.078,.028,.514],[2.632,-.19,.018,.011,.37]],33,28,side)
  loft([[.385,-.132,.132,.086,-1.065],[.627,-.137,.257,.102,-1.204],[.841,-.174,.328,.084,-1.335],[1.019,-.206,.241,.055,-1.429],[1.156,-.221,.023,.013,-1.529]],34,22,side)
  ball(2.077,.246,side*.204,.098,.081,.049,32)
  ball(2.083,.24,side*.237,.078,.064,.031,36)
  ball(2.092,.243,side*.252,.062,.056,.023,37)
  ball(2.109,.264,side*.273,.013,.013,.005,39)
  ball(2.301,.229,side*.061,.013,.014,.013,37)
  patch(24,3,37,(u,v)=>{
   const x=2.083+u*.261
   const w=.21-u*.046-u*u*.101
   return [x,.128-.027*Math.sin(u*Math.PI)-u**5*.022+.012*v,side*(w+.003*v)]
  })
 }
 return finish()
}
export const turtleCycle=27.7
export function passage(t,j,dive){
 const a=TAU*((t-4.57)/turtleCycle+[0,.32,.681][j]),swing=t*(1.83+j*.147)-1.66+j*2.3
 const s=6.756+3.75*Math.sin(a)
 const f=39.86+3.52*Math.cos(a)+2.25*(1-ease((dive-.49)/.42))
 const close=ease((dive-.45)/.51)
 const shoal=ease((-Math.sin(a)-.25)/.53)*.949+ease((Math.sin(a)-.247)/.42)*.84
 const y=-1.795-.028*j-close*(1.201+.02*j-shoal-.24*ease(-Math.cos(a)))+.082*Math.sin(swing-.41)
 const yaw=Math.PI/4+Math.atan2(3.52*Math.sin(a),3.75*Math.cos(a))
 return {s,y,f,yaw,scale:[1,.794,.687][j],beat:swing,bank: .174+.098*Math.sin(a*2+.36),pitch:.043+.054*Math.cos(swing)-.16*Math.sin(close*Math.PI)}
}
function fishMesh(){
 const {patch,finish}=shape()
 patch(16,19,40,(u,v)=>{
  const w=Math.sin(v*Math.PI)**.685*(1.17-v*.49)
  const a=TAU*u
  return [v*1.6-.68,w*.485*Math.sin(a),w*.183*Math.cos(a)]
 })
 patch(9,10,41,(u,v)=>{
  const y=(v-.5)*2
  return [-.55-u*(.315+.28*y*y),y*(.101+u*.33),.017*Math.cos(u*3.)]
 })
 for(const e of [-1,1]){
  patch(14,5,42,(u,v)=>{
   const k=Math.sin(u*Math.PI)
   return [.59-u*1.19,.335*e*k**.64+e*v*(.21+.21*u)*k**.52,.006]
  })
  patch(7,4,43,(u,v)=>[.27-.46*u-.17*v,-.029-.2*v+.09*u,e*(.16+u*.22)])
 }
 return finish()
}

export const shoals=[
 [6.83,40.35,-5.15,1.88,1.01,16,19,0,.182],
 [9.53,31.15,-2.95,5.46,1.13,24,29,1,.257,true],
 [6.6,30.14,-2.51,9.1,1.8,33,42,2,.224],
 [13.15,31.32,-2.37,4.01,1.06,18,14,3,.251,true],
 [1.62,30.38,-2.37,5.37,1.51,21,18,3,.327,true],
 [6.96,43.07,-5.01,1,.74,15,8,4,.183],
 [-11,31,-2,10.2,3.4,47,20,0,.24],
 [21.4,28,-1.75,6.15,2.26,28,22,1,.238]
]
export function shoalTrack(row,seed,t){
 const [s,f,y,w,d,period]=row
 const a=TAU*(t/period+seed[0]),tail=t*seed[4]+seed[2]*17
 const x=s+(w+seed[1])*Math.sin(a)+seed[3]*.24
 const z=f+(d+.43*seed[2])*Math.cos(a)
 const h=y+(y<-4?.43:1)*(seed[3]*.46+.155*Math.sin(tail*.317)+.22*Math.cos(a*3))
 const yaw=Math.PI/4+Math.atan2((d+.43*seed[2])*Math.sin(a),(w+seed[1])*Math.cos(a))
 if(row[9]){
  const theta=(x-6.756)/9,r=39.86-z
  return {x:6.756+r*Math.sin(theta),z:39.86-r*Math.cos(theta),h,yaw:yaw-theta,tail}
 }
 return {x,z,h,yaw,tail}
}
export function marine(uniforms,vertexShader,fragmentShader){
 const group=new T.Group()
 const geo=turtleMesh(),bodies=[]
 const make=(g,define,n)=>{
  const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:{[define]:1},side:T.DoubleSide})
  const mesh=new T.InstancedMesh(g,mat,n)
  g.setAttribute('pulse',new T.InstancedBufferAttribute(new Float32Array(n*3),3))
  mesh.frustumCulled=false
  group.add(mesh)
  return mesh
 }
 const turtle=make(geo,'TURTLE',3),m=new T.Object3D()
 const {ran}=shop(76)
 for(const row of shoals){
  const phase=ran()
  for(let i=0;i<row[6];i++)bodies.push([row,[phase+.24*ran(),ran()-.5,ran()*2-1,ran()*2-1,6+ran()*4,.72+ran()*.55]])
 }
 const fish=make(fishMesh(),'FISH',bodies.length)
 function advance(t,dive){
  for(let i=0;i<3;i++){
   const {s,y,f,yaw,scale,beat,bank,pitch}=passage(t,i,dive)
   m.position.fromArray(iso(s,y,f))
   m.rotation.set(bank,yaw,pitch,'YZX')
   m.scale.setScalar(scale);m.updateMatrix()
   turtle.setMatrixAt(i,m.matrix)
   geo.attributes.pulse.setXYZ(i,beat,bank,i)
   uniforms.swimmers.value[i].copy(m.position)
  }
  bodies.forEach(([row,seed],i)=>{
   const {x,z,h,yaw,tail}=shoalTrack(row,seed,t)
   m.position.fromArray(iso(x,h,z))
   m.rotation.set(.11*Math.sin(tail*.21),yaw,.111*Math.cos(tail*.34),'YZX')
   m.scale.setScalar(row[8]*seed[5])
   m.updateMatrix()
   fish.setMatrixAt(i,m.matrix)
   fish.geometry.attributes.pulse.setXYZ(i,tail,row[7],seed[3])
  })
  for(const mesh of [fish,turtle])mesh.geometry.attributes.pulse.needsUpdate=mesh.instanceMatrix.needsUpdate=true
 }
 return {group,advance,turtle,fish,bodies}
}
