import {iso,shop,tint} from './miniature.js'
import {ground,west,north} from './shore.js'
export function promenade(s,{crown,pine,block,stem,roof,stone}){
 const {ran,pick}=shop(1215)
 const dark=0x392623,ash=0x958879,cap=0xd2bf9d
 function lamp(u,y,f){
  stem(u,y,f,.21,.22,ash,8)
  stem(u,y+.21,f,1.34,.076,dark)
  block(u,y+1.47,f,.37,.46,.37,0xffbd66,7)
  block(u,y+1.9,f,.51,.084,.51,dark,4)
  stem(u,y+1.96,f,.18,.31,0x47414a,0,.012)
 }
 function guest(u,y,f,turn){
  const height=1.42+ran()*.49
  const p=(x,h,z=0)=>iso(u+x*Math.cos(turn)+z*Math.sin(turn),y+h*height,f+z*Math.cos(turn)-x*Math.sin(turn))
  const c=pick([0xef4124,0x2c4a7b,0xfce0b2,0x344963,0x656f47,0xbe2e32,0xe5a723,0xfaf1e8])
  const pants=pick([0x25243a,0x4b4137,0x434b5a])
  const dot=(x,h,z,r,col)=>s.rod(p(x,h,z),p(x,h+.11,z),r,col,0,r,6)
  for(let m of [-1,1]){
   s.rod(p(m*.098,.06,m*.09),p(.078*m,.47),.078,pants,0,.098,5)
   s.rod(p(m*.173,.719),p(.22*m,.466,-m*.08),.077,c,0,.059,5)
   dot(.098*m,0,m*.09,.085,0x25212a)
  }
  s.rod(p(0,.38),p(0,.76),.208,c,0,.175,6)
  dot(0,.758,0,.145,0xe7ae84)
  dot(0,.867,-.027,.166,0x2d2223)
  if(ran()<.29)s.rod(p(0,.944),p(0,.995),.243,0xf5c98a,0,.142)
 }
 function terrace(a,b,n,w,h=0){
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z
  const yaw=Math.atan2(dx,dz),l=Math.hypot(dx,dz)
  const at=(t,r)=>[x+dx*t+r*dz/l,y+t*dy,z+dz*t-r*dx/l]
  for(let i=0;i<n;i++){
   const [u,v,f]=at((i+.5)/n,0)
   block(u,-.2,f,w,v+.16,l/n+.018,ash,8,yaw)
   block(u,v-.082,f,w+.11,.087,l/n,tint(cap,.96+.12*ran()),8,yaw)
   if(i%4===0){
    const [a,e,c]=at((i+.5)/n,-w*.46)
    if(i%12===0)lamp(a,e,c)
    else stem(a,e,c,.96,.076,dark)
    if(i+4<n)for(const rise of [.46,.82])s.rod(iso(a,e+rise,c),iso(...at((i+4.5)/n,-w*.46)).map((v,i)=>v+(i===1?rise:0)),.043,dark)
   }
   if(i%3===0&&ran()<h){
    const point=at((i+.5)/n,w*(ran()-.46)*.66)
    guest(...point,ran()*6.28)
   }
  }
 }
 terrace([-37,8.38,-5.98],[-37,5.91,3.82],23,4.27,.47)
 terrace([-37,5.91,3.82],[-29,4.34,18.64],34,4.54,.61)
 terrace([-29,4.34,18.64],[-29,4.16,30.61],24,4.6,.32)
 terrace([-29,4.15,30.61],[-28,3.72,36.6],14,4.13,.4)
 terrace([-28,3.71,36.6],[-4.6,2.74,60.0],52,3.74,.78)
 terrace([-4.6,2.74,60.0],[-1.1,1.31,56.5],12,3.53,.11)
 for(const [u,f,h,k] of [[-45,-3,5,1],[-42,4,6,0],[-39,11,5.5,1],[-36,15,6.1,0],[-27,7,5,0],[-31,1,4.71,0],[-25,17,4.7,1],[-32,23,7.1,0],[-36.3,26,6,1],[-31.4,34,4.5,1],[-24,36,4,0],[-22.6,41,4.52,1],[-15,48.5,5.09,0],[-12.55,51,4.31,0],[-6.77,57,2.96,0],[-6.1,62.1,3.79,1],[-13,53.5,3.83,1]]){
  crown(u,ground(u,f)-.15,f,h,k)
 }
 for(let i=0;i<34;i++){
  const u=-35+i*.92,z=69.1+u
  const l=ground(u,z)
  if(l<.1)continue
  stone(...iso(u,l,z),1.11,.98,1.03,ash,10,7)
  if(i%4===0)crown(u,l,z,2.93+ran()*1.24,pick([0,0,1,2]))
 }
 for(let i=0;i<4;i++)pine(-42.7+i*4,4.54,-4.3+i*3.6,6.5+ran()*1.57)
 pine(-10.9,2.18,54.5,4.09)
 for(let i=0;i<48;i++){
  const f=44+i*.47,u=west(f)+ran()*.76
  if(Math.abs(u)+f>69.39)continue
  stone(...iso(u,.136,f),.66,.58,.67,pick([0x665649,0x786756,0x918577]),10,7)
 }
 for(let i=0;i<14;i++){
  const x=-3+.52*i
  block(x,1.086,56.7,.49,.135,2.72,tint(0xb98155,.79+.37*ran()),4)
  if(i%3===0||i===13)for(const side of [-1,1]){
   stem(x,-.06,56.7+side*1.26,1.95,.092,dark)
   if(i%6===0)lamp(x,1.88,56.7+side*1.26)
  }
 }
 for(const [u,f] of [[-.67,56.39],[.58,57.14],[2.72,56.37],[-4.97,47.85],[-4,47.66]])guest(u,f>50?1.22:.806,f,3+ran())
 for(const side of [-1,1])for(const z of [0,1])stem(-12.4+side*1.21,.77,48.94+z*2.28,3.72,.146,dark)
 roof(-12.4,4.49,50.08,1.96,1.21,.09)
 for(const u of [-12,12.2,29]){
  const f=north(u)+1.32
  block(u,.71,f,7.42,.218,1.91,0x8b5b3a,4)
  for(let i=-3;i<=3;i++){
   stem(u+i,-.23,f+.81,1.72,.092,dark)
   if(i%3===0)lamp(u+i,.92,f+.81)
  }
  block(u,1.43,f+.81,6.18,.087,.099,dark)
 }
 for(let j=0;j<68;j++){
  const x=j*.93-24.8,z=north(x)+.44
  if(Math.abs(x+12)<3.5||Math.abs(x-12.2)<3.5||Math.abs(x-29)<3.5)continue
  stone(...iso(x,.073,z),1.04,.43+ran()*.43,.81,0x646254,10,6)
  if(j%4===0)pine(x,.15,z-.82,1.61+ran()*1.91)
 }
 for(let j=0;j<43;j++){
  const x=j*1.55-31,z=-22.5-ran()*1.46
  pine(x,ground(x,z)-.31,z,3.6+ran()*3.9)
 }
}
