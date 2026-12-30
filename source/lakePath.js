import {Vector3} from 'three'
import {iso,sat,mix} from './miniature.js'

export const lakeDuration=2940
export const lakeOrbit={center:7,tilt:.465}
const smooth=x=>sat(x)**2*(3-2*sat(x))
const stops=[
 [0,0,lakeOrbit.center+480*Math.sin(lakeOrbit.tilt),480*Math.cos(lakeOrbit.tilt),0,lakeOrbit.center,0,0],
 [.15,6.8,155,292,-1,5.7,2,.18],
 [.31,9.3,84,162,-3,4.9,6,.36],
 [.47,1.5,44,98,-6.6,5.6,5,.54],
 [.62,-7,22.6,73,-10,5.48,6,.71],
 [.745,-8.8,11.8,58.5,-12.1,4.28,4,.87],
 [.84,-8.3,7.15,50.8,-13.5,3.75,.8,.944],
 [.92,-6.6,3.11,45.2,-13,4.37,-5,.984],
 [1,-5.7,1.44,41.6,-12.6,4.47,-9,1]
]
export function lakePath({yaw,pitch,dive:t,panX=0,panY=0},cx,cy,lens){
 const x=innerWidth*.5,y=innerHeight*.5
 const portrait=smooth((innerHeight/innerWidth-.74)/1.15)
 let i=0
 while(i<stops.length-2&&t>stops[i+1][0])i++
 const a=stops[i],b=stops[i+1],h=b[0]-a[0],p=(t-a[0])/h
 function at(k){
  const slope=j=>{
   if(!j||j===stops.length-1)return 0
   const [l,m,r]=stops.slice(j-1,j+2)
   const f=(m[k]-l[k])/(m[0]-l[0]),g=(r[k]-m[k])/(r[0]-m[0])
   return f*g<=0?0:2*f*g/(f+g)
  }
  return mix(a[k],b[k],smooth(p))+h*p*(1-p)*((1-p)*slope(i)-p*slope(i+1))
 }
 const settle=smooth(t/.44),arrive=smooth((t-.58)/.42)
 const s=at(1),height=at(2)+480*(Math.sin(lakeOrbit.tilt+pitch)-Math.sin(lakeOrbit.tilt))*(1-settle)
 const f=at(3)+480*(Math.cos(lakeOrbit.tilt+pitch)-Math.cos(lakeOrbit.tilt))*(1-settle)
 const eye=new Vector3(...iso(s*Math.cos(yaw)+f*Math.sin(yaw)+panX*1.98,height+panY*1.26,f*Math.cos(yaw)-s*Math.sin(yaw)))
 const goal=new Vector3(...iso(at(4)+portrait*arrive*10.09-panX*(13+25*portrait),at(5)+panY*8.5+portrait*arrive*1.34,at(6)))
 const focal=Math.max(y*mix(1.21,1.085,smooth((innerHeight/innerWidth-2.18)*2.2)),Math.min(x*1.25,y*1.843),x*.91)
 const fl=Math.exp(mix(Math.log(lens),Math.log(focal),at(7)))
 return {eye,goal,fl,cx:mix(cx,x,settle),cy:mix(cy,y,settle)}
}
