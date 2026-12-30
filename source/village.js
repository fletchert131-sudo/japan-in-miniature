import {iso,polar,tint} from './miniature.js'
import {sprays} from './blossom.js'
import {west,north,ground} from './shore.js'
const pi=Math.PI,diag=pi/4
const timber=0x743a21,cream=0xffecd1,slate=0x3d3c48,red=0xe23112,gold=0xf2b149
export function village(s,cards){
 const {rod,box,rock,face,ran,pick}=s
 const plots=[]
 const block=(u,y,f,w,h,d,c,k=0,r=0)=>box(...iso(u,y,f),w,h,d,c,k,diag+r)
 const stem=(u,y,f,h,r,c,k=0,r2=r)=>rod(iso(u,y,f),iso(u,y+h,f),r,c,k,r2,7)
 function petals(p,w,i,rich=false){
  const a=ran()*pi,u=i%2*.5+.006,v=(i<2?.5:0)+.006
  const c=tint(i===2?0xe6efd3:i===3?0xb6c6ab:i===1?0xffdae3:0xfff7f2,.84+ran()*.17)
  for(let j=0;j<(rich?4:3);j++){
   const turn=a+j*2.094+ran()*.1,r=w*(.82+ran()*.35)
   const slope=j===0?1.19:j===3?-.67:.16+ran()*.31
   const P=(x,y)=>polar(...polar(p[0],p[1]+y*Math.cos(slope),p[2],x,turn),y*Math.sin(slope),turn+pi/2)
   cards.face(P(-r,-r),P(r,-r),P(r,r),P(-r,r),c,13,u,v,u+.488,v+.487)
  }
 }
 function crown(u,y,f,h,i=0,rich=true){
  if(Math.abs(u+29)<3.6&&Math.abs(f-.9)<3.8)h*=.643
  const bark=pick([0x563329,0x4d3028,0x432519])
  const base=iso(u,y-.31,f),fork=iso(u+h*(ran()-.5)*.16,y+h*.44,f)
  rod(base,fork,h*.046,bark,4,h*.033,5)
  for(let j=0;j<(rich?7:3);j++){
   const a=2.4*j+u
   const end=polar(fork[0],y+h*(.57+.24*ran()),fork[2],h*.33*Math.sqrt(j/(rich?7:3)),a)
   rod(fork,end,h*.024,bark,4,h*.006,4)
   petals(end,h*(rich?.228:.34),i,rich)
   if(rich){
    const tip=polar(end[0],end[1]+.134*h,end[2],.14*h,a-.54)
    rod(end,tip,h*.012,bark,4,h*.002,4)
    petals(tip,h*.19,i)
   }
  }
 }
 function pine(u,y,f,h){
  const p=iso(u,y,f)
  rod(p,iso(u+.02*h,y+h*.94,f),h*.039,0x3a2e23,4,h*.005,4)
  for(let j=0;j<5;j++){
   const a=2.41*j+f,r=h*(.225-j*.026)
   const branch=polar(p[0],y+h*(.45+j*.121),p[2],r*.46,a)
   rod(iso(u,y+h*(.26+j*.122),f),branch,.019*h,0x342920,4,.032,4)
   rock(...branch,r,r*.52,r*.94,pick([0x1a4029,0x264629,0x44612a]),5,5)
   petals(branch,r*1.1,3)
  }
 }
 function roof(u,y,f,w,h,turn=0,rich=false){
  for(let i=0;i<4;i++){
   const a=i*pi/2+turn
   const P=(x,t,dy=0)=>{
    const lift=h*((1-t)*1.14+.32*t**6*Math.abs(x)**3+.12*(1-t)**5)
    return iso(u+(x*Math.cos(a)+Math.sin(a))*t*w,y+lift+dy,f+(Math.cos(a)-x*Math.sin(a))*t*w)
   }
   const N=rich?16:8
   for(let j=0;j<N;j++){
    const x=j*2/N-1,q=(j+1)*2/N-1
    const p=P(x,1),b=P(q,1)
    face(p,b,P(q,.25),P(x,.25),slate,6,j,0,j+1,w)
    face(p,P(x,1,-.17),P(q,1,-.17),b,0x273040)
    face(P(x,1,-.17),P(x,.42,-.54),P(q,.42,-.54),P(q,1,-.17),timber)
    if(rich){
     rod(p,b,.042,0xeeaf67,0,.042,4)
     rod(p,P(x,.25),.044,0x8b8783,6,.024,4)
     rod(P(x,.98,-.21),P(x,.54,-.59),.061,0xcc5626,0,.085,4)
    }
   }
   rod(P(-1,1.03,.08),P(-1,.14,.06),rich?.153:.089,0x505567,6,.076,6)
   if(rich)rod(P(-1,1,-.59),P(-1,1,-.16),.06,gold,1,.11)
  }
  block(u,y+h*.82,f,w*.54,h*.27,w*.54,slate,6,turn)
 }
 function hall(u,f,y,r,levels,temple=false){
  plots.push([u,f,r*.95])
  const inn=!temple&&f< -9&&u< -8,store=f< -9&&u> -6&&u<4
  const angle=temple?.16:f>0?.36:inn?.07:store?.96:.353*Math.sin(u)
  block(u,-.19,f,r*1.59,y+.37,r*1.59,0x897662,8,angle)
  for(let i=0;i<levels;i++){
   const w=r*(1-i*(temple?.094:inn?.027:.09)),h=temple?2.57:inn?2.32:2.11,b=y+.14+h*i
   const L=(x,z)=>[u+x*Math.cos(angle)+z*Math.sin(angle),f+z*Math.cos(angle)-x*Math.sin(angle)]
   const B=(x,z,l,a,c,d,col,k=0)=>{const [X,F]=L(x,z);block(X,b+l,F,a,c,d,col,k,angle)}
   const lacquer=temple?0xec3411:pick([0x492517,0x712e18,0x582621,0x37201f])
   B(0,0,0,w*1.59,.16,w*1.59,temple?0xa32211:timber,4)
   B(0,0,.14,w*1.17,1.72,w*1.17,temple?0xaa4226:0xe5974a,1)
   for(const side of [-1,1]){
    const z=w*.603*side
    B(0,z,.18,w*1.39,.27,.18,lacquer)
    B(z,0,.18,.18,.27,w*1.39,lacquer)
    for(let j=-4;j<=4;j++){
     const d=w*j*.153
     const l=j%2===0?.134:.056
     B(d,z,.31,l,1.44,.15,lacquer)
     B(z,d,.31,.15,1.44,l,lacquer)
     if(temple||f>0){
      B(d*1.22,z*1.25,.1,.056,.59,.061,lacquer)
      B(z*1.25,d*1.22,.1,.061,.59,.056,lacquer)
     }
    }
    for(const l of [.69,1.36,1.64]){
     const z1=l<1?z*1.25:z
     B(0,z1,l,w*1.57,.076,.096,lacquer)
     B(z1,0,l,.096,.076,w*1.57,lacquer)
    }
   }
   if(temple||f>0)for(let side of [-1,1]){
    for(let j=-4;j<=4;j++){
     const x=j*w*.16
     B(x,side*w*.755,1.48,.171,.37,.266,lacquer)
     B(side*w*.755,x,1.48,.266,.37,.171,lacquer)
     B(x,side*w*.775,1.54,.119,.077,.284,cream)
     B(side*w*.775,x,1.54,.284,.077,.119,cream)
    }
   }
   B(0,0,1.43,w*1.64,.29,w*1.64,lacquer)
   B(0,0,1.68,w*1.79,.09,w*1.79,temple?gold:0x4a2d22)
   if(inn||store){
    for(const side of [-1,1]){
     B(0,side*w*.625,1.14,w*1.25,.46,.12,cream)
     B(side*w*.625,0,1.14,.12,.46,w*1.25,cream)
     if(i===0&&inn)for(let j=-4;j<=4;j++){
      B(w*.16*j,side*w*.78,0,.122,1.74,.12,timber)
      B(w*.16*j,side*w*.78,.14,.128,.27,.136,0x423c32)
     }
    }
   }
   if(!temple&&f< -9&&(u<0||u>24||u===22.7)&&(i===levels-1||inn)){
    const P=(x,z,y)=>{
     const top=i===levels-1
     const ridge=(store?4.55:inn?2.97:3.42)
     const span=inn?1.23:1
     const [X,F]=L(x*span,z)
     return iso(X,b+(y===3.42?(top?ridge:2.5):y),F)
    }
    for(const sign of [-1,1]){
     const z=sign*w*.94
     face(P(-w,z,1.72),P(w,z,1.72),P(w,0,3.42),P(-w,0,3.42),0x47454b,6,0,0,w*5,3)
     face(P(-w*sign,0,3.42),P(-w*sign,z,1.72),P(-w*sign,-z,1.72),null,inn||store?cream:timber,inn||store?0:4)
     for(const edge of [-w,w])rod(P(edge,z,1.72),P(edge,0,3.42),.097,0x514e58)
     rod(P(-w,z,1.72),P(w,z,1.72),.084,0x4d4543)
     rod(P(-w,0,3.42),P(w,0,3.42),.124,0x625357)
    }
   }else roof(u,b+1.86,f,w,i===levels-1?2.26:1.54,angle,temple||f>0)
  }
 }
 const U=-37.4,F=-11.9,Y=7.36
 hall(U,F,Y,6.56,5,true)
 stem(U,Y+13.35,F,5.48,.168,0xcb8537,0,.048)
 for(let i=0;i<10;i++)stem(U,Y+13.66+i*.44,F,.155,.68-i*.048,gold)
 rock(...iso(U,Y+18.84,F),.18,.32,.18,gold)
 function gate(u,f,y,w){
  for(const x of [-1,1]){
   stem(u+w*.31*x,y-.22,f,w*.84,w*.043,red,0,w*.037)
   stem(u+w*.31*x,y-.21,f,w*.23,w*.055,slate)
  }
  block(u,y+w*.52,f,w*.85,w*.047,.29,red)
  block(u,y+w*.67,f,w*.95,w*.084,.51,red)
  block(u,y+w*.74,f,w*1.05,w*.061,.66,slate)
  block(u,y+w*.536,f+.14,.41,.81,.099,gold)
  for(let i=0;i<11;i++)block(u,y-i*.183-.15,f+i*.398,3.55,.195,.43,0xc9ae91,8)
  plots.push([u,f,3.42])
 }
 gate(-22.7,5.1,3.19,6.57)
 gate(-28.9,30.6,4.12,8.34)
 hall(-21.44,12.5,2.13,3.87,1)
 hall(-21.66,22.3,2.5,4.55,1)
 hall(-18,41.5,2.59,3.64,2)
 for(const [u,r,l] of [[-19,1.8,1],[-12,3.4,2],[-1.7,2.19,1],[12.2,3.61,2],[22.7,2.84,1],[29,1.9,1],[41,3.13,2]])hall(u,north(u)-(u===-1.7||u===22.7?4.07:1.96),1.07,r,l)
 function stone(x,y,z,w,h,d,c,k,n){
  const skew=ran()*.41-.2,phase=ran()*6.28,rows=[]
  const sides=Array.from({length:n},()=>[ran(),ran(),ran(),ran()])
  const m=w>.43?5:3
  for(let i=0;i<=m;i++){
   const b=(i/m-.4)*2.61,sn=Math.sin(b),cs=Math.cos(b)
   const row=sides.map(([a,v,r,l],j)=>{
    const theta=(j+.22*a)*2*pi/n+phase
    const radius=cs*(.87+v*.23+.065*sn*(l-.5))
    return [x+w*(radius*Math.sin(theta)+skew*sn),y+h*(sn+cs*(r-.5)*.22),z+d*radius*Math.cos(theta)]
   })
   const prior=rows[i-1]
   if(prior)for(let j=0;j<n;j++){
    const next=(j+1)%n
    face(prior[j],prior[next],row[next],row[j],c,k,j*2*pi/n+phase,(i-1)/m,(j+1)*2*pi/n+phase,i/m)
   }
   rows.push(row)
  }
 }
 function pier(x,z,l,w){
  for(let i=0;i<l;i++){
   const u=x+i*.53
   block(u,.641,z,.51,.163,w,tint(0xad7547,.81+ran()*.36),4)
   if(i%4===0||i===l-1)for(const k of [-1,1]){
    const f=z+k*(w*.5-.11)
    stem(u,-.16,f,1.94,.124,timber)
    stem(u,1.71,f,.147,.15,slate)
    if(i<l-1)block(u+1.06,1.43,f,2.23,.089,.106,0xb66d32)
   }
  }
  for(const k of [-1,1])block(x+l*.265,.35,z+k*(w*.5-.22),l*.53,.34,.23,0x583327,4)
 }
 pier(-20,16.92,12,2.64)
 pier(-15.52,47.66,23,3.42)
 for(let j=0;j<39;j++){
  const f=2+j*1.12,x=west(f)-.19
  block(x,-.16,f,2.6,1.12,1.24,0x907f6c,8)
  if(j%3===0){
   stem(x+.99,.86,f,1.3,.081,0x533422)
   block(x+.99,.925,f,.32,.31,.32,slate,8)
   block(x+.99,2.014,f,.51,.093,.51,timber)
   block(x+.99,2.09,f,.39,.52,.39,0xffdf91,7)
   for(const a of [-1,1])for(const b of [-1,1])block(x+.99+a*.189,2.07,f+b*.189,.041,.58,.041,0x361f1d)
   for(const h of [2.17,2.54])block(x+.99,h,f,.42,.028,.42,timber)
   block(x+.99,2.6,f,.56,.068,.56,slate)
   stem(x+.99,2.655,f,.209,.412,slate,0,.039)
   stem(x+.99,2.841,f,.1,.057,gold)
  }
 }
 for(let i=0;i<81;i++){
  const f=i*.626-7.5,u=west(f)+1.23+ran()*.63
  stone(...iso(u,.115,f),.39+ran()*.38,.21+ran()*.37,.65,pick([0x918470,0x675e55,0x716652]),10,9)
 }
 for(let j=0;j<3;j++){
  const [x,f]=[[-27,23],[-19,34.4],[-20.5,-6]][j]
  crown(x,ground(x,f)-.34,f,j===0?3.93:6.62,j%2)
 }
 for(let u of [-36,-27,-23.6,-15.8,-5,3,7,17,25.7,34])crown(u,1.29,north(u)-.86,3+1.5*ran(),pick([0,1]))
 function reserved(u,f){
  return (f>36&&u<0)||(f>-11&&f<13&&Math.abs(u+37)<6.5)||(f>1&&f<38&&Math.abs(u+28.1)<3.9)||Math.abs(u-(-5.7-(41.6-f)*.515))<3.14&&f<31&&f>0||plots.some(([x,z,r])=>Math.abs(u-x)<r+1&&Math.abs(f-z)<r+1)||Math.abs(u-west(f))<1.3&&f>0||f>44&&f<51&&u> -22
 }
 const line=[[-17,.52,34.5],[-15.4,3.72,34.6],[-14,5.6,34.65],[-12.1,6.78,34.25],[-10.6,7.11,34],[-9.5,7.09,33.5],[-8.3,6.88,33.26],[-7.33,6.81,33.14]]
 for(let j=1;j<line.length;j++){
  const [x,b,z]=line[j],r=.516*Math.pow(1-j/9,1.6)
  rod(iso(...line[j-1]),iso(x,b,z),r*1.31,0x46271d,12,r,13)
  for(let side of [-1,1]){
   const tip=iso(x+ran()*.95,b+side*(.29+ran()*.48),z+side*ran()*1.23)
   rod(iso(x,b,z),tip,r*.5,0x482a23,4,.028)
   petals(tip,.517,pick([0,0,1]),true)
   if(j>2)for(let i=0;i<4;i++){
    const end=polar(tip[0],tip[1]+(ran()-.44)*1.21,tip[2],.76,i*2.4)
    rod(tip,end,.036,0x583024,4,.012,4)
    petals(end,.314+.134*ran(),pick([0,1,1]))
   }
  }
 }
 sprays(s,line)
 for(let j=0;j<19;j++){
  const f=ran()*19-16,u=west(f)+ran()*2.1-3.6
  crown(u,ground(u,f)-.23,f,2.74+ran()*1.91,pick([0,0,1]))
 }
 for(let i=0;i<=150;i++){
  const u=i*.5-29,f=north(u)
  const z=f+ran()*.56
  const r=.45+ran()*.47
  rock(...iso(u,.01,z),r,r*.81,r*.84,pick([0x65665b,0x626157,0x5b5847]),5)
  if(!reserved(u,z))petals(iso(u,.57+ran()*.47,z-.094),1.27,pick([2,3,3]))
  const b=1.41+ran()*2.58
  const h=ground(u,z-7)
  pine(u,h-.49,z-8,b*1.37)
  if(i%3===0&&!reserved(u,z))crown(u,.13,z-.5,1.93+ran()*1.49,pick([0,1]))
 }
 for(let j=0;j<252;j++){
  const f=ran()*32.82+1.5,u=west(f)+1.81+.91*ran()
  const r=.086+ran()**2*.44,c=pick([0x736350,0x51483a,0x56534a,0x9e8c75])
  stone(...iso(u,.055,f),r,r*.743,r*.85,c,10,8)
  if(j%4===0){
   const at=iso(west(f)-1.23,.96+ran()*.48,f)
   petals(at,.5+ran()*.75,pick([2,3]))
  }
 }
 for(let j=0;j<35;j++){
  const u=-19.52-j*.16,f=6.3+j*.15
  rock(...iso(u,1.03+ran()*.45,f),.87,.88,.67,0x5a5148,5)
 }
 for(let i=0;i<69;i++){
  const u=i*.96-26,z=north(u)-4.39
  if(!reserved(u,z))petals(iso(u,3.02+ran()*.62,z),1.75+ran()*.52,3)
 }
 for(let i=0;i<86;i++){
  const f=6+29*i/85,u=west(f)+1.39
  for(let j=0;j<9;j++){
   const a=2.399*j,h=.17+.27*Math.sin(i*23+j*5)**2
   const x=u+.16*Math.cos(a),z=f+.22*Math.sin(a)
   const tip=iso(x+.25*Math.cos(a),.34+h,z+.23*Math.sin(a))
   face(iso(x-.055,.23,z),iso(x+.055,.23,z),tip,null,j%3===0?0x99aa38:0x577421,5)
  }
 }
 return {crown,pine,petals,reserved,block,stem,roof,stone,note:iso(U,Y+18.8,F)}
}
