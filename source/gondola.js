import * as T from 'three'
import {shop} from './miniature.js'
import {cars,liftSample} from './piste.js'

function coach(){
 const {face,box,rod,rock,finish}=shop(1123)
 const RED=0xf11b0a,DARK=0x171e29,PI=Math.PI
 function at(x,y,z,yaw=0,k=1){
  const ct=Math.cos(yaw),st=Math.sin(yaw)
  const p=(a,b,c)=>[x+(ct*a+st*c)*k,y+b*k,z+(ct*c-st*a)*k]
  p.box=(a,b,c,w,h,d,col,mat=0,roof=col)=>{const q=p(a,b,c);box(q[0],q[1],q[2],w*k,h*k,d*k,col,mat,yaw,roof)}
  p.rod=(a,b,r,col,mat=0,r2=r,n=5)=>rod(p(...a),p(...b),r*k,col,mat,r2*k,n)
  p.rock=(a,b,c,w,h,d,col,mat=0,n=6)=>rock(...p(a,b,c),w*k,h*k,d*k,col,mat,n)
  return p
 }
 const F=at(0,-2.9,0),n=40,side=1
 const power=v=>Math.sign(v)*Math.abs(v)**.58
  const point=(b,e,j)=>{const q=2*PI*j/n;return F(1.55*e*power(Math.cos(q)),b,1.12*e*power(Math.sin(q)))}
  const rings=[[-1.2,.68],[-1.02,.9],[-.43,1],[-.38,1.045],[-.28,1.045],[-.23,1],[.72,.955],[.8,.96],[1.02,.82],[1.12,.5]]
  const colors=[0x35383a,RED,RED,DARK,DARK,0,RED,0xe13429,0xb91b17]
  for(let q=0;q<rings.length-1;q++)for(let j=0;j<n;j++){
   const [b0,e0]=rings[q],[b1,e1]=rings[q+1]
   if(q===5){
    const post=j%10===4||j%10===5||j%10===0
    face(point(b0,e0,j+1),point(b0,e0,j),point(b1,e1,j),point(b1,e1,j+1),post?DARK:0x253845,post?0:10)
   }else face(point(b0,e0,j+1),point(b0,e0,j),point(b1,e1,j),point(b1,e1,j+1),colors[q])
  }
  for(let j=0;j<n;j++){
   face(F(0,1.14,0),point(1.12,.5,j+1),point(1.12,.5,j),null,0xf4ece1)
   face(F(0,-1.2,0),point(-1.2,.68,j),point(-1.2,.68,j+1),null,0x292c2e)
  }
  F.rod([0,1.05,0],[0,1.85,-.24*side],.09,DARK,0,.08,6)
  F.rod([0,1.85,-.24*side],[0,2.86,0],.08,DARK,0,.08,6)
  F.box(0,2.76,0,1.05,.25,.24,0x555d62)
  for(const e of [-.36,.36])F.rod([e,2.98,-.17],[e,2.98,.17],.15,0x272b2d,0,.15,8)
  for(const e of [-.48,.48])F.rod([-.95,1.2,e],[.95,1.2,e],.045,DARK,0,.045,4)
 for(const e of [-1,1]){
  F.box(0,-.77,e*1.087,.64,.18,.042,0xffefe2)
  F.box(0,-.7,e*1.093,.36,.12,.044,RED)
  F.box(0,-.86,e*1.069,1.44,.044,.042,0xf7dec3)
  F.box(0,.72,e*1.06,1.5,.045,.05,DARK)
  F.box(0,.8,e*1.026,1.56,.035,.042,0xff9880)
  for(let j=0;j<3;j++){
   const x=e*(.63+j*.13)
   F.rod([x,-.98,1.187],[x,.46,1.14],.045,[0x143357,0xffc948,0x242f39][j],0,.05)
  }
  F.box(e*.76,-.88,1.14,.54,.1,.23,DARK)
  F.box(e*.76,-.25,1.16,.56,.07,.2,DARK)
  F.rod([e*.66,2.8,0],[e*.66,3.03,0],.065,DARK)
 }
 F.rock(-.25,1.14,0,.74,.089,.51,0xfff5ef,0,10)
 return finish()
}

export function gondolas(group,material){
 const geometry=coach()
 const fleet=Array.from({length:cars},()=>{
  const mesh=new T.Mesh(geometry,material)
  group.add(mesh)
  return mesh
 })
 return (t,shadows)=>{
  fleet.forEach((mesh,j)=>{
   const {point,yaw}=liftSample(j,t)
   mesh.position.fromArray(point)
   mesh.rotation.y=yaw
   shadows[j].set(point[0],point[1]-2.9,point[2])
  })
 }
}
