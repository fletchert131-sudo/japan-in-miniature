import {mix,sat} from './miniature.js'

export const smooth=x=>sat(x)**2*(3-2*sat(x))
export const grade=.407
export const top=1.5+grade*57
export const baseZ=25,topZ=-37,axis=-6.2,lane=2.6
export const towers=[[0,6.7],[.2,1.5+grade*7.4+9.1],[.48,1.5+grade*24.76+9.78],[.748,1.5+grade*41.376+9.85],[1,top+5.2]]
export function cable(t,side=0){
 let j=1
 while(j<towers.length-1&&t>towers[j][0])j++
 const a=towers[j-1],b=towers[j],u=sat((t-a[0])/(b[0]-a[0]))
 return [axis+side*lane,mix(a[1],b[1],u)-4*(j===2||j===3?.393:.125)*u*(1-u),mix(baseZ,topZ,t)]
}
export function trail(x,z){
 const ramp=smooth((x+47)/14)
 const shoulder=smooth((x-21)/24)
 const close=20-22*smooth((x+3)/10)-19*shoulder
 const ground=Math.max(0,close-Math.max(-37,z))
 const y=grade*ground*(1+.49*smooth((x+4)/13))*(.76+.24*ramp)*(1-.47*shoulder)
 const rise=smooth((-z-33)/14)*(1-smooth((x+29)/11))*(2.7+3*Math.cos(x*.36))
 const spine=4.5*Math.exp(-(((x-1)/7.2)**2+((z+37)/14)**2))
 const ridge=2.1*Math.sin(z*.17+x*.23)+.764*Math.cos(x*.61-z*.38)+.61*Math.cos(x*1.7+z*.22)
 const wild=smooth((Math.abs(x+17.1)-6.6)/4)*smooth((Math.abs(x-axis)-3.6)/5)*smooth((Math.abs(x-16)-6)/10)*smooth((Math.abs(x+35)-3.6)/5)
 const ice=y+rise+wild*(ridge*.54+spine)*smooth(ground/11)
 const pad=smooth((Math.hypot(x-11,z+39)-8.8)/5.7)
 return 1.5+mix(top-1.5,Math.max(0,ice),pad)
}
export const routes=[
 {x:-19.67,start:-35,end:18.65,period:11.67,amp:1.38,wave:18.9,phase:5.27,offset:.133,n:4},
 {x:-13.53,start:-35,end:18.5,period:13.41,amp:1.24,wave:20.2,phase:2.17,offset:.241,n:3},
 {x:12.4,start:-23.35,end:-4.7,period:5.64,amp:1.55,wave:14.9,phase:.43,offset:.18,n:3},
 {x:18.08,start:-23.5,end:-4.8,period:6.17,amp:1.31,wave:16,phase:1.7,offset:.07,n:3},
 {x:-35,start:-33,end:18.8,period:12.7,amp:2.14,wave:19.3,phase:1.35,offset:.21,n:4}
]
export const wrap=x=>x-Math.floor(x)
export function turn(route,z){
 const w=2*Math.PI/route.wave,angle=w*z+route.phase
 const x=route.x+route.amp*Math.sin(angle)
 const slope=route.amp*w*Math.cos(angle)
 return {x,z,yaw:Math.atan(slope),curve:-w*w*route.amp*Math.sin(angle)/(1+slope*slope)**1.5}
}
export function skiPose(route,j,t){
 const q=wrap(t/route.period+route.offset+j/route.n)
 const z=mix(route.start,route.end,q)
 const speed=(route.end-route.start)/route.period
 const p=turn(route,z)
 const lean=Math.atan(p.curve*speed*speed/(9.81*Math.cos(p.yaw)**2))
 return {...p,q,lean,speed,visible:smooth(q*27)*smooth((1-q)*22)}
}

const span=baseZ-topZ,arc=Math.PI*lane
export const lap=2*(span+arc),cars=10,haul=2.45
export function liftSample(j,t){
 const d=wrap((t*haul+9.1)/lap+j/cars)*lap
 const up=d<lap*.5
 const leg=up?d:d-lap*.5
 const yaw=up?Math.PI/2:-Math.PI/2
 if(leg<span)return {point:cable(up?leg/span:1-leg/span,up?1:-1),yaw}
 const a=(leg-span)/lane
 const [x,y,z]=cable(up?1:0),s=up?1:-1
 return {point:[x+s*lane*Math.cos(a),y,z-s*lane*Math.sin(a)],yaw:yaw+a}
}
