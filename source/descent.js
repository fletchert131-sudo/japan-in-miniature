import {Vector3} from 'three'
import {iso,mix,sat} from './miniature.js'
export const duration=2340

const smooth=x=>sat(x)**2*(3-2*sat(x))
const track=[
 [0,0,6+480*Math.sin(.478),480*Math.cos(.478),0,6,0,0],
 [.18,16.2,146,281,3.2,5.5,5,.21],
 [.34,21.5,60,123,5.7,4.6,11,.36],
 [.5,14.7,29,77,6.15,4.1,14,.59],
 [.615,10.3,17.57,56.4,5.9,3.3,12,.78],
 [.67,8.82,14.54,48.92,5.82,2.95,11.2,.858],
 [.74,7.32,8.65,42.65,5.68,2.53,10,.93],
 [.86,5.92,2.82,36.1,5.66,2.62,7.3,.99],
 [1,5.657,1.58,33.97,5.657,3.26,4,1]
]
export function descent({yaw,pitch,dive:t,panX=0,panY=0},cx,cy,lens,focal){
 const n=track.length-1
 let i=0
 while(i<n-1&&t>track[i+1][0])i++
 const a=track[i],b=track[i+1],h=b[0]-a[0],p=(t-a[0])/h
 function f(c){
  const slope=j=>{
   if(j<=0||j>=n)return 0
   const [l,m,r]=track.slice(j-1,j+2)
   const u=(m[c]-l[c])/(m[0]-l[0]),v=(r[c]-m[c])/(r[0]-m[0])
   return u*v<=0?0:2*u*v/(u+v)
  }
  return mix(a[c],b[c],smooth(p))+h*p*(1-p)*((1-p)*slope(i)-p*slope(i+1))
 }
 const center=smooth(t/.45)
 const s=f(1),y=f(2)+(Math.sin(.478+pitch)-Math.sin(.478))*480*(1-center)
 const z=f(3)+(Math.cos(.478+pitch)-Math.cos(.478))*480*(1-center)
 const eye=new Vector3(...iso(s*Math.cos(yaw)+z*Math.sin(yaw)+panX*1.4+smooth((t-.79)/.21)*sat((innerHeight/innerWidth-.82)*1.45)*.437,y+panY*.61,z*Math.cos(yaw)-s*Math.sin(yaw)))
 const portrait=sat((innerHeight/innerWidth-.82)*1.45)
 const goal=new Vector3(...iso(f(4)-panX*(3.9+15.2*portrait),f(5)+panY*6.8,f(6)))
 return {eye,goal,cx:mix(cx,innerWidth*.5,center),cy:mix(cy,innerHeight*.5,center),fl:Math.exp(mix(Math.log(lens),Math.log(focal),f(7)))}
}
