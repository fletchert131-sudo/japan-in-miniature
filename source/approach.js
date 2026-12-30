const clamp=t=>Math.max(0,Math.min(1,t))
const ease=t=>t**3*(10-15*t+6*t*t)
const range=(start,end,t)=>ease(clamp((t-start)/(end-start)))
export const mapDuration=1400
export function lift(t,x,y,frame){
 const shift=range(.015,.885,t)
 const pop=range(.161,1,t)
 const turn=range(.094,.985,t)
 return {
  x:x+(frame.cx-x)*shift,
  y:y+(frame.cy-y)*shift-frame.visible*.037*Math.sin(Math.PI*shift),
  zoom:Math.exp(1.27*range(0,.833,t)),
  scale:.044+.956*(1-(1-pop)**1.46),
  yaw:-.57*(1-turn),
  cover:range(.305,.764,t),
  item:range(.176,.437,t),
  cast:range(.383,.882,t),
  labels:1-range(0,.279,t),
  tools:range(.627,.95,t),
  info:range(.61,1,t)
 }
}
export function approach(progress,angle){
 const q=clamp(progress),yaw=angle-2*Math.PI*Math.round(angle/(Math.PI*2))
 const wind=range(0,Math.min(.53,.398+.041*Math.abs(yaw)),q)
 return {yaw:angle-yaw*wind,tilt:1-wind,light:range(.018,.54,q),dive:q*(.968+q*(.032-.196*(1-q)))}
}
