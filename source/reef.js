import {mix,sat,iso,tint} from './miniature.js'
export function okinawa(shop){
 const {ran,pick,face,box,rod,rock,tree}=shop
 const PI=Math.PI,R2=Math.SQRT1_2,FRONT=PI/4
 const ss=(a,b,v)=>{const t=sat((v-a)/(b-a));return t*t*(3-2*t)}
 const blend=(a,b,t)=>{t=sat(t);const g=n=>Math.round(mix(a>>n&255,b>>n&255,t))<<n;return g(16)|g(8)|g(0)}
 const noise=(x,z)=>(Math.sin(x*.41+1.7*Math.sin(z*.23))+Math.sin(z*.53-1.3*Math.sin(x*.31))+.6*Math.sin((x+z)*.97))/2.6
 const sf=(x,z)=>[(x-z)*R2,(x+z)*R2]
 const inside=(x,z,r=0)=>Math.max(Math.abs(x),Math.abs(z))+r<49.9
 const yawOf=(ds,df)=>{const p=iso(ds,0,df);return Math.atan2(-p[2],p[0])}

 const K=[[-74,-6],[-63,3],[-55,11],[-48,18],[-43,20],[-38,18],[-33,13.5],[-26,9],[-18,5],[-10,2.3],[-2,.7],[6,0],[13,-1],[20,-2],[30,-2.5],[37,-2.5],[43,-1],[49,3],[53,3],[57,-1],[60,-10],[64,-18],[74,-30]]
 const slopeAt=i=>{const a=K[Math.max(0,i-1)],b=K[Math.min(K.length-1,i+1)];return (b[1]-a[1])/(b[0]-a[0])}
 function coast(s){
  s=Math.min(73.9,Math.max(-73.9,s))
  let i=0
  while(s>K[i+1][0])i++
  const a=K[i],b=K[i+1],w=b[0]-a[0],t=(s-a[0])/w,t2=t*t,t3=t2*t
  return a[1]*(2*t3-3*t2+1)+slopeAt(i)*w*(t3-2*t2+t)+b[1]*(3*t2-2*t3)+slopeAt(i+1)*w*(t3-t2)
 }
 const grade=s=>Math.hypot(1,(coast(s+.2)-coast(s-.2))/.4)
 const shore=(s,f)=>(coast(s)-f)/grade(s)
 const Q=(s,d,y=0)=>iso(s,y,coast(s)-d*grade(s))
 const quayMask=s=>ss(11.5,13.5,s)*(1-ss(36,38.5,s))
 const leftMask=s=>ss(-31,-39,s)
 const rightMask=s=>ss(37,44,s)
 const bell=(s,f,a,b,ra,rb)=>Math.exp(-(((s-a)/ra)**2)-(((f-b)/rb)**2))

 function natural(s,f){
  const d=shore(s,f),L=leftMask(s),R=rightMask(s),q=quayMask(s)
  if(d<=0){
   const water=-d
   const sand=ss(0,27,water)*(7.38+.57*noise(s*.48,f*.5)+.23*noise(s*2.16,f*2.16))
   const wall=bell(s,f,-1.6,45,4.6,8.3)*1.38+bell(s,f,13.7,46.1,3.7,7.4)*1.88
   const ledge=ss(11,22,water)*(wall+1.25*bell(s,f,3.7,29,11,4.8)+1.08*bell(s,f,-18,37,12,6.1))
   return -.98*ss(0,7,water)-sand+ledge
  }
  const back=ss(8,36,d),v=1.55+back*5
  let h=mix(mix(d*.1,v,ss(8,9,d)),v*ss(0,.8,d),q)
  h=mix(h,(4+9*bell(s,f,-47,2,12,15))*ss(-.3,5,d)+back*1.5,L)
  h=mix(h,(3.4+7.5*bell(s,f,51,-6,11,13))*ss(-.3,4.5,d)+back*1.5,R)
  h+=19*bell(s,f,1,-51,27,17)*ss(6,20,d)
  h+=9.5*bell(s,f,39,-26,10,9.5)*ss(4,12,d)
  h+=6*bell(s,f,-34,-27,13,11)*ss(6,16,d)
  return h+.45*noise(s*1.4,f*1.4)*ss(12,20,d)
 }

 const homes=[
  {s:-20,f:-9.5,w:7.4,d:5.6,a:.14,big:1},{s:-3,f:-12,w:8.4,d:5.8,a:-.05,big:1},
  {s:20.5,f:-8.5,w:7.6,d:5.2,a:0,cafe:1},{s:-31,f:-10,w:6.2,d:5,a:.24},
  {s:-19,f:-20.5,w:6.4,d:5,a:-.12},{s:-8.5,f:-23,w:6.2,d:4.8,a:.16},
  {s:-29,f:-26,w:6.2,d:4.8,a:.1},{s:3.5,f:-21.5,w:6.6,d:5,a:-.17},
  {s:12,f:-15.5,w:6.2,d:4.8,a:.1},{s:19,f:-21.5,w:6.8,d:5,a:-.14},
  {s:9,f:-29.5,w:6,d:4.6,a:.12},{s:18,f:-32,w:6,d:4.6,a:-.08},{s:-1.5,f:-31.5,w:6,d:4.6,a:.05}]
 const pads=[]
 function pad(s,f,yaw,hw,hd){
  const p=iso(s,0,f),o={x:p[0],z:p[2],c:Math.cos(yaw),t:Math.sin(yaw),hw,hd,y:Math.max(1.6,natural(s,f))}
  pads.push(o)
  return o
 }
 for(const h of homes){h.yaw=FRONT+h.a;h.pad=pad(h.s,h.f,h.yaw,h.w/2+1,h.d/2+1)}
 const lightPad=pad(39,-27,FRONT,2.9,2.9),viewPad=pad(-47,3,FRONT,3.6,3.6)
 function padDist(o,x,z){
  const dx=x-o.x,dz=z-o.z,l=Math.abs(dx*o.c-dz*o.t)-o.hw,m=Math.abs(dx*o.t+dz*o.c)-o.hd
  return Math.hypot(Math.max(0,l),Math.max(0,m))
 }
 let road=[]
 function roadNear(x,z){
  let best=1e9,y=0
  for(let i=1;i<road.length;i++){
   const a=road[i-1],b=road[i],ux=b[0]-a[0],uz=b[2]-a[2]
   const t=sat(((x-a[0])*ux+(z-a[2])*uz)/(ux*ux+uz*uz)),r=Math.hypot(x-a[0]-t*ux,z-a[2]-t*uz)
   if(r<best){best=r;y=mix(a[1],b[1],t)}
  }
  return [best,y]
 }
 function HT(x,z){
  const [s,f]=sf(x,z)
  let h=natural(s,f)
  const d=shore(s,f)
  if(d<=0)return h
  let sum=0,sy=0,top=0
  for(const o of pads){
   const r=padDist(o,x,z)
   if(r<2.6){const w=1-ss(.5,2.6,r);sum+=w*w;sy+=w*w*o.y;top=Math.max(top,w)}
  }
  if(sum>0)h=mix(h,sy/sum,top*Math.max(ss(8,9.2,d),quayMask(s),leftMask(s)))
  if(road.length&&s>19&&f<-2){const [r,y]=roadNear(x,z);if(r<5.2)h=mix(h,y,1-ss(2.8,5.2,r))}
  return h
 }
 {
  let p=[[27,-8.2],[32,-10],[39,-11.5],[43.5,-16],[41,-20.2],[34,-21.8],[28,-26],[26,-33],[28,-38],[30,-40.71]]
  for(let n=0;n<3;n++){
   const o=[p[0]]
   for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];o.push([mix(a[0],b[0],.25),mix(a[1],b[1],.25)],[mix(a[0],b[0],.75),mix(a[1],b[1],.75)])}
   o.push(p[p.length-1]);p=o
  }
  const r=p.map(([s,f])=>{const q=iso(s,0,f);q[1]=HT(q[0],q[2]);return q})
  for(let n=0;n<26;n++)for(let i=1;i<r.length-1;i++)r[i][1]=(r[i-1][1]+r[i][1]*2+r[i+1][1])/4
  road=r
 }
 const paths=[[[-12,-4.5],[-12,-15.8]],[[-12,-15.8],[-27,-17]],[[-12,-15.8],[-3,-17]],[[-3,-17],[5.8,-14.5]],[[5.8,-14.5],[8.6,-24.5]],[[8.6,-24.5],[14,-26.4]],[[14,-26.4],[25,-27]],[[-3,-17],[-3,-26.5]],[[5.8,-14.5],[6.8,-8.8]],[[6.8,-8.8],[14,-8.5]],[[-27,-17],[-37,-10]],[[-37,-10],[-43.5,-1]]]
 function pathDist(s,f){
  let r=1e9
  for(const [a,b] of paths){
   const u=b[0]-a[0],v=b[1]-a[1],t=sat(((s-a[0])*u+(f-a[1])*v)/(u*u+v*v))
   r=Math.min(r,Math.hypot(s-a[0]-t*u,f-a[1]-t*v))
  }
  return r
 }
 function free(x,z,r){
  if(!inside(x,z,r))return false
  for(const o of pads)if(padDist(o,x,z)<r)return false
  const [s,f]=sf(x,z)
  return !(s>19&&roadNear(x,z)[0]<2+r)&&pathDist(s,f)>.6+r*.6
 }

 function frame(x,y,z,yaw){
  const c=Math.cos(yaw),t=Math.sin(yaw),F=(l,h,m)=>[x+c*l+t*m,y+h,z-t*l+c*m]
  F.yaw=yaw
  return F
 }
 const at=(s,y,f,yaw)=>{const p=iso(s,y,f);return frame(p[0],p[1],p[2],yaw)}
 const bx=(F,l,h,m,w,hh,d,c,k,rc)=>{const p=F(l,h,m);box(p[0],p[1],p[2],w,hh,d,c,k,F.yaw,rc)}
 const blob=(p,w,h,d,c,k=0,N=5)=>rock(p[0],p[1],p[2],w,h,d,c,k,N)
 function pr(F,l0,l1,t0,t1,w,wt,y0,y1,c,k=0,rc=c){
  const a=F(l0,y0,w),b=F(l1,y0,w),e=F(l1,y0,-w),f=F(l0,y0,-w),A=F(t0,y1,wt),B=F(t1,y1,wt),E=F(t1,y1,-wt),G=F(t0,y1,-wt)
  face(a,b,B,A,c,k);face(b,e,E,B,c,k);face(e,f,G,E,c,k);face(f,a,A,G,c,k);face(A,B,E,G,rc)
 }
 function drum(x,y,z,r,h,c,k=0,N=12,r2=r,topc=c){
  let a,A
  const C=[x,y+h,z],w=2*PI*r/N
  for(let j=0;j<=N;j++){
   const u=2*PI*j/N,S=Math.sin(u),T=Math.cos(u),b=[x+r*S,y,z+r*T],B=[x+r2*S,y+h,z+r2*T]
   if(j){face(a,b,B,A,c,k,(j-1)*w,0,j*w,h);if(r2>.02)face(A,B,C,null,topc)}
   a=b;A=B
  }
 }
 function ribbon(pts,wd,c,k=0){
  const cl=v=>Math.max(-50,Math.min(50,v)),n=pts.length
  let P,S
  for(let i=0;i<n;i++){
   const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],p=pts[i],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1
   const w=typeof wd==='function'?wd(i/(n-1)):wd,nx=(b[2]-a[2])/l*w,nz=-(b[0]-a[0])/l*w
   const g=[cl(p[0]-nx),p[1],cl(p[2]-nz)],h=[cl(p[0]+nx),p[1],cl(p[2]+nz)]
   if(i)face(P,g,h,S,c,k)
   P=g;S=h
  }
 }
 function rail(pts,h,c,r=.04){
  pts.forEach((p,i)=>{
   const t=[p[0],p[1]+h,p[2]]
   rod(p,t,r,c,0,r,4)
   if(i){const a=pts[i-1];rod([a[0],a[1]+h,a[2]],t,r,c,0,r,4);rod([a[0],a[1]+h*.55,a[2]],[p[0],p[1]+h*.55,p[2]],r*.7,c,0,r*.7,3)}
  })
 }
 const stone=[0x8f8b83,0xa59d90,0x7b7973,0x968b7c,0xb0a797]
 function crag(x,y,z,r,h,c=pick(stone)){
  if(!inside(x,z,r*1.15))return
  const N=6,lv=[[0,1],[.45,.84],[.86,.5]],twist=ran()*6
  let prev
  for(const [v,q] of lv){
   const ring=[]
   for(let j=0;j<N;j++){const a=twist+2*PI*j/N,g=r*q*(.82+.32*ran());ring.push([x+g*Math.sin(a),y+h*(v+(v?(ran()-.5)*.17:0)),z+g*Math.cos(a)])}
   if(prev)for(let j=0;j<N;j++){const i=(j+1)%N;face(prev[j],prev[i],ring[i],ring[j],tint(c,(v<.5?.68:.86)+ran()*.3))}
   prev=ring
  }
  const top=[x+(ran()-.5)*r*.3,y+h,z+(ran()-.5)*r*.3]
  for(let j=0;j<N;j++)face(prev[j],prev[(j+1)%N],top,null,tint(c,.98+ran()*.22))
 }
 const greens=[0x4f7d2c,0x64903a,0x3e6d30,0x7a9a3d,0x47753a]
 function shrub(x,z,r,flower=0,y=HT(x,z)){
  if(!inside(x,z,r*1.7))return
  const c=pick(greens)
  rock(x,y+r*.38,z,r,r*.75,r,c,5,6)
  rock(x+r*.5,y+r*.28,z-r*.3,r*.72,r*.6,r*.72,tint(c,1.13),5,5)
  if(flower)for(let j=0;j<6;j++){const a=j*1.05+ran();rock(x+r*.72*Math.sin(a),y+r*(.55+ran()*.4),z+r*.72*Math.cos(a),r*.22,r*.2,r*.22,tint(flower,.88+ran()*.25),5,4)}
 }

 const G=[]
 const bottom=(s,f)=>natural(s,f)
 const grove=[]
 for(let i=0;i<=100;i++){G.push([]);for(let j=0;j<=100;j++)G[i].push(HT(i-50,j-50))}
 function groundColor(x,z,span){
  const [s,f]=sf(x,z),d=shore(s,f),n=noise(x*2.3,z*2.1),j=.94+ran()*.12
  if(s>-37&&s<13&&d<8.5)return tint(d<1.1?0xd9c092:blend(0xf0dbb0,0xfff0cf,.5+n*.5),j)
  if(s>12.5&&s<29&&d<13)return tint(0xc9bea8,j)
  if(d<(s<-34||s>38?5:0)||span>(d>8?2.15:1.3))return tint(pick(stone),j)
  if(pathDist(s,f)<.9)return tint(0xd2c19b,j)
  const lawn=blend(0x5f8536,0x8ca04c,.5+n*.5)
  return tint(Math.abs(s)<31&&f>-36?blend(lawn,0xb7a878,.22+.2*n):blend(lawn,0x3f6529,.55),j)
 }
 for(let i=0;i<100;i++)for(let j=0;j<100;j++){
  const x=i-50,z=j-50,a=G[i][j],b=G[i][j+1],c=G[i+1][j+1],d=G[i+1][j],hi=Math.max(a,b,c,d)
  if(hi<=.01){
   const sand=tint(0xefdba4,.98+.048*noise(x,z))
   face([x,a,z],[x,b,z+1],[x+1,c,z+1],[x+1,d,z],sand,9)
   continue
  }
  const span=hi-Math.min(a,b,c,d),A=[x,a,z],C=[x+1,c,z+1]
  face(A,[x,b,z+1],C,null,groundColor(x+.33,z+.67,span))
  face(A,C,[x+1,d,z],null,groundColor(x+.67,z+.33,span))
 }

 function edge(x0,z0,x1,z1){
  const h=G[x0+50][z0+50],g=G[x1+50][z1+50]
  face([x0,-9,z0],[x1,-9,z1],[x1,0,z1],[x0,0,z0],0x0b879f,(h+g>0)?11:10)
  if(h<=0&&g<=0)return
  const a=Math.max(0,h),b=Math.max(0,g),cut=[0,.3,.62,.9,1],cs=[0x77736c,0x948b7d,0xa99a80,0x67582f]
  for(let i=0;i<4;i++){
   const y=(v,t)=>mix(-.12,v,cut[t])
   face([x0,y(a,i),z0],[x1,y(b,i),z1],[x1,y(b,i+1),z1],[x0,y(a,i+1),z0],tint(cs[i],.9+ran()*.2))
  }
 }
 for(let i=-50;i<50;i++){edge(i,50,i+1,50);edge(50,-i,50,-i-1);edge(-i,-50,-i-1,-50);edge(-50,i,-50,i+1)}

 for(const [off,w,lo] of [[-.3,.2,-2],[-1.45,.13,-.25],[-2.9,.1,.05]]){
  let run=[]
  for(let s=-65;s<=59.5;s+=.5){
   const on=noise(s*2.6+off*7,off*11)>lo&&!(s>13&&s<36.5)
   if(on)run.push(Q(s,off+.28*noise(s*3,off),.035))
   if((!on||s>59)&&run.length){if(run.length>2)ribbon(run,t=>w*(.35+Math.sin(PI*t)),0xf5fffb);run=[]}
  }
 }
 function foamRing(s,f,r){
  for(const g of [1,1.42]){
   const p=[],o=ran()*6
   for(let i=0;i<=14;i++){const a=2*PI*i/14,q=r*g*(1+.11*Math.sin(a*3+o));p.push(iso(s+q*Math.sin(a),.04,f+q*Math.cos(a)))}
   ribbon(p,g>1?.042:.087,0xafd8d5)
  }
 }
 for(let k=0;k<5;k++){
  const p=[]
  for(let i=0;i<=22;i++){const t=i/22;p.push(iso(mix(29,51,t)-k*1.1,.04,mix(37,14.5,t)-k*1.3+.7*noise(i*2.1+k*5,k*4)))}
  ribbon(p,t=>(.27-k*.035)*Math.sin(PI*t)*(1+.5*Math.sin(t*31+k)),0xeefffa)
 }

 for(let s=-66;s<59;s+=.95){
  if(s>-37.5&&s<41.5)continue
  for(const d of [.2,2,4]){
   const p=Q(s+(ran()-.5)*.8,d+ran()*.9),r=1+ran()*.75,h=HT(p[0],p[2])
   crag(p[0],Math.max(-.1,h-1.4),p[2],r,2.1+ran()*2)
  }
 }
 for(const [s,f,r] of [[-37,28,1.9],[-35,21.3,1.7],[-30.5,17,1.1],[-53,14.6,1.3],[57,8.5,1.7],[46.5,7,1]]){
  for(let j=0;j<5;j++){
   const a=j*1.4,q=j?r*.65:0,p=iso(s+q*Math.sin(a),0,f+q*Math.cos(a))
   crag(p[0],-.1,p[2],r*(j?.55:.85),r*(j?.75+ran()*.6:1.75))
  }
  foamRing(s,f,r*1.55)
 }
 {
  const rings=[]
  for(let i=0;i<=10;i++){
   const a=PI*i/10,row=[],ys=6*Math.pow(Math.max(0,Math.sin(a)),.8)
   for(let j=0;j<7;j++){
    const b=2*PI*j/7,g=(1.5+.45*Math.abs(Math.cos(a)))*(.83+.3*ran())
    row.push(iso(61+4*Math.cos(a)+Math.cos(a)*g*Math.cos(b),Math.max(-.1,ys+Math.sin(a)*g*Math.cos(b)),-.8+g*Math.sin(b)))
   }
   rings.push(row)
  }
  for(let i=0;i<10;i++)for(let j=0;j<7;j++){const k=(j+1)%7;face(rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k],tint(pick(stone),.82+ran()*.3))}
  for(const s of [58.5,60,61.6]){const p=iso(s,0,-.8);shrub(p[0],p[2],.85,0,6.8-Math.abs(s-61)*.35)}
  foamRing(65,-.8,1.9)
 }

 function roof(F,W,D,y,h,c){
  const R=Math.max(.15,W-D*.86),Y=t=>y+(t<.5?h*.78*t:h*(.39+1.22*(t-.5)))
  const P=(side,e,t,up=0)=>{
   const q=Y(t)+up,m=D*(1-t),l=W-(W-R)*t
   return side===0?F(e,q,m):side===1?F(-e,q,-m):side===2?F(l,q,-e):F(-l,q,e)
  }
  const half=(side,t)=>side<2?W-(W-R)*t:D*(1-t)
  for(let side=0;side<4;side++){
   const len=Math.hypot(D,h)/2
   for(const t of [0,.5]){
    const a=half(side,t),b=half(side,t+.5)
    face(P(side,-a,t),P(side,a,t),P(side,b,t+.5),b>.01?P(side,-b,t+.5):null,tint(c,.9),6,-a,t*2*len,a,(t*2+1)*len)
   }
   const L=half(side,0),n=Math.floor(L*2/.56)
   for(let i=0;i<n;i++){
    const e=(i-(n-1)/2)*.56,tm=side<2?Math.min(1,(W-Math.abs(e))/(W-R)):1-Math.abs(e)/D,cc=tint(c,.96+ran()*.2)
    for(const [u,v] of [[0,Math.min(.5,tm)],[.5,tm]]){
     if(v-u<.04)continue
     const p=P(side,e,u,.13),q=P(side,e,v,.13)
     face(P(side,e-.12,u),p,q,P(side,e-.12,v),cc);face(p,P(side,e+.12,u),P(side,e+.12,v),q,tint(cc,1.07))
    }
   }
  }
  face(F(-W,y-.02,-D),F(W,y-.02,-D),F(W,y-.02,D),F(-W,y-.02,D),0x6d4a30)
  const plaster=0xe7cfb5,co=[[-1,1],[1,1],[1,-1],[-1,-1]]
  co.forEach(([a,b],i)=>{
   const n=co[(i+1)%4],m=W-(W-R)/2
   rod(F(a*W,y+.02,b*D),F(n[0]*W,y+.02,n[1]*D),.09,0xc78667,0,.09,4)
   rod(F(a*W,y+.12,b*D),F(a*m,Y(.5)+.1,b*D/2),.15,plaster,0,.15,5)
   rod(F(a*m,Y(.5)+.1,b*D/2),F(a*R,Y(1)+.1,0),.15,plaster,0,.17,5)
  })
  rod(F(-R-.2,Y(1)+.14,0),F(R+.2,Y(1)+.14,0),.23,plaster,0,.23,6)
  for(const a of [-1,1])blob(F(a*(R+.22),Y(1)+.25,0),.27,.32,.27,0xc26346)
 }
 function shisa(p,c=0xc87c3e){
  blob([p[0],p[1]+.2,p[2]],.2,.26,.23,c);blob([p[0]+.12,p[1]+.48,p[2]+.12],.19,.19,.19,tint(c,1.14),0,6)
 }
 const timber=0x70472b,lights=0xf7dfaa
 function house(o){
  const {w,d,pad:p}=o,F=frame(p.x,p.y,p.z,o.yaw),mf=d/2-.9
  bx(F,0,-.6,0,w+1.4,1.05,d+1.4,0xb8ab96,4,0xcbbfa9)
  bx(F,0,.45,-.45,w,2.1,d-.9,o.cafe?0xe9d9bb:pick([0xf0e3ca,0xe6d6b9,0xf4ead6]))
  bx(F,0,.45,d/2-.42,w,.15,.96,0xa87848)
  bx(F,0,2.28,mf+.08,w,.2,.16,timber)
  const n=Math.floor(w/1.25),b=w/n
  for(let i=0;i<n;i++){
   const l=(i-(n-1)/2)*b,lit=(i+Math.round(p.x))%3!==0
   bx(F,l,.62,mf+.04,b*.84,1.62,.09,lit?lights:0x35251d,lit?1:0)
   if(lit){for(const g of [-.2,.2])bx(F,l+g*b,.62,mf+.1,.05,1.62,.05,timber);bx(F,l,1.38,mf+.1,b*.84,.05,.05,timber)}
  }
  for(let i=0;i<=n;i++)bx(F,(i-n/2)*b*.985,.5,d/2-.06,.14,2.05,.14,timber)
  for(const a of [-1,1])for(const m of [-d*.32,d*.08]){
   bx(F,a*(w/2+.02),1,m,.09,1.05,1.08,timber);bx(F,a*(w/2+.06),1.1,m,.07,.85,.88,m<0?lights:0x486a70,m<0?1:0)
  }
  for(const l of [-w*.3,0,w*.3]){bx(F,l,1,-d/2-.02,1.12,1.05,.09,timber);bx(F,l,1.1,-d/2-.05,.92,.85,.08,l?0x486a70:lights,l?0:1)}
  bx(F,w*.38,.45,-d/2-.35,.8,.6,.36,0xdcded7)
  bx(F,0,-.08,d/2+1,1.5,.27,.6,0xaaa08e,4,0xc5baa5)
  roof(F,w/2+.95,d/2+.85,2.5,o.big?2.15:1.8,pick([0xc84b2f,0xd15a38,0xbd472f,0xcf5132]))
  shisa(F(-w*.17,3.5,d*.29))
  for(const a of [-1,1]){const q=F(a*(w/2+.4),0,d/2+.35);rod([q[0],p.y+.42,q[2]],[q[0],p.y+.8,q[2]],.17,0x9f5135,0,.25,6);shrub(q[0],q[2],.33,a>0?0xe64563:0,p.y+.78)}
  return F
 }
 for(const o of homes){
  const F=house(o)
  if(o.cafe){
   for(let i=0;i<10;i++){const l=(i-4.5)*.76,c=i%2?0xf8f5e8:0x2c78b7,y=2.35,m=o.d/2;face(F(l-.38,y-.52,m+1.7),F(l+.38,y-.52,m+1.7),F(l+.38,y+.08,m+.1),F(l-.38,y+.08,m+.1),c);face(F(l-.38,y-.75,m+1.7),F(l+.38,y-.75,m+1.7),F(l+.38,y-.52,m+1.7),F(l-.38,y-.52,m+1.7),tint(c,.92))}
   bx(F,0,2.42,o.d/2+.95,3.4,.62,.12,0x155b86);bx(F,0,2.62,o.d/2+1.03,2.6,.12,.05,0xfff5d6,1);bx(F,0,2.83,o.d/2+1.03,1.7,.08,.05,0xfff5d6,1)
   bx(F,-o.w/2-.75,.05,1.2,.75,1.75,.65,0xd4392d);bx(F,-o.w/2-.75,.65,1.55,.6,.8,.05,0xdff6ff,1)
   bx(F,-o.w/2-.75,.05,.4,.75,1.75,.65,0xf2f4ef);bx(F,-o.w/2-.75,.65,.75,.6,.8,.05,0xc9efff,1)
  }
 }
 for(const [a,b] of paths){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/.95)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,p=iso(mix(a[0],b[0],t)+(ran()-.5)*.5,0,mix(a[1],b[1],t)+(ran()-.5)*.5)
   box(p[0],HT(p[0],p[2])-.06,p[2],.65+ran()*.25,.15,.58+ran()*.2,tint(0xd6cab3,.88+ran()*.18),0,ran()*3)
  }
 }

 for(let s=-35.5;s<11.8;s+=1.5){
  if(Math.abs(s+11.25)<1)continue
  const a=Q(s,8.35),b=Q(s+1.5,8.35),x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,yaw=Math.atan2(a[2]-b[2],b[0]-a[0]),L=Math.hypot(b[0]-a[0],b[2]-a[2])+.14
  box(x,.4,z,L,1.75+ran()*.14,.8,tint(0xb1a389,.93+ran()*.13),4,yaw)
  box(x,2.17,z,L,.17,.98,tint(0xd0c3aa,.93+ran()*.1),0,yaw)
  const p=Q(s+.7,9.9)
  if(free(p[0],p[2],.6))shrub(p[0],p[2],.62+ran()*.25,ran()<.68?pick([0xdf2f28,0xe7473d,0xcf2e74]):0)
 }
 for(let i=0;i<5;i++){const p=Q(-12,6.9+i*.45),q=Q(-11.7,6.9+i*.45);box(p[0],.35,p[2],2.1,.4+i*.21,.62,0xc6b99f,4,Math.atan2(p[2]-q[2],q[0]-p[0]),0xdacdb3)}

 {
  const F=at(24.7,0,-3.6,FRONT)
  bx(F,0,-.1,0,23,1.82,5,0xaaa99f,4,0xcfcabb)
  bx(F,0,1.7,2.35,23,.17,.3,0xe2ddcc)
  for(let i=-5;i<=5;i++){bx(F,i*2.05,1.715,-.2,.05,.025,4.6,0x969489);const p=F(i*2.05,.45,2.62);rod(F(i*2.05-.17,.55,2.62),F(i*2.05+.17,.55,2.62),.33,0x282b2d,0,.33,7);if(i%2){const g=F(i*2.05,1.75,1.75);rod(g,[g[0],2.2,g[2]],.15,0x39484e,0,.2,6)}}
  bx(F,0,1.73,1.75,22,.025,.13,0xeabf39)
  for(let i=0;i<8;i++)bx(F,7.6+(i%3)*.75,1.72+(i>5?.55:0),-1.1-Math.floor(i%6/3)*.72,.65,.52,.6,pick([0x3385ad,0xdf6b36,0xf0c84a,0x91623c]))
  for(const l of [-9.9,3.8,10.7]){const p=F(l,1.72,-1.9);rod(p,[p[0],5,p[2]],.07,0x4c5c61,0,.05,5);blob([p[0],5.1,p[2]],.23,.25,.23,0xffe8ae,1,6)}
  const A=[16,-1.5],B=[26,8],L=Math.hypot(10,9.5),yaw=yawOf(10,9.5),J=at(21,0,3.25,yaw)
  for(let i=0;i<29;i++)bx(J,(i-14)*L/29,1.45,0,.43,.13,2.5+ran()*.12,tint(0xa67c50,.83+ran()*.27))
  for(const m of [-.9,.9])bx(J,0,1.23,m,L,.22,.18,0x65462f)
  for(let i=0;i<7;i++){
   const l=(i-3)*2.1
   for(const m of [-1.22,1.22]){rod(J(l,-.12,m),J(l,2.02,m),.17,0x6b4b32,0,.15,6);rod(J(l,1.98,m),J(l,2.1,m),.2,0xd9d1ba,0,.12,6)}
   rod(J(l,.35,-1.2),J(l,1.2,1.2),.07,0x5e432e,0,.07,4)
  }
  for(const m of [-1.22,1.22])for(let i=0;i<6;i++){const l=(i-3)*2.1;rod(J(l,1.9,m),J(l+1.05,1.68,m),.035,0xe0cc9e,0,.035,3);rod(J(l+1.05,1.68,m),J(l+2.1,1.9,m),.035,0xe0cc9e,0,.035,3)}
  const g=at(27.7,0,6.4,yawOf(3.6,-2));bx(g,0,1.58,0,4.1,.1,.95,0xc5cccb);rail([g(-1.9,1.65,.45),g(0,1.65,.45),g(1.9,1.65,.45)],.65,0xf1f4ef)
 }

 function person(x,y,z,shirt=pick([0xee6b4f,0x2f86b8,0xf3c74b,0xf5f1e6,0x3a9d8d,0xd95f8d]),sit=0,hat=0,h=1.15){
  const a=ran()*6.3,c=Math.cos(a),t=Math.sin(a),skin=pick([0xd9a27c,0xc88963,0xe6b590]),pants=pick([0x2d4761,0xe0d6bd,0x3d3b42,0x2f7f91])
  const by=y+(sit?0:.45*h)
  for(const j of [-1,1]){
   const u=.09*h*j
   if(sit)rod([x+u*c,by+.08,z-u*t],[x+u*c+t*.5*h,by+.07,z-u*t+c*.5*h],.065*h,skin,0,.05*h,4)
   else rod([x+u*c*1.3,y,z-u*t*1.3],[x+u*c,by+.04,z-u*t],.055*h,pants,0,.07*h,4)
   rod([x+u*1.6*c,by+.34*h,z-u*1.6*t],[x+u*2.5*c+t*.16*h,by+.07*h,z-u*2.5*t+c*.16*h],.04*h,skin,0,.035*h,4)
  }
  rod([x,by,z],[x,by+.38*h,z],.115*h,shirt,0,.14*h,5)
  rock(x,by+.51*h,z,.1*h,.13*h,.1*h,skin,0,5)
  if(hat){rod([x,by+.56*h,z],[x,by+.6*h,z],.2*h,hat,0,.16*h,6);rod([x,by+.59*h,z],[x,by+.69*h,z],.1*h,hat,0,.07*h,5)}
  else rock(x-t*.02,by+.57*h,z-c*.02,.11*h,.09*h,.11*h,0x30251f,0,5)
 }
 const stand=(s,f,y,shirt,hat)=>{const p=iso(s,0,f);person(p[0],y===undefined?HT(p[0],p[2]):y,p[2],shirt,0,hat)}
 for(const [s,f] of [[14.8,-3.2],[16.8,-4.7],[18.2,-2.6],[24,-3.4],[27.1,-4.6],[30.7,-2.5],[33.2,-4]])stand(s,f,1.73,undefined,ran()<.4?0xf4dfac:0)
 for(const [s,f] of [[17.5,.2],[20.4,2.5],[21.2,3.7],[24.5,6.8]])stand(s,f,1.58)
 for(const [s,f] of [[-12,-10],[-11.5,-16],[4,-15.3],[8,-20],[-22,-16.7],[-3,-22]])stand(s,f)

 for(const [s,d] of [[-29,5.3],[-23.6,4.6],[-17.8,5.7],[-5.4,5.1],[2.8,4.7],[8.7,5.4]]){
  const p=Q(s,d),y=HT(p[0],p[2]),top=[p[0]+.12,y+2.25,p[2]]
  rod([p[0],y-.1,p[2]],[top[0],y+2.35,top[2]],.045,0xf3efe4,0,.04,5)
  for(let i=0;i<10;i++){
   const v=q=>{const a=2*PI*q/10;return [a,Math.sin(a),Math.cos(a)]},[,a,b]=v(i),[,c,e]=v(i+1),col=i%2?0xf9f7eb:0x2282c5
   const m=(g,h,r,yy)=>[top[0]+g*r,y+yy,top[2]+h*r]
   face(m(a,b,.8,2.05),m(c,e,.8,2.05),top,null,col);face(m(a,b,1.42,1.7),m(c,e,1.42,1.7),m(c,e,.8,2.05),m(a,b,.8,2.05),tint(col,.95));face(m(a,b,1.42,1.57),m(c,e,1.42,1.57),m(c,e,1.42,1.7),m(a,b,1.42,1.7),tint(col,.86))
  }
  for(const j of [-1,1]){
   const q=Q(s+j*.85,d-.45),yy=HT(q[0],q[2])
   box(q[0],yy+.02,q[2],.72,.07,1.65,pick([0xf0735a,0xf4d05e,0x54b6b0,0xf7eee0]),0,FRONT+j*.12)
   person(q[0],yy+.1,q[2],undefined,1,j>0?0xf2dfb5:0)
  }
 }
 for(const [s,d] of [[-31.5,2.3],[-20.8,1.6],[-9.2,2.5],[.8,1.4],[6.1,2.6]]){const p=Q(s,d);person(p[0],HT(p[0],p[2]),p[2])}
 for(const [s,d,y] of [[-20,-2.1,-.35],[-17.8,-2.8,-.38],[-15.5,-2.3,-.35],[-4.4,-4.2,-.72],[4.5,-3.7,-.7],[-10,-6.5,-.76]]){const p=Q(s,d);person(p[0],y,p[2]);foamRing(s,sf(p[0],p[2])[1],.42)}
 for(let i=0;i<34;i++){const p=Q(-34+ran()*45,.7+ran()*6.8);rock(p[0],HT(p[0],p[2])+.02,p[2],.08+ran()*.09,.06,.08+ran()*.07,pick([0xfff7e6,0xe7a58f,0xb9aa91]),0,4)}

 function hull(F,L,B,H,cs,deck){
  const n=11,fr=[0,.16,.31,1],br=[.76,.84,.88,1]
  const S=(i,j,e)=>{
   const t=-1+2*i/n,g=Math.max(0,(t-.05)/.95),b=B*(t<.05?.93+.07*(t+1):Math.pow(Math.max(0,1-Math.pow(g,2.25)),.72))
   return F(L/2*t*(.92+.08*fr[j]),-.08+fr[j]*(H*(1+.3*g*g)+.08),e*b*br[j])
  }
  for(let i=0;i<n;i++){
   for(let j=0;j<3;j++){face(S(i,j,1),S(i+1,j,1),S(i+1,j+1,1),S(i,j+1,1),cs[j]);face(S(i+1,j,-1),S(i,j,-1),S(i,j+1,-1),S(i+1,j+1,-1),cs[j])}
   face(S(i,3,1),S(i+1,3,1),S(i+1,3,-1),S(i,3,-1),deck)
   if(L>5)for(const e of [-1,1])rod(S(i,3,e),S(i+1,3,e),.065,cs[2],0,.065,4)
  }
  for(let j=0;j<3;j++)face(S(0,j,-1),S(0,j,1),S(0,j+1,1),S(0,j+1,-1),cs[j])
  return S
 }
 {
  const F=at(36.8,0,6.4,yawOf(1,.12)),W=0xf5f7f3,glass=0x1b4a5f
  const S=hull(F,16.5,2.2,1.4,[0xbd3130,0x174f83,W],0xb6c2bf)
  pr(F,-5.8,4.1,-5.6,2.7,1.72,1.65,1.4,2.95,W)
  for(const e of [-1,1]){
   for(let i=0;i<9;i++)bx(F,-5+i*.86,2.02,e*1.7,.7,.58,.08,i%3===1?0xffe3a0:glass,i%3===1?1:0)
   bx(F,-1.2,1.63,e*1.74,8.8,.13,.05,0x267eb5)
   rod(F(-5.4,3.3,e*1.25),F(-4.2,3.3,e*1.25),.25,0xffffff,0,.25,8)
   for(const l of [-1.7,.5]){const p=F(l,3.5,e*1.86);rod(p,F(l,3.5,e*1.98),.27,0xf27232,0,.27,9);rod(F(l,3.5,e*1.97),F(l,3.5,e*2),.13,0xf9f5e9,0,.13,7)}
  }
  for(let i=-1;i<2;i++)face(F(3.76,1.78,i*.98+.43),F(3.76,1.78,i*.98-.43),F(2.98,2.71,i*.98-.41),F(2.98,2.71,i*.98+.41),glass)
  bx(F,-1.25,2.95,0,9.4,.14,3.85,W,0,0x8eabad)
  pr(F,.1,3,.25,2.35,1.28,1.14,3.09,4.32,W)
  for(const e of [-1,1])for(const l of [.65,1.45])bx(F,l,3.6,e*1.25,.65,.47,.07,glass)
  for(const m of [-.72,0,.72])face(F(2.82,3.53,m+.3),F(2.82,3.53,m-.3),F(2.47,4.16,m-.29),F(2.47,4.16,m+.29),glass)
  bx(F,1.25,4.32,0,2.65,.13,2.65,0x267eb5)
  rail([F(-5.7,3.08,1.75),F(-3.8,3.08,1.75),F(-1.9,3.08,1.75),F(0,3.08,1.75)],.72,W);rail([F(0,3.08,-1.75),F(-1.9,3.08,-1.75),F(-3.8,3.08,-1.75),F(-5.7,3.08,-1.75),F(-5.7,3.08,0),F(-5.7,3.08,1.75)],.72,W)
  for(let i=6;i<10;i++)for(const e of [-1,1]){const a=S(i,3,e),b=S(i+1,3,e);rod(a,[a[0],a[1]+.72,a[2]],.04,0xe8eeeb,0,.04,4);rod([a[0],a[1]+.72,a[2]],[b[0],b[1]+.72,b[2]],.045,0xe8eeeb,0,.045,4)}
  for(let i=0;i<3;i++){bx(F,-4.4+i*1.35,3.09,0,.48,.34,2.3,0x397c9f);bx(F,-4.62+i*1.35,3.4,0,.1,.42,2.3,0x397c9f);for(const m of [-.65,.55]){const p=F(-4.3+i*1.35,3.42,m);person(p[0],p[1],p[2],undefined,1)}}
  rod(F(.8,4.4,0),F(.55,6.7,0),.09,W,0,.045,6);rod(F(.66,5.6,-.65),F(.66,5.6,.65),.04,W,0,.04,4);bx(F,1.4,4.75,0,.13,.13,1.45,W);rod(F(1.4,4.4,0),F(1.4,4.76,0),.12,W,0,.12,6)
  const a=F(.57,6.55,0),b=F(-.45,6.45,.12),c=F(-.45,5.95,.12),d=F(.61,5.98,0);face(a,b,c,d,0xf8f6ee);blob(F(.07,6.24,.09),.19,.19,.08,0xd8322b,0,7)
  bx(F,5.3,1.55,0,.7,.38,.7,0x365868);for(const e of [-1,1])ribbon([-8,-5,-2,1,4,6.5,8.1].map((l,i)=>F(l,.045,e*(i<5?1.95:i<6?1.35:.25))),.15,0xf1fffb)
 }
 {
  const F=at(-15,0,32,yawOf(1,-.24)),W=0xf5f5ed
  hull(F,9.3,1.72,1,[0x155278,0x2383ad,W],0xc3a475)
  for(const l of [-2.6,1.6])for(const m of [-1.2,1.2])rod(F(l,1,m),F(l,3.15,m*.95),.065,W,0,.055,5)
  bx(F,-.5,3.12,0,5,.15,2.9,W);pr(F,.65,2.1,.65,1.65,1.05,.94,1,1.85,W);for(const m of [-.5,.5])face(F(2.02,1.88,m+.43),F(2.02,1.88,m-.43),F(1.68,2.55,m-.4),F(1.68,2.55,m+.4),0x397b8a)
  for(let i=0;i<7;i++)for(const m of [-1.18,1.18]){const p=F(-3.4+i*.4,1.05,m);rod(p,[p[0],1.75,p[2]],.13,0xf3c638,0,.12,6);blob([p[0],1.82,p[2]],.07,.09,.07,0x34444a,0,4)}
  for(const [l,m] of [[-3,0],[-1.9,.4],[-.9,-.4],[.1,.35],[2.6,0]]){const p=F(l,1.02,m);person(p[0],p[1],p[2],l<2?0x20313b:0xf3f0e2)}
  rail([F(4.35,1.25,0),F(3.7,1.18,1.05),F(2.6,1.1,1.45)],.68,0xe9eeea);rail([F(4.35,1.25,0),F(3.7,1.18,-1.05),F(2.6,1.1,-1.45)],.68,0xe9eeea)
  for(const m of [-.3,.3])rod(F(-4.35,1.25,m),F(-5,-.08,m),.045,0xd6e0df,0,.045,4);for(let i=0;i<4;i++)rod(F(-4.48-i*.14,.95-i*.27,-.3),F(-4.48-i*.14,.95-i*.27,.3),.035,0xd6e0df,0,.035,4)
  for(const m of [-.75,.75])bx(F,-4.65,.4,m,.48,.95,.4,0x283b45)
  const r=F(-2.5,3.2,.9);rod(r,[r[0],4.8,r[2]],.04,W,0,.025,4);face([r[0],4.75,r[2]],F(-3.55,4.75,.9),F(-3.55,4.15,.9),[r[0],4.15,r[2]],0xd9382d)
  for(const e of [-1,1])ribbon([-7.5,-5,-2.5,0,2.5,4.6].map((l,i)=>F(l,.04,e*(i<2?2.1:i<4?1.55:i<5?1.2:.2))),.13,0xefffff)
 }
 for(const [s,f,a,b] of [[7,16.5,1,-.28],[18,23,1,-.38],[-25,24.5,1,.5]]){
  const F=at(s,0,f,yawOf(a,b))
  hull(F,4.7,.42,.36,[0xdca51c,0xf0ba22,0xffd33b],0xe4a925)
  for(const l of [-.82,.75]){
   bx(F,l,.34,0,.76,.07,.48,0x45433b)
   const p=F(l,.38,0);person(p[0],p[1],p[2],pick([0xe94b36,0xf17333,0x2b85a4]),1,0xf8f5e8,1)
   const e=l<0?.27:-.27,u=F(l+.28,.7-e,-1.15),v=F(l+.28,.7+e,1.15);rod(u,v,.035,0x303b3e,0,.035,4);blob(u,.16,.24,.13,0xf4c832,0,5);blob(v,.16,.24,.13,0xf4c832,0,5)
  }
  for(const e of [-1,1])ribbon([-4.8,-2.9,-1,1,2.3].map((l,i)=>F(l,.04,e*(1.25-i*.27))),t=>.1*Math.sin(PI*(.1+t*.85)),0xeafffb)
 }
 for(const [s,f] of [[-6,38],[-3,41]]){
  const F=at(s,0,f,yawOf(-1,.4))
  rod(F(-.5,.06,0),F(.42,.17,0),.2,0x1d2c34,0,.23,6);blob(F(.67,.27,0),.18,.2,.18,0x263b44,0,6);bx(F,.82,.22,0,.09,.14,.28,0x82d6de)
  rod(F(-.35,.37,0),F(.3,.42,0),.14,0xf4c52f,0,.14,6)
  for(const m of [-.17,.17]){rod(F(-.5,.06,m),F(-1.2,.04,m*1.4),.08,0x1d2c34,0,.06,4);face(F(-1.15,.08,m-.1),F(-1.15,.08,m+.1),F(-1.75,.07,m*2+.17),F(-1.75,.07,m*2-.17),0x237cb1)}
  for(let i=0;i<6;i++)blob(F(.8+ran()*.7,.07,(ran()-.5)*.8),.06,.06,.06,0xecffff,0,4)
  foamRing(s,f,1.35)
 }

 {
  const up=road.map(p=>[p[0],p[1]+.12,p[2]]),side=(w,y)=>road.map((p,i)=>{const a=road[Math.max(0,i-1)],b=road[Math.min(road.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2]);return [p[0]+(b[2]-a[2])/l*w,p[1]+y,p[2]-(b[0]-a[0])/l*w]})
  ribbon(up,1.42,0x777c7b)
  for(const w of [-1.35,1.35])ribbon(side(w,.15),.07,0xf0eee2)
  for(let i=2;i<up.length-3;i+=3)ribbon([0,1].map(j=>[up[i+j][0],up[i+j][1]+.025,up[i+j][2]]),.055,0xf8f1cf)
  const g=side(1.75,.05).filter((p,i)=>i>3&&i%3===0&&inside(p[0],p[2],.15));rail(g,.65,0xe7e8df,.055)
  const wall=side(-1.85,-.15).filter(p=>inside(p[0],p[2],.5))
  for(let i=1;i<wall.length;i++){const a=wall[i-1],b=wall[i];if(i%2)box((a[0]+b[0])/2,Math.min(a[1],b[1]),(a[2]+b[2])/2,Math.hypot(a[0]-b[0],a[2]-b[2])*1.05,.72,.42,0xb4a58a,4,Math.atan2(a[2]-b[2],b[0]-a[0]))}
  for(const [q,c,m] of [[.27,0xf7f7ef,.62],[.64,0x3f91b8,-.62]]){
   const i=Math.floor(q*road.length),a=road[i],b=road[i+1],F=frame(a[0],a[1]+.16,a[2],Math.atan2(a[2]-b[2],b[0]-a[0]))
   bx(F,0,.22,m,1.85,.42,.92,c);pr({}.x||((l,y,n)=>F(l,y,n+m)),-.7,.62,-.5,.28,.43,.36,.64,1.12,0x315a68,0,c)
   for(const l of [-.58,.58])for(const n of [-.46,.46])rod(F(l,.22,m+n-.05),F(l,.22,m+n+.05),.21,0x202426,0,.21,8)
   for(const n of [-.28,.28]){bx(F,.94,.4,m+n,.05,.13,.18,0xfff0bd,1);bx(F,-.94,.4,m+n,.05,.13,.18,0xcf3028)}
  }
 }

 {
  const {x,y,z}=lightPad,W=0xf8f6ed
  drum(x,y-1,z,3.15,1.55,0xaaa08d,4,18,3.05,0xcdc3ae)
  drum(x,y+.55,z,1.75,.45,0xdeddd3,0,18,1.65);drum(x,y+1,z,1.45,5.7,W,0,18,1.02)
  drum(x,y+6.55,z,1.15,.3,0xe3e4dc,0,18,1.55);drum(x,y+6.85,z,.77,1.15,0xffecb0,1,10,.77)
  for(let i=0;i<10;i++){const a=2*PI*i/10,p=[x+.8*Math.sin(a),y+6.85,z+.8*Math.cos(a)];rod(p,[p[0],y+8,p[2]],.045,W,0,.045,4)}
  drum(x,y+8,z,1.02,.17,W,0,16,.95);drum(x,y+8.17,z,.91,.38,0xdfe4e0,0,16,.65);drum(x,y+8.55,z,.65,.3,0xeff1eb,0,16,.18);blob([x,y+9,z],.2,.22,.2,0xc4c9c5,0,7);rod([x,y+9.1,z],[x,y+10,z],.035,0x697c80,0,.02,4)
  const ring=[],fence=[]
  for(let i=0;i<=14;i++){const a=2*PI*i/14;ring.push([x+1.45*Math.sin(a),y+6.85,z+1.45*Math.cos(a)]);fence.push([x+2.8*Math.sin(a),y+.55,z+2.8*Math.cos(a)])}
  rail(ring,.62,W,.035);rail(fence,.6,0xece9dd,.05)
  const F=frame(x,y,z,FRONT);bx(F,0,1,1.39,.78,1.45,.18,0x286987);for(const h of [3.2,4.8])bx(F,0,h,1.31-(h-3)*.075,.38,.65,.13,0x315868)
 }

 {
  const {x,y,z}=viewPad,F=frame(x,y+.45,z,FRONT),ring=[]
  drum(x,y-1.5,z,3.8,1.95,0xa59a87,4,20,3.65,0xd0c2a5)
  for(let i=0;i<=16;i++){const a=2*PI*i/16;ring.push([x+3.42*Math.sin(a),y+.45,z+3.42*Math.cos(a)])}
  rail(ring,.78,0x8a5d39,.075)
  for(const a of [-1.45,1.45])for(const b of [-1.45,1.45])rod(F(a,0,b),F(a,2.2,b),.13,timber,0,.12,6)
  roof(F,2.3,2.3,2.15,1.35,0xc9573b);bx(F,0,.36,-1,2.5,.12,.46,0xa87549);bx(F,0,0,-1,2.2,.36,.12,timber)
  for(const [l,m] of [[-.8,.5],[.8,1.1],[2.4,1.5]]){const p=F(l,0,m);person(p[0],p[1],p[2],undefined,0,l>0?0xf3dfb6:0)}
 }
 function windPine(s,f,h,dir){
  const p=iso(s,0,f),y=HT(p[0],p[2]),q=iso(dir,0,.25)
  let a=[p[0],y-.25,p[2]],tips=[]
  for(let i=1;i<=5;i++){
   const t=i/5,b=[p[0]+q[0]*h*.42*t*t+.16*Math.sin(i*2),y+h*.82*t,p[2]+q[2]*h*.42*t*t]
   rod(a,b,.31-.045*i,tint(0x694a35,.9+i*.05),0,.27-.045*i,6)
   if(i>2)for(let j=0;j<3;j++){const g=j*2.1+i,e=[b[0]+h*.31*Math.sin(g),b[1]+h*.1,b[2]+h*.31*Math.cos(g)];rod(b,e,.08,0x694a35,0,.035,4);tips.push(e)}
   a=b
  }
  tips.push([a[0],a[1]+.18,a[2]])
  for(const e of tips)if(inside(e[0],e[2],1.45))rock(e[0],e[1]+.12,e[2],1.12+ran()*.2,.38+ran()*.15,1.12+ran()*.2,pick([0x416d31,0x527e37,0x36602d]),5,8)
 }
 windPine(-52.5,.6,6.3,-.15);windPine(-39.5,-7.2,5.9,.8);windPine(47.5,-9,4.7,.65)

 function palm(s,f,h){
  const p=iso(s,0,f)
  if(!inside(p[0],p[2],3.4))return
  const y=HT(p[0],p[2]),a0=ran()*6.3,lean=.5+ran()*.7
  let a=[p[0],y-.2,p[2]]
  for(let i=1;i<=7;i++){
   const t=i/7,b=[p[0]+lean*Math.sin(a0)*t*t,y+h*t,p[2]+lean*Math.cos(a0)*t*t]
   rod(a,b,.23-.012*i,i%2?0x967451:0x82613f,0,.18-.01*i,6);a=b
  }
  for(let j=0;j<4;j++)rock(a[0]+.21*Math.sin(j*1.57),a[1]-.13,a[2]+.21*Math.cos(j*1.57),.15,.19,.15,pick([0x8d793b,0x74502f]),0,5)
  for(let j=0;j<11;j++){
   const g=a0+j*2*PI/11+(ran()-.5)*.22,ox=Math.sin(g),oz=Math.cos(g),L=2.2+ran()*.55,lift=j%2?1.05:.62,c=pick([0x5f932e,0x78a33a,0x4d8130,0x6b9731])
   const at2=u=>[a[0]+ox*L*u,a[1]+lift*Math.sin(u*2.35)-1.25*u*u,a[2]+oz*L*u]
   let r=at2(0)
   for(let i=1;i<=4;i++){const q=at2(i/4);rod(r,q,.035,0xa9ad50,0,.022,3);r=q}
   for(let i=1;i<=9;i++){
    const u=i/9.5,b=at2(u-.055),e=at2(Math.min(1,u+.075)),w=.72*Math.sin(PI*(.16+.76*u))
    for(const m of [-1,1])face(b,e,[e[0]+oz*w*m+ox*.23,e[1]-.17-w*.28,e[2]-ox*w*m+oz*.23],null,tint(c,(m>0?.96:1.08)+ran()*.1))
   }
  }
 }
 for(const [s,f,h] of [[-28,-1.5,5.8],[-14.4,-6.2,6.7],[-9.1,-7.8,5.7],[4.8,-9.7,6.5],[9.6,-10,5.7],[-25.5,-14.9,6.8],[-14,-12.8,7.2],[16.4,-15.1,6.8],[26.1,-14.4,6],[-33.5,.7,5.5],[-13.7,-27.3,6.7],[3.7,-27,6.4],[24.5,-19.6,6.3],[-24,-21.5,6.1]])palm(s,f,h)

 for(let S=-68;S<66;S+=2.71)for(let D=-69;D<22;D+=2.71){
  const s=S+(ran()-.5)*1.7,f=D+(ran()-.5)*1.7,p=iso(s,0,f),x=p[0],z=p[2]
  if(!inside(x,z,2.7))continue
  const d=shore(s,f),village=s>-35&&s<30&&f>-35.5
  if(d<6.2||(village&&d<10.7)||(s>11&&s<30&&d<13)||!free(x,z,village?1.6:1.75))continue
  const hs=[HT(x-.8,z),HT(x+.8,z),HT(x,z-.8),HT(x,z+.8)],lo=Math.min(...hs)
  if(Math.max(...hs)-lo>2.25)continue
  if(village){
   if(ran()<.55){
    tree(x,lo+.08,z,2+ran()*.65,'green',1)
    grove.push([x,lo+1.53,z,2.58])
   }
   else shrub(x,z,.68+ran()*.32,ran()<.43?pick([0xdd3b32,0xd83484,0xed6a45]):0,lo)
  }else{
   const h=2.78+ran()*1.74
   tree(x,lo+.08,z,h,'green',ran()<.34?1:0)
   grove.push([x,lo+h*.61,z,h])
  }
 }
 for(let i=0;i<95;i++){
  const left=ran()<.56,s=left?-64+ran()*28:39+ran()*18,p=Q(s,4.8+ran()*7),x=p[0],z=p[2]
  if(free(x,z,1.05)&&Math.abs(HT(x+.5,z)-HT(x-.5,z))+Math.abs(HT(x,z+.5)-HT(x,z-.5))<1.8)shrub(x,z,.5+ran()*.42,ran()<.17?0xdc4037:0,HT(x,z)-.12)
 }

 for(let i=0;i<370;i++){
  const s=ran()*86-42,f=ran()*35-33
  const [x,,z]=iso(s,0,f)
  if(shore(s,f)<6.1||!inside(x,z,1.68)||!free(x,z,.76)||roadNear(x,z)[0]<2.26)continue
  const h=HT(x,z)
  grove.push([x,h+.11,z,1.26+ran()*2.89])
  if(ran()<.25)shrub(x,z,1.2,pick([0xef3829,0xff6b64,0xe23575]),h)
 }
 const pin=iso(8,1.6,47),note=iso(20.5,homes[2].pad.y+5.1,-8.5)
 return {pin,note,bottom,grove}
}
