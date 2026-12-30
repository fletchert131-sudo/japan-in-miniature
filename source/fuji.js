import {iso,tint,shop} from './miniature.js'
import {promenade} from './promenade.js'
import {village} from './village.js'
import {ground,ease} from './shore.js'
const pi=Math.PI,tau=2*pi
export const summit=[1.1,29.7,-40.8]
function cone({face},trees){
 const [cx,cy,cz]=summit,steps=240,rows=52
 const ring=[]
 for(let i=0;i<=steps;i++){
  const a=tau*i/steps,cs=Math.cos(a),sn=Math.sin(a)
  const valley=.019*Math.cos(13*a)+.011*Math.cos(24*a+.33)+.008*Math.sin(61*a)
  const rim=5.46+.17*Math.sin(4*a)+.13*Math.cos(11*a)
  const top=cy+.087*Math.sin(5*a)+.107*Math.cos(13*a)+.08*Math.sin(30*a)
  const front=-14.5-6.26*cs
  const foot=cs>=0?front:-14.5+54*cs/(Math.abs(cs)+Math.abs(sn))
  const points=[]
  for(let j=-3;j<=rows;j++){
   const t=Math.max(0,j/rows)
   const r=j<0?rim*(1+j/3):rim+(54-rim)*(.91*t+.09*t*t*t)*(1+valley*.76)
   const h=j<0?top+j*.73:top*(1-t)
   const y=j<0?h:h*(1+valley*ease(t*7)*.62)+.059*Math.sin(2*r+6*a)*Math.sin(a*8)*ease(t*18)
   const u=cx+sn*r*(1.-.32*Math.max(-cs,0)**.82)
   const forward=cz+(foot-cz)*r/54
   const F=Math.max(-69.64+Math.abs(u),forward)
   if(j===rows-5+Math.round(1.9*Math.cos(16*a))&&i<steps&&Math.abs(u)+Math.abs(F)<67.2&&cs>.19)trees.push([u,y,F])
   points.push([iso(u,y,F),sn,cs])
  }
  const [x,,z]=points.at(-1)[0]
  points.push([[x,-1.76,z],sn,1])
  if(i){
   const prev=ring[i-1]
   for(let j=1;j<points.length;j++){
    const [a,u,v]=prev[j-1],[b,U,V]=points[j-1],[c]=points[j],[d]=prev[j]
    face(a,b,c,d,j<4?0xc8bec1:0xffffff,j<4?5:9,u,v,U,V)
   }
  }
  ring.push(points)
 }
}
export function fuji(s){
 const {ran,pick,box,face,rock}=s
 const branches=shop(617),distance=shop(920)
 const step=100/142
 function make(i,j){
  const x=i*step-50,z=j*step-50
  return [x,ground((x-z)*Math.SQRT1_2,(x+z)*Math.SQRT1_2),z]
 }
 for(let i=0;i<142;i++)for(let j=0;j<142;j++){
  const a=make(i,j),b=make(i,j+1),c=make(i+1,j+1),d=make(i+1,j)
  const h=(a[1]+b[1]+c[1]+d[1])*.25
  if(h< -1.14)continue
  const color=tint(h<.36?0xbdaa85:h<.96?0x787155:h>5?0x495232:0x637338,.9+.21*ran())
  face(a,b,c,null,color,5)
  face(c,d,a,null,tint(color,.98),5)
  for(let [l,r] of [[a,b],[b,c],[c,d],[d,a]])if((l[0]===r[0]&&Math.abs(l[0])>49.99)||(l[2]===r[2]&&Math.abs(l[2])>49.99))
   face(l,r,[r[0],-.18,r[2]],[l[0],-.18,l[2]],0x826756,8)
 }
 const trees=[]
 cone(s,trees)
 box(0,-2.18,0,100.02,2.218,100.02,0x226d8f,2)
 const build=village(s,branches)
 const {crown,pine,petals,reserved,note}=build
 for(let i=0;i<4700;i++){
  const x=ran()*98-49,z=ran()*98-49,S=(x-z)*Math.SQRT1_2,f=(x+z)*Math.SQRT1_2,h=ground(S,f)
  if(h<-.8||f< -29||reserved(S,f)||Math.abs(S)+Math.abs(f)>68.7)continue
  if(h<.77){
   const r=.27+ran()**2*.87
   rock(x,h-.084,z,r,r*.64,r*.8,pick([0x918477,0x756c62,0x625c50,0xad9b8a]),5,7)
  }else if(ran()<.54){
   const pink=ran()<(f< -21?.1:.56)
   if(!pink&&ran()<.39)pine(S,h-.29,f,2.84+ran()*4.44)
   else crown(S,h-.27,f,1.74+ran()*3.57,pink?pick([0,0,1]):pick([2,3,3]),false)
  }
 }
 for(const [u,y,f] of trees){
  if(!reserved(u,f)&&ran()<.76)pine(u,y-.64,f,1.48+ran()*2.03)
 }
 for(let i=0;i<145;i++){
  const z=ran()*28-46,x=ran()*24-41
  const u=(x-z)*Math.SQRT1_2,f=(x+z)*Math.SQRT1_2
  if(f< -45&&Math.abs(u)+Math.abs(f)<68.3&&ground(u,f)>1)pine(u,ground(u,f)-.26,f,1.7+2.11*ran())
 }
 for(const side of [-1,1])for(let j=0;j<4;j++){
  let last
  for(let i=-112;i<=112;i++){
   const S=i*.89,f=-63-j*9+Math.sin(i*.12)*3
   const y=4.37+j*1.68+1.55*Math.cos(i*.16+j)+.42*Math.sin(i*.63)+2.15*Math.sin(i*.05+j*7)+.78*ran()
   const p=iso(S,y,f)
   if(last&&side===1)distance.face([last[0],-4,last[2]],[p[0],-4,p[2]],p,last,0x35516a,16+j)
   last=p
  }
  let prev
  for(let i=0;i<=175;i++){
   const f=i*.85-90,S=(65+6*j+3*Math.sin(f*.23))*side
   const p=iso(S,5.6+1.96*j+3.2*Math.sin(f*.088+side*1.03*j)+.81*Math.cos(f*.53)+.56*ran(),f)
   if(prev)distance.face([prev[0],-4,prev[2]],[p[0],-4,p[2]],p,prev,0x34586a,16+j)
   prev=p
  }
 }
 for(let j=0;j<166;j++){
  const u=j*.45-36
  const h=3.98+1.14*Math.sin(u*.21)+.6*Math.cos(.51*u)+.39*Math.sin(5.2*u)
  const f=-22.74-.31*Math.sin(.263*u)
  for(let n=0;n<2;n++)petals(iso(u,h+n*1.47,f+n*.68),1.94+ran()*.28,3)
 }
 promenade(s,build)
 return {pin:iso(12,.21,24),note,grove:branches.finish(),ranges:distance.finish()}
}
