import {Vector3} from 'three'
import {iso,sat,mix} from './miniature.js'

export const diveDuration=4240
export const bayOrbit={tilt:.51,center:4}
const smooth=x=>sat(x)**2*(3-2*sat(x))
const stops=[
 [0,0,4+480*Math.sin(.51),480*Math.cos(.51),0,4,0,0],
 [.146,-8,130,262,1,2,13,.189],
 [.29,-11,65,145,3,1.4,27,.36],
 [.427,-4.6,28,93,4.4,.14,34,.55],
 [.532,2.3,11.65,74,5.9,-.26,39,.706],
 [.618,5.4,4.52,64,6.4,-.69,43.5,.81],
 [.688,6.15,1.26,59.7,6.51,-1.56,44,.882],
 [.744,6.24,-.32,56.5,6.55,-2.34,43,.94],
 [.818,6.18,-1.65,53.48,6.32,-3.38,40,.973],
 [.91,5.91,-2.33,50.79,5.85,-4.59,38,.995],
 [1,5.63,-2.51,49.214,5.88,-5.32,37,1]
]
export function divePath({yaw,pitch,dive:t,panX=0,panY=0},cx,cy,lens){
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

 const settle=smooth(t/.43),arrive=smooth((t-.562)/.438)
 const s=at(1),height=at(2)+480*(Math.sin(.51+pitch)-Math.sin(.51))*(1-settle)
 const f=at(3)+480*(Math.cos(.51+pitch)-Math.cos(.51))*(1-settle)+1.69*arrive*portrait
 const eye=new Vector3(...iso(s*Math.cos(yaw)+f*Math.sin(yaw)+panX*1.72,height+panY*.93,f*Math.cos(yaw)-s*Math.sin(yaw)))
 const goal=new Vector3(...iso(at(4)+portrait*arrive*1.02-panX*8.22,at(5)+panY*4.39+portrait*arrive*.68,at(6)))
 const focal=Math.max(y*1.035,Math.min(x*1.14,y*1.89),x*.866)
 const fl=Math.exp(mix(Math.log(lens),Math.log(focal),at(7)))
 return {eye,goal,fl,cx:mix(cx,x,settle),cy:mix(cy,y,settle)}
}
