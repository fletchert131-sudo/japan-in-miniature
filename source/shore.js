import {sat} from './miniature.js'
export const ease=t=>sat(t)**2*(3-2*sat(t))
const hill=(s,f,x,z,r,q)=>Math.exp(-(((s-x)/r)**2+((f-z)/q)**2))
export const west=f=>f>41?-14.719672844+12.1*ease((f-41)/23):-20.7+.128*f+1.47*Math.sin(f*.29)+.84*Math.sin(f*.49)-2.52*Math.cos((f+4)*.097)
export const north=s=>-17.7+1.93*Math.sin(.18*s-1.4)+.6*Math.cos(s*.55)+4.1*hill(s,0,37,0,10,1)
export const east=f=>48-6*Math.cos(.11*f)+2*Math.sin(.61*f)+15*ease((f-3)/18)
export function ground(s,f){
 const shore=Math.max(north(s)-f,west(f)-s,s-east(f))
 const weather=.32*Math.cos(.81*s+.49*f)+.34*Math.sin(.32*s-.57*f)+.43*Math.sin(.61*s+.23*f)
 const bank=Math.min(shore*.6,2.25+.5*Math.sin(.37*f+.414*s))+.36*weather
 return Math.max(-1.43,bank)+ease(shore/7)*(4.56*hill(s,f,-38,-8.4,11,12)+2.15*hill(s,f,-47,14,9,10)+2.94*hill(s,f,39,-21,19,12)+1.36*weather)
}
