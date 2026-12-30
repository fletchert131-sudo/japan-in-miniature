import {shop} from './miniature.js'
export function arcade({box,face,ran,pick,rod,rock,tree}){
 let seed=9173
 const R=()=>(seed=seed*16807%2147483647)/2147483647
 const any=a=>a[R()*a.length|0]
 const pi=Math.PI,X=46.95,lime=0x9dc42c,steel=0x59646a,dark=0x20282c,stone=0xaca495,silver=0xd6dad6,wood=0x6e432b,amber=0xffb052,pearl=0xf5ead2,wall=0xb35d3d
 const brick=[0xb8623f,0xa65035,0xc8754d,0x9a4831],green=[0x55802f,0x7b9f38,0x3f6a2c,0x90ad45,0x67903a]
 const cloth=[0x273449,0xe8dfcf,0x8d3a33,0x4d6470,0xd3a04a,0x33302f]
 const wire=(p,q,r=.025,c=dark)=>rod(p,q,r,c,0,r,3)
 function lantern(x,y,z,s,c=0xff7a30){
  rod([x,y,z],[x,y+s,z],s*.5,c,1,s*.74,8)
  rod([x,y+s,z],[x,y+s*2,z],s*.74,c,1,s*.5,8)
  for(const h of [-.04,s*2])box(x,y+h,z,s*.85,.05,s*.85,dark)
  wire([x,y+s*2,z],[x,y+s*2+.2,z])
 }
 function person(x,z,sit){
  const y=sit?.46:.62
  box(x,.16,z,.21,y-.16,.23,sit?wood:dark)
  box(x,y,z,.26,.46,.34,any(cloth))
  rod([x,y+.47,z],[x,y+.62,z],.075,0xd9a27c,0,.115,6)
  rod([x,y+.62,z],[x,y+.75,z],.12,0x2b211d,0,.05,6)
 }
 box(44.3,0,0,5.4,6.1,100,wall,4)
 box(48.72,0,0,3.44,.16,100,0xb9b0a2)
 for(let b=0;b<10;b++){
  const z=b*10-45,type=b%3,accent=[0xb92f2a,0x2d5d4b,0x27406b][type]
  const arc=(r,t,x)=>[x,2.1+r*Math.sin(t),z+r*Math.cos(t)]
  for(const s of [-1,1]){
   box(48,0,z+s*4.375,2,6.1,1.25,wall,4)
   box(48.06,.16,z+s*3.475,2.12,1.94,.55,brick[1],4)
   box(48.1,2,z+s*3.48,2.2,.2,.62,stone)
   box(48.05,0,z+s*4.3,2.12,.52,1.4,stone)
   box(48.6,.16,z+s*2.6,.14,3.1,.14,wood)
   wire([49,2.74,z+s*3.4],[49.48,2.74,z+s*2.88],.035)
   lantern(49.48,2,z+s*2.88,.27)
   const t=z+s*1.4
   box(49.85,.62,t,.56,.07,.72,0xa66b3e)
   box(49.85,.16,t,.1,.46,.1,dark)
   rod([49.8,.69,t],[49.8,.87,t],.05,0xffcf72,1,.04,5)
   for(const e of [-.58,.58])person(49.75+R()*.2,t+e,1)
   rock(49.33,6.72,z+s*4.3,.22,.4,.75,any(green),5)
  }
  for(let i=0;i<14;i++){
   const a=pi*i/14,c=a+pi/14,y=2.1+3.75*Math.min(Math.sin(a),Math.sin(c)),p=z+3.75*Math.cos(a),q=z+3.75*Math.cos(c)
   face([49,y,p],[49,y,q],[49,6.1,q],[49,6.1,p],wall,4,p,y,q,6.1)
  }
  for(let i=0;i<22;i++){
   const a=pi*i/22,c=a+pi/22,d=a+pi/25.5
   face(arc(3.2,a,49.1),arc(3.2,c,49.1),arc(3.8,c,49.1),arc(3.8,a,49.1),0xceb79c)
   face(arc(3.2,a,49.15),arc(3.2,d,49.15),arc(3.48,d,49.15),arc(3.48,a,49.15),any(brick))
   face(arc(3.52,a,49.15),arc(3.52,d,49.15),arc(3.8,d,49.15),arc(3.8,a,49.15),any(brick))
   face(arc(3.2,a,49.15),arc(3.2,c,49.15),arc(3.2,c,47),arc(3.2,a,47),0x9b5a3d,4,0,0,.46,2.15)
   face(arc(3.8,a,49),arc(3.8,c,49),arc(3.8,c,49.15),arc(3.8,a,49.15),brick[3])
  }
  box(49.08,5.24,z,.3,.68,.42,stone)
  face([47.05,.16,z+3.2],[47.05,.16,z-3.2],[47.05,5.3,z-3.2],[47.05,5.3,z+3.2],0xffffff,12,0,0,1,1)
  box(48.6,3.12,z,.18,.18,5.5,wood)
  box(48.45,3.02,z,.12,.08,5,amber,1)
  box(48.05,.16,z+.4,.42,.62,3.7,wood)
  box(48.1,.78,z+.4,.62,.07,3.9,0xc38a52)
  person(47.6,z+R()*2-1)
  for(let i=0;i<6;i++){
   box(48.72,2.48,z+(i-2.5)*.64,.04,.64,.57,accent)
   const p=z-1.2+i*.63
   rod([48.1,.85,p],[48.1,1.14,p],.065,any([0x527848,0xa8542c,0xe9dcc2]),0,.03,5)
  }
  if(type<2){
   for(let i=0;i<10;i++){
    const p=z-2.7+i*.54,q=p+.54,c=type?(i%2?0x927257:0x7c5e48):i%2?pearl:accent
    face([48.6,3.34,p],[50.3,2.66,p],[50.3,2.66,q],[48.6,3.34,q],c)
    face([50.3,2.66,p],[50.3,2.46,p],[50.3,2.46,q],[50.3,2.66,q],c)
   }
   for(const s of [-2.6,2.6])wire([48.6,2.3,z+s],[50.27,2.65,z+s],.035,wood)
  }else{
   box(48.72,3.45,z,.12,.62,3,0xffd18a,1)
   for(let i=0;i<4;i++){
    box(48.8,3.56,z+(i-1.5)*.62,.03,.4,.08,dark)
    box(48.8,3.72,z+(i-1.5)*.62,.03,.07,.34,dark)
    lantern(48.95,2.42,z+(i-1.5)*1.1,.24,i%2?0xffa040:0xff602b)
   }
   box(48.8,3.08,z,.42,.08,4.4,wood)
  }
  box(49.27,3,z-4.35,.54,1.65,.16,any([0xe13d30,0xffa52b,0x2b91bd]),1)
  for(let i=0;i<3;i++)box(49.27,3.16+i*.48,z-4.35,.3,.3,.19,pearl,1)
  rod([49.09,.16,z-4.8],[49.09,6,z-4.8],.065,steel)
  box(49.45,.16,z+4.15,.66,.42,.9,0x887c6d)
  rock(49.45,.85,z+4.15,.36,.45,.48,any(green),5)
  if(type===1){
   for(const e of [-.44,.44])rod([49.93,.36,z-4.2+e],[50.03,.36,z-4.2+e],.2,dark,0,.2,9)
   box(49.98,.38,z-4.2,.2,.22,.62,0xd6ddd9)
   box(49.98,.6,z-4.34,.22,.1,.45,dark)
   wire([49.98,.45,z-3.82],[49.98,.92,z-3.92],.04,steel)
   wire([49.76,.92,z-3.92],[50.2,.92,z-3.92],.03)
  }else person(50.1,z-3.7-R())
  for(let i=0;i<26;i++){
   const near=i<18,p=near?(i%2?1:-1)*(5-R()*1.5):R()*10-5,L=near?1+R()*R()*5.2:.4+R()*1.2
   for(let y=7.12;y>7.12-L;y-=.19){
    const s=.12+R()*.1,x=(y>5.75?49.38:49.19)+R()*.12
    const w=Math.max(-49.8,Math.min(49.8,z+p+Math.sin(y*2+i)*.13+(R()-.5)*.2))
    face([x,y-s,w],[x+.09,y,w+s*.8],[x,y+s,w],[x+.05,y,w-s*.8],any(green),5)
   }
  }
 }
 box(45.4,6.1,0,7.6,.5,100,stone)
 box(49.17,5.95,0,.32,.2,100,0xc1b8a7)
 for(let z=-49.2;z<50;z+=1.8)box(49.13,5.73,z,.24,.22,.3,stone)
 for(const x of [41.74,49.12]){
  box(x,6.6,0,.2,.45,100,0xb8b0a2)
  box(x,7.05,0,.23,.08,100,0xd0c8b9)
  for(const y of [7.42,7.74])box(x,y,0,.055,.055,100,0x8b9698)
  for(let z=-49.5;z<50;z+=2.75)box(x,7.12,z,.07,.65,.07,steel)
 }
 box(45.3,6.6,0,6.9,.13,100,0x887969,5)
 box(45.1,6.7,0,.34,.17,100,0xa7a69e)
 for(const x of [43.3,X]){
  for(let z=-49.5;z<50;z+=1.15)box(x,6.69,z,2.5,.15,.4,0x67503f)
  for(const s of [-.75,.75]){
   box(x+s,6.84,0,.24,.06,100,0x68513f)
   box(x+s,6.9,0,.11,.17,100,0xb6bdbe)
  }
 }
 const spans=[-47,-32,-17,-2,13,37,49]
 spans.forEach((z,i)=>{
  for(const x of [41.8,48.86]){
   box(x,6.6,z,.2,7.25,.22,steel)
   box(x,6.6,z,.28,.2,.42,0x8a9292)
  }
  for(const y of [13.1,13.65])box(45.33,y,z,7.1,.1,.16,steel)
  for(let j=0;j<8;j++)wire([41.8+j*.8825,j%2?13.15:13.7,z],[41.8+(j+1)*.8825,j%2?13.7:13.15,z],.045,steel)
  for(const x of [43.3,X]){
   rod([x,12.7,z],[x,13.12,z],.07,0xe4ded0,0,.1,6)
   wire([x+.6,13.12,z],[x+.6,12,z],.04,steel)
   wire([x+.6,12,z],[x,11.8,z],.03,steel)
   if(i===6)continue
   const w=spans[i+1]-z,n=Math.round(w/2),at=j=>[x,12.02+.7*(2*j/n-1)**2,z+w*j/n]
   wire([x,11.8,z],[x,11.8,z+w])
   for(let j=0;j<n;j++){
    wire(at(j),at(j+1))
    if(j)wire([x,11.8,z+w*j/n],at(j),.014)
   }
  }
 })
 for(const s of [-1,1]){
  const z=s*47.36
  box(45.4,6.66,s*49.94,7.43,5.27,.11,0x202a33)
  for(let i=0;i<8;i++){
   const x=42.28+i*.89
   box(x,8.27,s*50.016,.845,2.33,.054,i%3===0?0x7b969d:0x4d676e)
   box(x,10.48,s*50.04,.845,.094,.06,amber,1)
   box(x,7.46,s*50.04,.845,.54,.081,0x738489)
  }
  box(45.4,11.53,s*50.036,7.44,.253,.09,lime)
  for(const x of [41.95,45.4,48.85])box(x,6.8,s*50.082,.15,5.02,.087,steel)
  for(const x of [41.7,49.15]){
   for(const q of [-1,1])box(x,6.62,z+q*2.31,.18,5.16,.18,steel)
   box(x,10.98,z,.24,.88,5,steel)
   box(x,11.08,z,.26,.16,4.97,pearl,1)
   box(x,7.24,z,.15,3.86,4.82,0x435563)
   for(let j=-2;j<=2;j++)box(x,7.15,z+j,.21,4.21,.085,silver)
  }
  box(45.42,11.81,z,7.83,.24,5.13,steel)
  for(let j=0;j<14;j++)box(41.77+j*.563,12.04,z,.13,.08,5,0x879398)
  box(45.41,11.23,s*44.8,7.74,.47,.08,0x45545b)
  box(45.41,11.12,s*44.84,7.5,.117,.04,amber,1)
 }
 return commuter()
 function commuter(){
 const {box,face,rod,finish}=shop(722)
 const wire=(p,q,r=.025,c=dark)=>rod(p,q,r,c,0,r,3)
 const P=[[1.53,7.55],[1.56,9.95],[1.38,10.35],[.85,10.6],[0,10.67]]
 for(let i=0;i<6;i++){
  const z=31-i*14,back=z-6.8,front=z+(i?6.8:6.3),nose=37.8
  for(const s of [-1,1])for(let m=0;m<4;m++){
   const [a,h]=P[m],[c,y]=P[m+1],at=(w,u,v)=>[X+s*w,u,v]
   face(at(a,h,back),at(a,h,front),at(c,y,front),at(c,y,back),m?0xaeb7b9:silver)
   for(const e of [back,front])face(at(a,h,e),at(c,y,e),[X,7.55,e],null,steel)
   if(!i){
    face(at(a,h,front),at(a*.9,h,nose),at(c*.9,y,nose),at(c,y,front),silver)
    face(at(a*.9,h,nose),at(c*.9,y,nose),[X,7.55,nose],null,0xe8ebe6)
   }
  }
  box(X,7.28,z,2.65,.3,12.7,dark)
  box(X,8.08,z,3.18,.42,12.54,lime)
  box(X,9.88,z,3.18,.1,12.54,lime)
  for(const d of [-4.8,-1.6,1.6,4.8]){
   box(X,7.66,z+d,3.16,2.18,1.1,0xebeee9)
   box(X,7.68,z+d,3.19,2.12,.035,dark)
   for(const e of [-.27,.27])box(X,8.7,z+d+e,3.2,.88,.36,0xd8ad61,1)
  }
  for(const d of [-5.95,-3.2,0,3.2,5.95]){
   const w=Math.abs(d)>5?.6:1.9
   box(X,8.62,z+d,3.17,1.16,w,dark)
   for(const e of [-1,1])box(X,8.7,z+d+e*w/4,3.2,.82,w/2-.07,0xeabb6b,1)
  }
  for(const d of [-3,3]){
   box(X,10.58,z+d,1.9,.34,3,0x929da1)
   box(X,10.92,z+d,1.3,.03,2.3,steel)
  }
  for(const d of [-5.1,-3.7,3.7,5.1])for(const s of [-1,1])rod([X+s*.68,7.37,z+d],[X+s*1.05,7.37,z+d],.3,0x495156,0,.3,8)
  if(i<5)box(X,7.8,z-7,2,2.4,.44,dark)
  if(i%2){
   for(const s of [-1,1]){
    wire([X+s*.55,10.6,z],[X+s*.4,11.2,z+.75],.04)
    wire([X+s*.4,11.2,z+.75],[X+s*.3,11.74,z],.035)
   }
   wire([X-.8,11.75,z],[X+.8,11.75,z],.04)
  }
 }
 box(X,8.72,37.81,2.5,1.2,.06,0x15212a)
 box(X,9.98,37.81,2.15,.4,.06,dark)
 box(X-.1,10.05,37.84,1.45,.25,.06,0xffa52e,1)
 face([X-1.05,8.85,37.85],[X-.75,8.85,37.85],[X-.2,9.8,37.85],[X-.5,9.8,37.85],0x587180)
 box(X,8.04,37.81,2.74,.4,.08,lime)
 wire([X+.15,8.78,37.87],[X+.75,9.4,37.87],.025,steel)
 for(const s of [-1,1]){
  box(X+s*1.02,8.46,37.82,.56,.24,.08,dark)
  rod([X+s*1.12,8.58,37.84],[X+s*1.12,8.58,37.92],.11,0xfff2c9,1,.11,9)
  rod([X+s*.88,8.58,37.84],[X+s*.88,8.58,37.9],.07,0xe8352a,1,.07,7)
  wire([X+s*1.2,7.65,37.86],[X+s*1.2,8,37.86],.03,steel)
 }
 box(X,7.1,37.5,2.6,.46,.5,0x424b50)
 box(X,7.3,37.95,.36,.25,.55,dark)
 box(X,8.76,-45.86,2.63,1.24,.09,0x223441)
 for(const s of [-1,1])box(X+s*1.11,8.36,-45.89,.21,.16,.08,0xf72016,1)
 return finish()
 }
}
