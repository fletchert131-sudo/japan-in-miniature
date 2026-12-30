import {Vector3} from 'three'
import {sat,mix} from './miniature.js'
import {trail} from './piste.js'

export const skiDuration=3840
const smooth=x=>sat(x)**2*(3-2*sat(x))
const tilt=.478,start=480*Math.cos(tilt)*Math.SQRT1_2
const stops=[
 [0,start,9+480*Math.sin(tilt),start,0,9,0,0],
 [.14,190,155,155,-3,11,-2,.17],
 [.29,119,111,61,-6,14,-5,.32],
 [.44,69,78,-12,-10,16,-7,.51],
 [.565,30,57,-38,-14,17,-8,.68],
 [.66,5,45,-43,-16,16,-8,.78],
 [.75,-11.5,35,-38,-16.8,15,-6,.862],
 [.84,-16.4,26.9,-30.5,-16.9,13.5,-2,.937],
 [.932,-16.8,20.95,-22,-16.7,12.6,6,.984],
 [1,-16.8,trail(-16.8,-17)+1.64,-17,-16.7,12.25,11,1]
]
export function skiPath({yaw,pitch,dive:t,panX=0,panY=0},cx,cy,lens){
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

 const settle=smooth(t/.44),arrive=smooth((t-.66)/.34)
 const radius=480*(Math.cos(tilt+pitch)-Math.cos(tilt))*(1-settle)*Math.SQRT1_2
 const x0=at(1)+radius,z0=at(3)+radius
 const height=at(2)+480*(Math.sin(tilt+pitch)-Math.sin(tilt))*(1-settle)
 const eye=new Vector3(x0*Math.cos(yaw)+z0*Math.sin(yaw)-panX*1.25+portrait*arrive*.14,height+panY*.65,z0*Math.cos(yaw)-x0*Math.sin(yaw))
 const goal=new Vector3(at(4)+portrait*arrive*.12+panX*19,at(5)-portrait*arrive*.69+panY*11,at(6))
 const focal=Math.max(y*1.137,Math.min(x*1.103,y*1.88),x*.85)
 const fl=Math.exp(mix(Math.log(lens),Math.log(focal),at(7)))
 return {eye,goal,fl,cx:mix(cx,x,settle),cy:mix(cy,y,settle)}
}
