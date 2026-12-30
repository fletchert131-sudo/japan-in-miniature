import {arcade} from './arcade.js'
import {streetKit} from './shibuya.js'
import {tint,polar} from './miniature.js'
const pi=Math.PI
export function tokyo(model){
 const {box,face,ran,pick,rod,rock}=model
 const {tree,walker,building,sprig,crossing,cards,shadeCards,lights}=streetKit(model)
 const metal=0x364048,pearl=0xebe2d0,gold=0xffb548,road=0x52535a
 const pillar=(x,z,h,r,c,k)=>rod([x,0,z],[x,h,z],r,c,k,r,8)
 box(0,-.21,0,100,.205,100,road)
 const train=arcade(model)
 for(let j=-48;j<41;j+=3.45){
  if(j<6||j>30)box(j,.016,10,1.85,.018,.13,pearl)
  if(j< -2||j>22)box(18,.016,j,.13,.018,1.85,pearl)
 }
 crossing()
 for(let x of [9.8,26])for(let z of [2.,18.25]){
   if(x>20&&z>10||x<20&&z<10)continue
   pillar(x,z,5.1,.075,metal)
   box(x,4.35,z,1.15,.46,.44,metal)
   for(let j=-1;j<2;j++)box(x+j*.34,4.42,z+.22,.22,.2,.079,j===1?0xd52912:j===-1?0x12eca2:metal,1)
 }
 const center=[-.4,-8.4],R=11.4,H=20.5
 function arc(t,y,r=R){return polar(center[0],y,center[1],r,t)}
 box(-6.62,0,-13.4,12.46,H,32.78,0x948a80,3)
 box(4.63,0,-19.21,12.73,H,21.58,0x8a827a,3)
 for(let j=0;j<32;j++){
  let a=j*pi/64,b=(j+1)*pi/64
  const u=.381+j*.00797,U=u+.00797
  face(arc(a,0),arc(b,0),arc(b,H),arc(a,H),0xffffff,7,u,.477,U,.998)
  face(arc(a,H),arc(b,H),[center[0],H,center[1]],null,0x676668)
  rod(arc(a,0,R+.045),arc(a,H+.13,R+.045),.019,0x4f4b4b,0,.019,4)
  for(let h of [.25,5,10.3,H])rod(arc(a,h,R+.095),arc(b,h,R+.095),.095,0x464244)
 }
 for(const [a,b,u,U] of [[[11.12,0,-8.4],[11.12,0,-27],.636,.694],[[-12.85,0,3.12],[-.4,0,3.02],.329,.381]]){
  face(a,b,[b[0],H,b[2]],[a[0],H,a[2]],0xffffff,7,u,.48,U,1)
 }
 for(let i=0;i<11;i++){
  box(-11.8+i*1.07,.07,3.17,.089,H,.12,i===2?0xf3622c:metal,i===2?1:0)
  box(11.23,.07,-9-i*1.67,.12,H,.092,metal)
 }
 for(let r=0;r<2;r++){
  const t=r?-6.65:-1.9
  box(t,H+.16,-11,4.49,.44,5.34,metal)
  for(let j=0;j<7;j++)box(t,H+.6,-13.1+j*.704,4.42,.123,.364,0xb8b6b0)
 }
 for(let j=0;j<18;j++)box(ran()*14-10,H,-12-ran()*15,2,ran()*2+.5,2.87,0xa4a6a2,4)
 function block(x,z,w,d,h,c,market=false){
  const roof=tint(pick([0xb5b1aa,0x87898a,0xada198]),.87+ran()*.22)
  building(x,z,w,d,h,c,roof,market)
  for(let s of [-1,1]){
   box(x,h+.15,z+s*d*.48,w,.45,.18,c)
   box(x+s*w*.48,h+.15,z,.18,.45,d,c)
  }
  if(h>14&&ran()<.39)for(let y=3;y<h;y+=3.5)box(x,y,z,w+.18,.18,d+.18,0xa9aaac)
  for(let j=0;j<w*.63;j++){
   const X=x+(ran()-.5)*w*.71,Z=z+(ran()-.5)*d*.68
   box(X,h+.17,Z,w*.184,ran()*1.68+.5,d*.215,pick([0x78797e,0xc8c1b3,0x999894]))
  }
  if(ran()>.6)box(x,h,z,.1,3.28,.1,metal)
  if(ran()<.56){
   let trim=pick([0x4d4b49,0x796d61,0xd8d4c8,0x8b694c])
   box(x-w*.36,.15,z+d*.5,.55,h,.37,trim)
   box(x+w*.5,.15,z-d*.27,.47,h,.71,trim)
   box(x-w*.5,.15,z,.62,h,d*.181,trim)
  }
  if(ran()<.25){
   const y=h+.22
   box(x,y,z,w*.42,1.82,d*.46,0xb9aba1,3)
   tree(x-1,y,z+.39*d,1.8+ran()*2.1,'green',0)
  }
  if(market){
   if(c===0xd74b24)return
   if(ran()<.61)return
   let sign=pick([0xd8392c,0xff9c1b,0xf15893,0x276fc0,0x32c5d9])
   box(x+w*.47,3,z+d*.51,.93,5,.88,sign,1)
   for(let j=0;j<5;j++)box(x+w*.47,3.53+j*.91,z+d*.51+.46,.55,.49,.09,pearl,1)
  }
 }
 const colors=[0xbab3a5,0xa59e97,0xd4cabb,0x88959d,0xb3b2ab,0x5c7688,0xe3d1b2,0xb5a392]
 function district(x1,x2,z1,z2,n,m,max){
  let w=(x2-x1)/n,d=(z2-z1)/m
  box((x1+x2)*.5,0,(z1+z2)*.5,x2-x1+.4,.17,z2-z1+.4,0xafa998,4)
  for(let j=0;j<n;j++)for(let l=0;l<m;l++){
    let x=x1+(j+.5)*w,z=z1+(l+.5)*d
    const h=3.2+Math.pow(ran(),1.47)*max
    block(x,z,w-.84-ran(),d-1.21-ran(),h,pick(colors),l===m-1||j===n-1)
  }
 }
 district(-49,-16,-49,1,6,7,24)
 district(-13,11,-49,-33,3,2,37)
 district(26,41,-49,-11,2,4,23)
 block(30.55,-3.86,12.67,10.4,12.83,0xd74b24,true)
 for(let i=0;i<8;i++)sprig(36,13.52,-5+ran()*5,1.61,3)
 for(let i=0;i<6;i++)sprig(-8+i*2.55,H+.6,-3.1,1.1,2+i%2)
 for(let i=0;i<14;i++)tree(5.3+ran()*4.9,0,25+ran()*9,5+ran()*3.4,i%2?'sakura':'green')
 for(let i=0;i<16;i++)tree(-45+ran()*23,0,20+ran()*10,5+ran()*5)
 district(-18,8,20,33,4,2,11)
 district(-48,3,36,49,8,2,10.4)
 district(-48,-22,19,25,4,1,8)
 for(let i=0;i<107;i++){
  const x=-48+ran()*28,z=26+ran()*9
  tree(x,0,z,3.78+ran()*4.92,ran()<.1?'sakura':'green',0)
 }
 for(let i=0;i<50;i++){
  const x=-48+ran()*95,z=ran()>.51?2.1:17.94
  if(x< -3||x>33||x>28&&z<10){
   tree(x,0,z,3.15+ran()*2.34,ran()<.18?'sakura':'green')
   for(let j=0;j<4;j++)walker(x+ran()*3-1,z+(ran()-.5)*1.68)
  }
 }
 for(let i=-47;i<46;i+=6.9){
  if(i< -2||i>27){
   tree(25.59,0,i,4.83,ran()<.32?'sakura':'green')
   pillar(10.28,i,4.68,.061,metal)
   box(10.28,4.66,i,.47,.27,.47,gold,1)
  }
  if(i< -3){
   let x=ran()>.5?14:22
   box(x,.24,i,1.6,.64,3.8,pick([pearl,metal,0xff9d2b]))
   box(x,.87,i,1.57,.58,2.38,0x495263)
   box(x,1.41,i,1.62,.16,2,pearl)
   for(let s of [-.5,.5])box(x+s,.47,i+1.92,.3,.23,.08,0xffdd82,1)
  }
 }
 for(let j=0;j<22;j++){
  let x=4+ran()*34,z=40+ran()*8
  if(Math.abs(x-25)>4)tree(x,0,z,5+ran()*5.6,j%3?'sakura':'green')
 }
 for(let j=0;j<8;j++)tree(39,0,28+ran()*12,5.1+ran()*4.,'green')
 for(let s of [-1,1])box(25+s*2.7,0,46,.53,6,.51,0xcf421b)
 box(25,5.68,46,8.8,.68,.86,0xe44618);box(25,6.3,46,9.12,.45,.87,metal)
 box(25,4.6,46,7.8,.45,.45,0xd23917)
 box(19,0,41,9,4,6,0xbd522a,4)
 for(let i=0;i<6;i++)box(19,4+i*.34,41,11.33-i*.4,.38,8.9-i*1.4,metal,6)
 for(let i=0;i<8;i++)box(15.5+i,.42,44.11,.83,2.84,.18,i%3?0x5b2f25:0xecc678,i%3?0:1)
 for(let s of [-1,1])box(25+s*2.7,.15,46,.64,1,.61,metal)
 for(let j=0;j<7;j++)walker(25+ran()*2-.7,37+ran()*11)
 box(21.48,.065,35.3,36,.115,28.6,0x938675,4)
 box(25,.222,40,4.55,.09,18.4,0xd5c2a4,4)
 for(let i=0;i<16;i++){
  const x=4+ran()*33,z=35.7+ran()*12
  if(Math.abs(x-25)<3.3)continue
  for(let j=0;j<6;j++)sprig(x+ran()*2.82,1.1,z+ran()*1.84,1.43,3)
 }
 for(let j=0;j<10;j++){
  let x=4+4*j
  box(x,0,49.4,.69,1.16,.61,0x947049,4)
  box(x,1.2,49.4,.55,.49,.5,0xf2be56,1)
  box(x,1.64,49.4,.81,.27,.75,0x514239)
 }
 for(let s of [-1,1])for(let j=0;j<10;j++){
  let x=-48+j*4.86,z=10+s*4.75
  if((j+(s+1)/2)%3){
   const paint=pick([0x191f21,0x30373d,0xed842a,0xd6cbb1,0x2b5864,0x122437])
   box(x,.19,z,3.17,.64,1.43,paint)
   box(x,.82,z,1.94,.53,1.38,0x242c30)
   box(x,1.36,z,1.82,.15,1.37,paint)
   for(let u of [-.49,.49]){
    box(x+1.61*s,.45,z+u,.06,.18,.28,0xffdd8c,1)
    box(x-1.61*s,.45,z+u,.06,.18,.28,0xfd431e,1)
   }
  }
  box(x,.012,10+3.13*s,2.42,.016,.128,pearl)
  if(s===1&&j%2===0)tree(x,0,4.47,5.2+ran()*2.33,'green')
 }
 for(let i=0;i<15;i++)tree(-45+ran()*22,0,15.92+ran()*2,5+ran()*5,'green',0)

 for(let j=0;j<26;j++){
   let a=j*pi/52,b=(j+1)*pi/52
   rod(arc(a,H+.09),arc(a,H+1.56),.051,0x69656a)
   rod(arc(a,H+1.56),arc(b,H+1.56),.071,metal)
   rod(arc(a,H+.42),arc(b,H+.42),.21,0x716957)
 }
 for(let x of [-12.8,10.89])box(x,H,-19.12,.24,.84,21.48,metal)
 for(let i=0;i<5;i++){
   let h=2+i%3*.82,x=-7.7+i*2.4
   rod([x,H,-7.1],[x,H+h,-7.1],.89,0xb7b7ac,0,.89,10)
   rod([x,H+h,-7.1],[x,H+h+.14,-7.1],.75,metal)
 }
 for(let x=-48;x<2;x+=3.95){
   pillar(x,49.25,3.4,.081,0x3f3a37)
   box(x,3.37,49.25,.42,.48,.42,0xfabe64,1)
   if(ran()<.69)tree(x+1,0,49.24,3.38+ran()*2.52,'green',1)
 }
 for(let i=-45;i<45;i+=3){
   if(ran()<.67)tree(-49.2,0,i,3.75+ran()*3.41,'green',0)
   if(ran()<.67)tree(i,0,-49.25,4.95+ran()*2.28,'green',0)
 }
 for(let i=-46;i<0;i+=4){
   box(12,.01,i,1.82,.12,4,0xb3afa6,4)
   box(10.97,.012,i,.27,.32,3.52,0x454343)
 }
 const branch=[
  [6.91,22.8,4.45,5.4,9.45,0xd9c0a1],[.42,9.8,3.72,3.6,10.8,0x485e74],
  [-4.05,8.84,4.88,4.02,16.2,0xbba58d],[-7.9,9.1,2.76,4.3,12.45,0x6e7274],
  [31.7,-31.6,8.1,8.3,29.55,0x37546b],[36.3,-20.1,7.3,5.8,18.29,0x908577],
  [-4.9,-23.4,10.55,12,28,0x8c8c88],[3.1,-25.33,5.4,8.3,26.85,0x8a9592]
 ]
 for(let [x,z,w,d,h,c] of branch)block(x,z,w,d,h,c,true)
 for(let [x,z,h,type] of [[3.25,12,5.55,'sakura'],[-2,13,6.7,'green'],[-5,13.6,8.4,'sakura'],[7.9,18.3,6.3,'green'],[8.51,25.85,7.3,'sakura'],[26.61,3.4,5.9,'green'],[33,14.16,5.62,'sakura'],[21,26.1,5.7,'sakura']]){
  tree(x,0,z,h,type)
  for(let i=0;i<6;i++)walker(x+ran()*2.62-1,z+ran()*1.38-1)
 }
 for(let [x,z,h,u] of [[2.61,9.2,9.8,.123],[-1.42,10.2,10.2,.044],[2.61,10.64,11,.173],[9.34,21.45,8.9,.122],[9.33,22.86,7.6,.04],[23.76,-3.41,11,.18]]){
   const p=(s,y)=>[x+.183,y,z-s]
   box(x,h-5.61,z,.33,5.68,1.21,metal)
   face(p(-.54,h-5.54),p(.54,h-5.54),p(.54,h),p(-.54,h),pearl,11,u+.667,.137,u+.713,.226)
 }
 for(let j=0;j<17;j++){
   const x=10+j*.657
   box(x,.19,21.1,.51,.031,.324,0xe9b722)
   box(10.8,.21,21.6+j*.62,.29,.04,.53,0xeba826)
 }
 for(let j=0;j<7;j++){
   box(11.08+j*1.48,.11,20.69,1.472,.19,.22,0xa69d8f)
   box(19.98,0,22.18+j*1.23,.27,.53,1.13,0x7d7a76)
 }
 for(let i=0;i<16;i++){
   const x=11.8+ran()*7.7,z=21.7+ran()*4.66
   walker(x,z)
 }
 for(let k=0;k<2;k++){
  for(let i=0;i<10;i++){
   const x=k?49.9:-47+i*4.75,z=k?-45+i*10:49.96
   for(let j=0;j<5;j++){
    const X=k?x:x+j*.91,Z=k?z+j*.85:z
    box(X,-.48,Z,k?.24:.9,.44,k?.84:.24,0xc9b499,4)
    if(!k)box(X,.04,Z,.13,.7,.16,0x8d826c,4)
   }
   if(!k)box(x+1.81,.73,z,4.75,.12,.25,0x645d52)
  }
 }
 for(let z of [-7.25,.43]){
  for(let x of [25.22,29.51,34.91]){
   box(x,13,z,.1,2.37,.1,0x56453b)
  }
  for(let dy of [.56,1.18])box(30.1,13+dy,z,10.32,.059,.065,0x5c5553)
 }
 for(let i=0;i<9;i++)box(25.1+i*.46,15.36,-3.45,.22,.15,8,0x83543b)
 for(let i=0;i<6;i++)sprig(25.08+1.79*i,13.83,.49,.93,2+i%2)
 const feet=[[-1,-1],[-1,1],[1,1],[1,-1]],red=0xf0491c
 for(let j=0;j<4;j++){
  const p=(l,h,r)=>[-34+feet[l%4][0]*r*1.21,h*1.36,31+feet[l%4][1]*r*1.21]
  let prev=6.4
  for(let f=0;f<12;f++){
   const y=f*2.6,next=.71+5.69*(1-(f+1)/12)**2.68
   const c=f===8||f===10?pearl:red
   rod(p(j,y,prev),p(j,y+2.6,next),.32,c,0,.27)
   rod(p(j,y,prev),p(j+1,y+2.6,next),.115,c,1)
   rod(p(j+1,y,prev),p(j,y+2.6,next),.108,c)
   rod(p(j,y,prev),p(j+1,y,prev),.093,c)
   for(let s=0;s<3;s++){
    let t=s/3,q=prev+(next-prev)*t
    rod(p(j,y+t*2.6,q),p(j+1,y+t*2.6,q),.049,c)
    const a=p(j,y,prev),b=p(j+1,y,prev),C=p(j,y+2.6,next),D=p(j+1,y+2.6,next)
    const blend=(a,b,u)=>a.map((v,l)=>v+(b[l]-v)*u)
    rod(blend(a,b,t),blend(C,D,t+1/3),.057,c)
    rod(blend(a,b,t+1/3),blend(C,D,t),.06,c)
   }
   prev=next
  }
 }
 for(let [y,w] of [[21.216,6.4],[36.72,3.82]]){
  box(-34,y,31,w,1.55,w,0x494750,3)
  box(-34,y+1.55,31,w+.28,.39,w+.29,0xfafdde,1)
 }
 for(let i=0;i<8;i++)rod([-34,42.43+i*1.42,31],[-34,43.86+i*1.42,31],.56-.05*i,i%2?red:pearl,1,.51-.05*i)
 return {train,pin:[18,.13,10],note:[-34,25.1,31],cards:cards.finish(),shadeCards:shadeCards.finish(),lights}
}
