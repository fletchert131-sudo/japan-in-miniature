import * as T from 'three'
const tau=Math.PI*2,period=64
export const stride=1.18
const stay=.57
const w=(a,b,x)=>{const y=Math.max(0,Math.min(1,(x-a)/(b-a)));return y*y*(3-2*y)}
export function footstep(p){
 const swing=Math.max(0,(p-stay)/(1-stay))
 const rise=Math.sin(Math.PI*swing)
 const z=stride*(stay*.5-p+w(0,1,swing))
 const roll=.36*w(.41,.585,p)*(1-w(.62,.92,p))-.115*(1-w(.01,.139,p)+w(.86,.986,p))
 return [z,.09+.123*rise*rise+.123*Math.max(0,roll),roll]
}
export function pose(p,carry=0,weight=1){
 const bones=[]
 const bend=(x,y,z,pitch=0,yaw=0,lean=0)=>{
  const rot=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,lean,'YXZ'))
  rot.setPosition(x,y,z)
  bones.push(rot)
 }
 const s=Math.sin(tau*p)*weight,c=Math.cos(tau*p)*weight
 const sway=-.027*s,hip=.932-(.039+.022*Math.cos(2*tau*p))*weight
 const twist=.101*c
 bend(sway,hip,0,-.069,twist,.023*s)
 bend(sway*.69,hip+.643,.014,-.021,-twist*.34,-.014*s)
 for(const side of [-1,1]){
  const q=(p+(side>0?0:.5))%1
  let [z,y,tip]=footstep(q)
  y=.09+(y-.09)*weight
  z*=weight
  const x=side*.093, root=-side*twist*.24
  const l=Math.hypot(hip-y,z-root)
  const flex=Math.acos(Math.min(1,l/.86))
  const a=-Math.atan2(z-root,hip-y)-flex
  const len=l/(2*Math.cos(flex))
  const kZ=root-Math.sin(a)*len,kY=hip-Math.cos(a)*len
  bend(x+sway*.72,hip,root,a,0,-sway*.58)
  bend(x+sway*.47,kY,kZ,a+2*flex,0,-sway*1.1)
  bend(x,y,z,tip*weight,side*.069)
  const holder=carry===1&&side===1, bag=carry===2&&side===1
  const rot=holder?-.294:side*(c*.315+.109*s)*(bag?.48:1)+.058
  const elbow=holder?-1.167:rot-(bag?.154:.269)-.093*weight
  const arm=x*1.929+sway,sy=hip+.49,sz=.027-side*twist*.198
  const ex=arm+side*.038,ey=sy-.3*Math.cos(rot),ez=sz-.3*Math.sin(rot)
  bend(arm,sy,sz,rot,0,side*.109)
  bend(ex,ey,ez,elbow,0,-side*.067)
  bend(ex-side*.017,ey-.26*Math.cos(elbow),ez-.26*Math.sin(elbow),elbow*.57)
 }
 bend(sway+.078,hip+.936,.089,-.043+s*.017,twist*.56,-.087+s*.032)
 bend(sway*.83,hip,.014,-.018+.052*c,twist*.24,.034*s)
 return bones
}
export function gaitMap(){
 const rows=period*3+3,cols=16*3
 const data=new Float32Array(cols*rows*4)
 for(let r=0;r<rows;r++){
  const kind=r%3
  const matrices=pose((Math.floor(r/3)%period)/period,kind,+(r<period*3))
  for(let i=0;i<matrices.length;i++){
    const v=matrices[i].elements
    for(let j=0;j<3;j++)for(let k=0;k<4;k++)data[4*(r*cols+i*3+j)+k]=v[k*4+j]
  }
 }
 const tex=new T.DataTexture(data,cols,rows,T.RGBAFormat,T.FloatType)
 tex.needsUpdate=true
 return tex
}
