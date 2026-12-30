import * as T from 'three'
import {shop,iso} from './miniature.js'
const pi=Math.PI
export const routes=[
 [-2.01,13.2,5.62,4.7,1.06,48],
 [8,-4.95,19.7,5.73,1.02,-85],
 [25.8,13.86,6.12,4.89,.33,48]
]
export function sailing(i,t){
 const [s,f,w,h,start,period]=routes[i],rate=2*pi/period,a=start+t*rate
 const u=s+w*Math.cos(a),z=f+h*Math.sin(a)
 const ds=-w*rate*Math.sin(a),df=h*rate*Math.cos(a)
 return {u,z,course:pi*.25-Math.atan2(df,ds),speed:Math.hypot(ds,df),ds,df}
}
function hull(kit,launch,trim){
 const {face,rod}=kit
 const W=launch?3.71:1.83,D=launch?1.15:.54
 const plank=launch?.89:.46
 for(const side of [-1,1]){
  const p=(j,y)=>{
   const x=j/10
   const section=(1-Math.abs(x)**(x>0?2.01:4))**(x>0?.82:.46)
   return [x*W*(.948+y*.052),-.19+y*(plank+.19)+.16*Math.abs(x)**3,D*side*section*(.81+.19*y)]
  }
  for(let j=-10;j<10;j++){
   for(const [y,a,c] of [[0,.4,0x23394b],[.4,.54,trim],[.54,.93,0xffefd6],[.93,1,trim]])face(p(j,y),p(j+1,y),p(j+1,a),p(j,a),c)
   rod(p(j,1),p(j+1,1),.034,0x6e3724,0,.034,4)
   const A=p(j,.77),B=p(j+1,.77)
   face(A,B,[B[0],B[1],0],[A[0],A[1],0],0x885338,4)
  }
 }
}
function steamer(){
 const kit=shop(404),{box,rod}=kit
 const porcelain=0xffefda,navy=0x264458,ruby=0xd34423
 hull(kit,true,ruby)
 box(-.28,.638,0,4.75,1.23,1.91,porcelain)
 box(-.28,.97,0,4.81,.764,1.96,0x274b68)
 box(-.26,1.79,0,5.19,.142,2.21,navy)
 box(-.26,1.94,0,5.17,.061,2.21,porcelain)
 for(let z of [-1,1]){
  for(let j=0;j<=8;j++){
   const x=2.11-j*.6
   box(x,.934,z*.968,.077,.89,.066,porcelain)
   if(j!==8)box(x-.279,1.393,z*.984,.47,.219,.022,0x739bad)
   if(j===4||j===6){
    for(let n=0;n<12;n++){
     const p=a=>[x+.19*Math.sin(a),.91+.19*Math.cos(a),z*1.037]
     rod(p(n*pi/6),p((n+1)*pi/6),.048,n%3?ruby:porcelain,0,.048,4)
    }
   }
   rod([x,2,z*.94],[x,2.35,z*.94],.022,0xb9b8ac)
  }
  rod([-2.72,2.35,z*.94],[2.15,2.35,z*.94],.024,porcelain)
 }
 for(let z of [-.51,.51]){
  box(2.126,1.06,z,.033,.61,.79,0x78a5ba)
  box(-2.703,1.06,z,.033,.61,.79,0x477086)
 }
 box(.52,2,0,1.71,.67,1.28,porcelain)
 box(.52,2.16,0,1.74,.42,1.32,navy)
 box(.52,2.6,0,1.91,.135,1.49,porcelain)
 for(let x of [.17,.87])box(x,2.16,0,.072,.47,1.37,porcelain)
 rod([.42,2.69,0],[.42,3.68,0],.036,navy)
 rod([-.93,2,0],[-.93,2.86,0],.235,ruby)
 rod([-.93,2.73,0],[-.93,2.88,0],.241,navy)
 kit.face([.427,3.68,0],[-.41,3.57,.09],[-.42,3.3,.09],[.427,3.39,0],ruby)
 return kit.finish()
}
function skiff(i){
 const kit=shop(4),{rod,rock,box}=kit
 hull(kit,false,i?0x226780:0xb13727)
 for(const x of [-.94,0,.94])box(x,.34,0,.31,.08,.96,0xb57a47)
 rod([-.07,.39,0],[.059,.951,0],.216,i?0xb74d29:0x284252,0,.182,8)
 rock(.061,1.092,0,.134,.17,.137,0xc58860,0,9)
 rod([.075,1.15,0],[.075,1.307,0],.25,0xd6a366,0,.046,14)
 for(const side of [-1,1]){
  rod([.041,.87,.163*side],[-.21,.666,.19*side],.069,0x364e59)
  rod([-.21,.666,.19*side],[-.408,.52,.32*side],.051,0xdc9260)
  rod([-.1,.424,.1*side],[-.65,.48,.125*side],.084,0x263046)
 }
 return kit.finish()
}
export function flotilla(material){
 const root=new T.Group()
 const fleet=routes.map((_,i)=>{
  const vessel=new T.Mesh(i===1?steamer():skiff(i),material)
  root.add(vessel)
  if(i===1)return vessel
  for(const side of [-1,1]){
   const kit=shop(68)
   kit.rod([0,0,-side*.29],[0,0,1.74*side],.027,0xac7346)
   kit.box(0,-.03,1.69*side,.093,.091,.48,0xd59964)
   const oar=new T.Mesh(kit.finish(),material)
   oar.position.set(-.39,.53,side*.44)
   vessel.add(oar)
  }
  return vessel
 })
 const wakes=Array.from({length:3*9},()=>new T.Vector4())
 function update(t){
  fleet.forEach((boat,i)=>{
   const {u,z,course}=sailing(i,t)
   boat.position.set(...iso(u,.051+.029*Math.sin(2*t+i),z))
   boat.rotation.set(.022*Math.sin(1.92*t+u),course,.018*Math.sin(t*1.74+i),'YXZ')
   for(let j=0;j<boat.children.length;j++){
    const sign=j?1:-1,beat=t*2.19+i
    boat.children[j].rotation.set(sign*(.313+.126*Math.cos(beat)),sign*.41*Math.sin(beat),0,'YXZ')
   }
   for(let j=0;j<=8;j++){
    const p=sailing(i,t-j*(i===1?1.39:.864))
    wakes[i*9+j].set(p.u,p.z,p.ds/p.speed,p.df/p.speed)
   }
  })
 }
 return {root,update,wakes}
}
