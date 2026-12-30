import {top,trail,axis,baseZ,topZ,towers,cable,turn,routes} from './piste.js'
import {mix,sat,tint} from './miniature.js'
export function niseko(shop){
 const {ran,pick,face,box,rod,rock}=shop
 const PI=Math.PI
 const CREAM=0xfffaf0,WOOD=0x4b3023,OAK=0x8a5a35,STEEL=0x8d9498,DARK=0x25282b,RED=0xd4221b
 const COATS=[0xd9352a,0xe9a825,0x2559b5,0xe26a1f,0x2f8a6b,0xb52a52,0x35a3c4,0xf0d052]
 const smooth=v=>{v=sat(v);return v*v*(3-2*v)}
 const clamp=v=>Math.max(-50,Math.min(50,v))
 const curve=(pts,n=3)=>{
  for(let k=0;k<n;k++){
   const out=[pts[0]]
   for(let j=1;j<pts.length;j++){
    const a=pts[j-1],b=pts[j]
    out.push([mix(a[0],b[0],.25),mix(a[1],b[1],.25)],[mix(a[0],b[0],.75),mix(a[1],b[1],.75)])
   }
   out.push(pts[pts.length-1]);pts=out
  }
  return pts
 }
 const near=(path,x,z)=>{
  let best=1e9
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],dx=b[0]-a[0],dz=b[1]-a[1]
   const t=sat(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))
   const ex=x-a[0]-dx*t,ez=z-a[1]-dz*t
   best=Math.min(best,ex*ex+ez*ez)
  }
  return Math.sqrt(best)
 }
 const length=path=>{let l=0;for(let j=1;j<path.length;j++)l+=Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]);return l}
 const along=(path,t)=>{
  let want=sat(t)*length(path)
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],l=Math.hypot(b[0]-a[0],b[1]-a[1])
   if(want<=l||j===path.length-1){
    const u=Math.min(1,want/l)
    return [mix(a[0],b[0],u),mix(a[1],b[1],u),(b[0]-a[0])/l,(b[1]-a[1])/l]
   }
   want-=l
  }
 }

 const pisteA=[[-17,-38],[-17,21]],pisteB=[[15,-30],[15,-3]],ridge=[[-35,-36],[-35,20]]
 const road=curve([[-12,52],[-7,44.5],[-.5,38],[8,32.5],[17.5,29.5],[28,27.5],[39,28],[52,26]])
 const river=curve([[2,52],[9,44.5],[18,39.5],[27,38],[35,40.5],[43,43],[52,44]])
 const POOL=[41,9],TOP=top-1.5,LAND=1.5
 const pisteDist=(x,z)=>Math.min(near(pisteA,x,z),near(pisteB,x,z),near(ridge,x,z)+1.5)
 const waterY=x=>mix(.95,.42,smooth((x-29)/1.4))
 function height(x,z){
  const riverD=near(river,x,z)
  let y=trail(x,z)
  y=mix(.75,y,smooth((Math.hypot(x-POOL[0],z-POOL[1])-4)/1.4))
  const bank=Math.exp(-((riverD-4.2)**2))*.38
  return mix(waterY(x)-.4,y+bank,smooth((riverD-1.9)/1.6))
 }
 const N=144,C=100/N,grid=[]
 for(let i=0;i<=N;i++){grid[i]=[];for(let j=0;j<=N;j++)grid[i][j]=height(-50+i*C,-50+j*C)}
 function G(x,z){
  const gx=(clamp(x)+50)/C,gz=(clamp(z)+50)/C
  const i=Math.min(N-1,Math.floor(gx)),j=Math.min(N-1,Math.floor(gz)),u=gx-i,v=gz-j
  const p=grid[i][j],q=grid[i][j+1],r=grid[i+1][j+1],s=grid[i+1][j]
  return v>=u?p+v*(q-p)+u*(r-q):p+u*(s-p)+v*(r-s)
 }
 const node=(i,j)=>[-50+i*C,grid[i][j],-50+j*C]
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const x=-50+(i+.5)*C,z=-50+(j+.5)*C,groomed=pisteDist(x,z)<5.4
  const steep=Math.max(Math.abs(grid[i+1][j]-grid[i][j]),Math.abs(grid[i][j+1]-grid[i][j]))
  let c=groomed?tint(CREAM,.982+ran()*.018):tint(0xf8f3ec,.955+ran()*.045)
  if(steep>1.75&&!groomed)c=ran()<.42?tint(0x8f8882,.85+ran()*.25):0xe4e0dc
  face(node(i,j),node(i,j+1),node(i+1,j+1),node(i+1,j),c,9)
  if(near(river,x,z)<3.6){
   const x0=-50+i*C,x1=x0+C,z0=-50+j*C,z1=z0+C,a=waterY(x0),b=waterY(x1)
   const wc=tint(0x318f9e,.94+ran()*.12)
   face([x0,a,z0],[x0,a,z1],[x1,b,z1],[x1,b,z0],wc,2,x0,z0,x1,z1)
   if(j===N-1)face([x0,Math.min(a,grid[i][N]),50],[x1,Math.min(b,grid[i+1][N]),50],[x1,b,50],[x0,a,50],wc,2)
   if(i===N-1)face([50,Math.min(b,grid[N][j+1]),z1],[50,Math.min(b,grid[N][j]),z0],[50,b,z0],[50,b,z1],wc,2)
  }
 }

 const strata=p=>{
  const h=p[1],b=Math.max(0,h-2.6),wave=.05*Math.sin(p[0]*.7+p[2]*.53)
  return [h,Math.max(0,h-1),Math.max(0,h-1.7),b,b*(.66+wave),b*(.32-wave),-.12]
 }
 const beds=[0xf3eee7,0x77543a,0xa77a50,0x77716d,0x625f60,0x504f52]
 function skirt(a,b){
  const A=strata(a),B=strata(b)
  for(let k=0;k<6;k++)if(A[k]-A[k+1]>.004||B[k]-B[k+1]>.004)
   face([a[0],A[k+1],a[2]],[b[0],B[k+1],b[2]],[b[0],B[k],b[2]],[a[0],A[k],a[2]],tint(beds[k],k?.88+ran()*.2:.98+ran()*.02))
 }
 for(let i=0;i<N;i++){
  skirt(node(i,N),node(i+1,N));skirt(node(N,i+1),node(N,i))
  skirt(node(i+1,0),node(i,0));skirt(node(0,i),node(0,i+1))
 }

 function at(x,y,z,yaw=0,k=1){
  const ct=Math.cos(yaw),st=Math.sin(yaw)
  const p=(a,b,c)=>[x+(ct*a+st*c)*k,y+b*k,z+(ct*c-st*a)*k]
  p.box=(a,b,c,w,h,d,col,mat=0,roof=col)=>{const q=p(a,b,c);box(q[0],q[1],q[2],w*k,h*k,d*k,col,mat,yaw,roof)}
  p.rod=(a,b,r,col,mat=0,r2=r,n=5)=>rod(p(...a),p(...b),r*k,col,mat,r2*k,n)
  p.rock=(a,b,c,w,h,d,col,mat=0,n=6)=>rock(...p(a,b,c),w*k,h*k,d*k,col,mat,n)
  return p
 }
 const rect=(M,u0,b0,u1,b1,o,c,k=0)=>face(M(u0,b0,o),M(u1,b0,o),M(u1,b1,o),M(u0,b1,o),c,k,0,0,Math.abs(u1-u0),b1-b0)
 const glow=()=>pick([0xff9446,0xf78a37,0xffc26c,0xffa448])
 function windowPane(M,u,b,w,h,nv=2,nh=1){
  rect(M,u-w/2,b,u+w/2,b+h,.05,glow(),1)
  const t=.075
  for(let j=0;j<=nv;j++){const v=u-w/2+w*j/nv;rect(M,v-t,b-t,v+t,b+h+t,.11,WOOD)}
  for(let j=0;j<=nh;j++){const v=b+h*j/nh;rect(M,u-w/2,v-t,u+w/2,v+t,.12,WOOD)}
 }
 const blocks=[]
 function snowRoof(F,base,W,D,g,thick=.78){
  const n=12,m=6
  const top=(i,j)=>{
   const u=i/n*2-1,v=j/m*2-1
   return F(u*W,base+g(u)+.16+thick*Math.sqrt(Math.max(0,1-u**8))*(.7+.3*Math.sqrt(Math.max(0,1-v**8)))+.05*Math.sin(i*1.9+j*2.3),v*D)
  }
  const low=(i,c)=>{const u=i/n*2-1;return F(u*W,base+g(u),c)}
  const drop=(i,c)=>{const u=i/n*2-1;return F(u*W,base+g(u)-.3,c)}
  for(let i=0;i<n;i++){
   for(let j=0;j<m;j++)face(top(i,j),top(i,j+1),top(i+1,j+1),top(i+1,j),tint(CREAM,.98+ran()*.02))
   face(low(i,-D),low(i+1,-D),low(i+1,D),low(i,D),0x5b3b29)
   for(const e of [-1,1]){
    const j=e>0?m:0
    face(low(i,e*D),low(i+1,e*D),top(i+1,j),top(i,j),0xfbf5ec)
    face(drop(i,e*(D+.03)),drop(i+1,e*(D+.03)),low(i+1,e*(D+.03)),low(i,e*(D+.03)),WOOD)
   }
  }
  for(const i of [0,n]){
   for(let j=0;j<m;j++){
    const c0=(j/m*2-1)*D,c1=((j+1)/m*2-1)*D
    face(low(i,c0),low(i,c1),top(i,j+1),top(i,j),0xfbf5ec)
   }
   const a=i?W:-W
   F.box(a,base+g(1)-.2,0,.2,.22,D*2,WOOD)
   const count=Math.floor(D*2.2)
   for(let j=0;j<count;j++){
    const c=(-1+2*(j+.2+ran()*.6)/count)*D,q=.25+ran()*.65
    F.rod([a,base+g(1)+.12,c],[a,base+g(1)-q,c],.075,0xe6f3f7,0,0,3)
   }
  }
 }
 function house(x,z,w,d,h,r,yaw,o={}){
  const y=o.y??LAND,F=at(x,y,z,yaw),wall=o.wall??0xc8ad8a,over=o.over??1.05,W=w/2+over
  const g=o.arch?u=>r*(1-u*u):u=>r*(1-Math.abs(u)**1.16)
  const crown=.5+h,base=crown-g(w/2/W),floors=h>4.7?2:1,lh=h/floors
  F.box(0,-1.2,0,w+.5,1.7,d+.5,0x858079,4,0xf4eee5)
  F.box(0,.5,0,w,h,d,wall)
  const walls=[[(u,b,k)=>F(u,b,d/2+k),w],[(u,b,k)=>F(-u,b,-d/2-k),w],[(u,b,k)=>F(w/2+k,b,-u),d],[(u,b,k)=>F(-w/2-k,b,u),d]]
  walls.forEach(([M,span],side)=>{
   for(let k=0;k<=floors;k++)rect(M,-span/2,.5+k*lh-(k?.24:0),span/2,.5+k*lh+(k?0:.24),.08,WOOD)
   if(side<2){
    const n=10
    for(let j=0;j<n;j++){
     const u0=-w/2+w*j/n,u1=u0+w/n,t0=base+g(u0/W)+.12,t1=base+g(u1/W)+.12,lit=o.glass&&!side
     face(M(u0,crown,.02),M(u1,crown,.02),M(u1,t1,.02),M(u0,t0,.02),lit?glow():wall,lit?1:0)
     if(j)face(M(u0-.08,crown,.12),M(u0+.08,crown,.12),M(u0+.08,t0,.12),M(u0-.08,t0,.12),WOOD)
    }
   }
   if(o.glass&&!side){
    const n=Math.floor(w/1.35),step=(w-.8)/n
    for(let j=0;j<n;j++)rect(M,-w/2+.4+j*step,.7,-w/2+.4+(j+1)*step,crown-.24,.05,glow(),1)
    for(let j=0;j<=n;j++){const u=-w/2+.4+j*step;rect(M,u-.08,.5,u+.08,crown,.12,WOOD)}
    for(let j=1;j<floors*2;j++)rect(M,-w/2+.4,.6+h*j/(floors*2),w/2-.4,.74+h*j/(floors*2),.13,WOOD)
   }else{
    const n=Math.max(1,Math.floor(span/2.25)),step=span/n
    for(let k=0;k<floors;k++)for(let j=0;j<n;j++){
     const u=-span/2+step*(j+.5)
     if(!side&&!k&&j===Math.floor(n/2))continue
     windowPane(M,u,.5+k*lh+lh*.25,step*.7,lh*.5,3,2)
    }
   }
  })
  for(const a of [-1,1])for(const c of [-1,1])F.box(a*w/2,.4,c*d/2,.38,h+.1,.38,WOOD)
  const door=o.glass?0:(-w/2+w/Math.max(1,Math.floor(w/2.25))*(Math.floor(Math.max(1,Math.floor(w/2.25))/2)+.5))
  F.box(door,.45,d/2+.09,1.5,2.25,.14,0x352319)
  for(const e of [-.34,.34])F.box(door+e,.6,d/2+.2,.55,1.65,.06,0xffcf80,1)
  for(let j=0;j<4;j++)F.box(door-.57+j*.38,1.95,d/2+.32,.34,.68,.05,o.noren??0x9f2e2b)
  F.box(door,.1,d/2+.8,2.1,.3,1.1,0xa79e94,4,0xf8f0e4)
  if(floors>1||o.awning){
   F.box(0,.5+Math.min(lh,2.75),d/2+.6,w+.5,.16,1.3,WOOD)
   F.box(0,.66+Math.min(lh,2.75),d/2+.62,w+.6,.42,1.38,CREAM)
   for(const e of [-1,1])F.box(e*(w/2-.15),.1,d/2+1.05,.2,.55+Math.min(lh,2.75),.2,OAK)
  }
  if(o.balcony){
   const c=w/2+.65
   F.box(c,.5+lh,0,1.3,.18,d*.9,OAK)
   for(let j=0;j<=12;j++)F.box(c+.6,.65+lh,(-.45+.9*j/12)*d,.09,.85,.09,OAK)
   F.box(c+.6,1.5+lh,0,.17,.12,d*.92,OAK,0,CREAM)
  }
  snowRoof(F,base,W,d/2+over,g,o.snow??.78)
  if(o.chimney){
   const a=w*.24,b=base+g(a/W)
   F.box(a,b-.4,-d*.22,1.1,2.2,1.1,0x92705b,4)
   F.box(a,b+1.8,-d*.22,1.4,.3,1.4,CREAM)
  }
  for(const e of [-1,1]){
   F.rod([door+e*1.35,2.8,d/2+.35],[door+e*1.35,2.35,d/2+.35],.2,0xff9c43,1,.2,6)
  }
  blocks.push([x,z,Math.max(w,d)/2+1.7])
  return F
 }

 const lodge=house(-34,37,14,22,4,4,PI/2,{glass:true,arch:true,wall:0xa98968,over:1.3,snow:1.1,awning:false,noren:0xc5302a})
 blocks.push([-41,37,9],[-27,37,9])
 house(-17,43,6.4,5,2.5,1.35,0,{wall:0xa97c55,awning:true,chimney:true})
 house(9.5,15,11,11,5,3,0,{glass:true,wall:0xc09a72,chimney:true})
 house(18.5,22.5,6,5,3.1,1.8,PI/2,{wall:0xc7a27a,noren:0x334f78})
 house(26,7,10,13,4.9,3,PI/2,{wall:0xd2b48f,balcony:true})
 house(31.7,19.5,5.4,5.2,3,1.8,0,{wall:0x9c6b43,noren:0xeae1cd})
 house(35,-10,10,12,5.4,3,0,{wall:0xb78f65,balcony:true,chimney:true})
 house(43.7,-6,5,5,3,1.7,PI/2,{wall:0xc1976a})
 house(-6,35,4.3,4.2,2.7,1.5,PI/2,{wall:0xb17b4e,noren:0x2f7382})
 const summitY=LAND+TOP
 const summit=house(12,-39,9,6.8,3.5,2.4,0,{y:summitY,arch:true,glass:true,wall:0x94775e,over:1})
 summit.box(0,-.2,5.2,11,.45,3.6,OAK,0,0xeee2d2)
 for(let j=0;j<=10;j++)summit.box(-5.4+j*1.08,.2,6.9,.12,1,.12,WOOD)
 summit.box(0,1.15,6.9,11,.14,.18,OAK,0,CREAM)
 summit.rod([3.2,5,-1],[3.2,10,-1],.11,STEEL,0,.04)
 for(let j=0;j<3;j++)summit.rod([2.5+j*.2,7+j,-1],[3.9-j*.2,7+j,-1],.05,STEEL,0,.05,3)
 lodge.box(0,5.1,11.35,6.8,1.1,.18,0x7c241f)
 for(let j=0;j<7;j++)lodge.box(-2.4+j*.8,5.42,11.47,.42,.45,.05,0xffe6ae,1)

 const P0=[axis,baseZ],P1=[axis,topZ],liftYaw=PI/2
 const lineAt=t=>[axis,mix(baseZ,topZ,t)],supports=towers
 for(const side of [-1,1])for(let j=1;j<supports.length;j++)for(let q=0;q<16;q++){
  const a=supports[j-1][0],b=supports[j][0]
  rod(cable(mix(a,b,q/16),side),cable(mix(a,b,(q+1)/16),side),.046,0x34393d,0,.046,4)
 }
 for(const [t,y] of supports.slice(1,-1)){
  const [x,z]=lineAt(t),b=G(x,z),F=at(x,y,z,liftYaw)
  rod([x,b-1,z],[x,b+.8,z],.98,0xaaa49d,0,.9,10)
  rod([x,b+.6,z],[x,y+.5,z],.51,0x9ba2a4,0,.36,12)
  rock(x,b+.65,z,1.75,.42,1.75,CREAM,0,8)
  F.box(0,.42,0,.7,.55,7.8,STEEL,0,CREAM)
  F.box(0,2.1,0,.35,.28,6.8,STEEL,0,CREAM)
  for(const e of [-1,1]){
   F.rod([0,.8,e*3],[0,2.2,e*3],.12,STEEL)
   F.box(0,.17,e*2.95,3.8,.2,.18,0x626b70)
   for(let j=-2;j<=2;j++)F.rod([j*.75,-.24,e*2.6-.13],[j*.75,-.24,e*2.6+.13],.22,j%2?0x35393b:0xc99734,0,.22,8)
   F.box(0,.15,e*3.75,3.9,.09,.75,0x737c80,0,0xe9e6df)
   for(let j=-2;j<=2;j++)F.rod([j*.94,.2,e*4.1],[j*.94,1.05,e*4.1],.035,0xd2b445,0,.035,3)
   F.rod([-1.9,1.05,e*4.1],[1.9,1.05,e*4.1],.045,0xd2b445,0,.045,3)
  }
  for(let q=b+1.4;q<y-.5;q+=.75){const L=at(x,q,z,liftYaw);L.rod([-.95,0,-.28],[-.95,0,.28],.035,0x53595d,0,.035,3)}
  for(const e of [-.28,.28])F.rod([-.95,b+.8-y,e],[-.95,.4,e],.04,0x53595d,0,.04,3)
  blocks.push([x,z,2.8])
 }
 function terminal(x,z,y,size){
  const F=at(x,y,z,liftYaw)
  F.box(0,-.8,0,size,1.6,8.4,0x938b83,4,0xd9d0c3)
  for(const a of [-1,1])for(const c of [-1,1])F.box(a*(size/2-.5),.7,c*4,.35,5.8,.35,0x555d61)
  F.rod([0,5.02,0],[0,5.36,0],2.6,0x656d72,0,2.6,20)
  for(let j=0;j<6;j++){const q=j*PI/3;F.rod([0,5.42,0],[Math.cos(q)*2.5,5.42,Math.sin(q)*2.5],.1,0xd6a93f,0,.1,4)}
  F.rod([0,.7,0],[0,6.5,0],.42,0x5a6266,0,.42,8)
  F.box(0,5.65,0,size-.7,.8,6.5,0xb93027,0,0xdeddd8)
  for(let j=0;j<4;j++)F.box(-size/2+1.2+j*(size-2.4)/3,5.5,0,.65,.12,1.8,0xffdca0,1)
  snowRoof(F,6.35,4.7,size/2+.6,u=>1.05*(1-u*u),.65)
  for(const e of [-1,1]){
   for(let j=0;j<=5;j++)F.rod([-size/2+.35+j*(size-.7)/5,.8,e*4.1],[-size/2+.35+j*(size-.7)/5,1.75,e*4.1],.055,0xd39a35,0,.055,4)
   F.rod([-size/2+.35,1.72,e*4.1],[size/2-.35,1.72,e*4.1],.055,0xd39a35,0,.055,4)
  }
  blocks.push([x,z,6.5])
 }
 terminal(...P0,LAND,8);terminal(...P1,summitY,7)
 const roadPoint=(j,o,y=.08)=>{
  const a=road[Math.max(0,j-1)],b=road[Math.min(road.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])
  const x=clamp(road[j][0]-(b[1]-a[1])/l*o),z=clamp(road[j][1]+(b[0]-a[0])/l*o)
  return [x,G(x,z)+y,z]
 }
 const strip=(j,a,b,y0,y1,c)=>face(roadPoint(j,a,y0),roadPoint(j,b,y1),roadPoint(j+1,b,y1),roadPoint(j+1,a,y0),c)
 for(let j=0;j<road.length-1;j++){
  strip(j,-2.1,2.1,.08,.08,tint(0x4b4e52,.94+ran()*.12))
  for(const q of [-1.35,-.55,.55,1.35])strip(j,q-.12,q+.12,.105,.105,0x34383d)
  if(j%4<2)strip(j,-.055,.055,.115,.115,0xe8dcc0)
  for(const e of [-1,1]){
   strip(j,e*2.05,e*2.4,.09,.52,0xeeeae5);strip(j,e*2.4,e*3,.52,.04,CREAM)
  }
 }
 const busX=12.7,busZ=31,B=at(busX,G(busX,busZ)+.12,busZ,Math.atan2(3,9.5))
 B.box(0,.45,0,7.4,1.15,2.25,0xf1e7d2);B.box(0,1.6,0,7.2,.95,2.18,0x263740);B.box(0,2.55,0,7.35,.25,2.25,0xf1e7d2,0,CREAM)
 B.box(0,.92,0,7.44,.3,2.29,0xc63b2c)
 for(let j=0;j<=6;j++)for(const e of [-1,1])B.box(-3.55+j*1.18,1.58,e*1.1,.13,1,.08,0xf1e7d2)
 for(const a of [-2.35,2.35])for(const c of [-1,1]){
  B.rod([a,.48,c*.92],[a,.48,c*1.2],.48,0x202326,0,.48,12)
  B.rod([a,.48,c*1.18],[a,.48,c*1.24],.22,0xb4b8b8,0,.22,8)
 }
 for(const c of [-.75,.75]){B.box(3.72,.72,c,.05,.24,.38,0xffe0a0,1);B.box(-3.72,.78,c,.05,.24,.25,0xe33422,1)}
 B.box(3.65,2.2,0,.08,.27,1.5,0xffbc59,1);B.box(.1,2.78,0,5.9,.25,1.7,CREAM)

 function boulder(x,z,r,snow=true){
  if(Math.abs(x)>49.7-r||Math.abs(z)>49.7-r)return
  const y=G(x,z)
  rock(x,y+r*.18,z,r,r*.72,r*.85,pick([0x77736e,0x625f5e,0x8d8780]),0,7)
  if(snow)rock(x,y+r*.64,z,r*.88,r*.34,r*.76,CREAM,0,7)
 }
 for(let j=1;j<27;j++){
  const p=along(river,j/27)
  for(const e of [-1,1]){
   const q=2.45+ran()*.65,x=p[0]-p[3]*e*q,z=p[1]+p[2]*e*q
   if(Math.abs(x-20)<2.1)continue
   boulder(x,z,.45+ran()*.65)
  }
 }
 for(let j=0;j<9;j++){
  const z=36.9+j*.48,x=29.1+ran()*.25
  face([x,.99,z],[x,.99,z+.25],[x+1.5,.48,z+.28],[x+1.5,.48,z],0xf2ffff)
  rock(30.8+ran()*.5,.46,z,.25+ran()*.2,.12,.28,0xeefafa,0,5)
 }

 const arch=u=>1.65+1.55*(1-u*u)
 for(let j=0;j<18;j++){
  const u=(j+.5)/9-1
  box(20,arch(u)-.09,39.1+u*5.1,2.9,.2,.52,tint(0x9b663d,.86+ran()*.24),0,0,j%3?0xb37b4b:0xf4eadf)
 }
 for(const e of [-1,1]){
  for(let j=0;j<=8;j++){
   const u=j/4-1,z=39.1+u*5.1,y=arch(u)
   box(20+e*1.4,y,z,.19,1.15,.19,0x783c26);rock(20+e*1.4,y+1.23,z,.2,.13,.2,CREAM,0,5)
   if(j<8){
    const v=(j+1)/4-1,q=39.1+v*5.1
    rod([20+e*1.4,y+.95,z],[20+e*1.4,arch(v)+.95,q],.1,0x914b2d)
    rod([20+e*1.4,y+.5,z],[20+e*1.4,arch(v)+.5,q],.065,0x914b2d)
    rod([20+e*1.2,y-.2,z],[20+e*1.2,arch(v)-.2,q],.16,WOOD)
   }
  }
 }
 blocks.push([20,34,2.5],[20,44,2.3])

 for(let j=0;j<20;j++){
  const a=j*PI/10,b=(j+1)*PI/10,[x,z]=POOL
  face([x,1.32,z],[x+5*Math.sin(a),1.32,z+5*Math.cos(a)],[x+5*Math.sin(b),1.32,z+5*Math.cos(b)],null,0x63bfc0,2)
 }
 for(let j=0;j<23;j++){
  const q=j/23*2*PI,r=5+ran()*.45,x=POOL[0]+Math.sin(q)*r,z=POOL[1]+Math.cos(q)*r
  rock(x,1.65,z,.7+ran()*.35,.65,.65+ran()*.3,pick([0x5f605f,0x777570,0x4d5254]),0,7)
  if(j%3)rock(x,2.08,z,.62,.24,.55,CREAM,0,6)
 }
 for(const [a,r] of [[.5,2.6],[2.7,2.8],[4.4,3],[5.2,2.2]]){
  const x=POOL[0]+Math.sin(a)*r,z=POOL[1]+Math.cos(a)*r
  rock(x,1.42,z,.48,.28,.33,0xe0a47e,0,7);rock(x,1.95,z,.25,.31,.25,0xe7b28d,0,7)
  rock(x,2.17,z,.26,.16,.26,0x2a211e,0,6);box(x,2.29,z,.34,.09,.26,0xf6eee3)
 }
 blocks.push([...POOL,6.8])
 for(let j=0;j<23;j++)box(35.8+j*.52,1.2,2,.42,2.6,.16,tint(0xa67748,.88+ran()*.2),0,0,CREAM)
 box(41.5,3.7,2,12.2,.24,.45,WOOD,0,0,CREAM)

 function person(x,z,yaw,coat=pick(COATS),h=1.8,carry=false){
  const F=at(x,G(x,z)+.04,z,yaw,h/1.8),trousers=pick([0x28344b,0x343235,0x51483f]),stride=(ran()-.5)*.3
  for(const e of [-1,1]){
   F.rod([e*.15,0,e*stride],[e*.12,.82,0],.105,trousers,0,.13,4)
   F.rod([e*.27,1.32,0],[e*.4,.82,.12-e*stride],.095,coat,0,.075,4)
  }
  F.rod([0,.72,0],[0,1.42,0],.23,coat,0,.27,6)
  F.rock(0,1.62,0,.16,.2,.16,0xe2ab80,0,5);F.rock(0,1.75,0,.19,.14,.19,pick(COATS),0,5)
  if(carry)for(const e of [0,.1])F.box(.42+e,.3,.13,.06,1.9,.1,pick(COATS))
 }
 for(const [x,z,n,r] of [[-19.5,43,6,2],[-11,38.5,8,2.5],[-20,28,5,1.5],[8.5,25,7,1.8],[23.5,33,6,1.8],[25,16.5,3,1],[40.5,-1.5,5,1.7],[8,-32.5,6,2.3],[37,18,3,1],[3.2,30.2,4,1]])
  for(let j=0;j<n;j++){
   const q=j*2.4,e=r*Math.sqrt((j+.6)/n)
   person(x+Math.sin(q)*e,z+Math.cos(q)*e,ran()*2*PI,pick(COATS),1.65+ran()*.3,ran()<.38)
  }

 function grooves(route,aged){
  const steps=Math.ceil((route.end-route.start)*3.5)
  for(const e of [-1,1]){
   let prev
   for(let j=0;j<=steps;j++){
    const z=mix(route.start,route.end,j/steps),{x,yaw}=turn(route,z)
    const ridge=(s,h)=>{
     const a=x+e*(.16+s)/Math.cos(yaw)
     return [a,G(a,z)+h,z]
    }
    const strip=[ridge(-.042,.012),ridge(.036,.012),ridge(.078,.037),ridge(.15,.008)]
    if(prev){
     face(prev[0],strip[0],strip[1],prev[1],aged?0xede9eb:0xd6d5e0,9)
     if(!aged){
      face(prev[1],strip[1],strip[2],prev[2],0xf8eff0,9)
      face(prev[2],strip[2],strip[3],prev[3],0xfffaf0,9)
     }
    }
    prev=strip
   }
  }
 }
 for(const route of routes){
  grooves(route,false)
  for(let j=0;j<2;j++)grooves({...route,x:route.x+(j?1:-1)*1.2,wave:route.wave*(.9+j*.24),phase:route.phase+2+j},true)
 }
 for(const [x,c,end] of [[-23.15,0x2262bd,20],[-10.4,0x2262bd,20],[8.9,0xd13d25,-5],[21.6,0xd13d25,-5]]){
  for(let z=-28;z<end;z+=9){
   const y=G(x,z)
   rod([x,y-.1,z],[x,y+1.12,z],.035,0xf04e16,0,.034,5)
   rod([x,y+1.15,z-.04],[x,y+1.15,z+.04],.203,CREAM,0,.203,14)
   rod([x,y+1.15,z-.05],[x,y+1.15,z+.05],.165,c,0,.165,14)
  }
 }
 const gx=6.2,gz=.8,M=at(gx,G(gx,gz)+.05,gz,.7)
 for(const e of [-1,1]){M.box(0,.08,e*.88,3.2,.65,.55,0x292c2e);for(let j=0;j<8;j++)M.box(-1.45+j*.41,.7,e*.88,.1,.08,.65,0x777a79)}
 M.box(-.2,.65,0,2.6,.65,1.35,0xcc2c22);M.box(.45,1.3,0,1.2,1.05,1.25,0x2d4550,0,CREAM);M.box(2,.15,0,.18,.85,2.8,0xd6a636)
 for(const e of [-.42,.42])M.box(1.08,2.1,e,.1,.18,.28,0xffe1a1,1)
 blocks.push([gx,gz,3])

 function lamp(x,z){
  const y=G(x,z)
  rod([x,y-.2,z],[x,y+2.9,z],.09,0x39352f,0,.07,6)
  box(x,y+2.75,z,.48,.6,.48,0xffc064,1);box(x,y+3.35,z,.72,.12,.72,WOOD);box(x,y+3.47,z,.7,.2,.7,CREAM)
 }
 for(const p of [[-10,33.8],[-10.5,44],[3.3,39.5],[12.8,26.5],[23.8,25],[36,24.7],[45.5,24],[17.7,34.3],[22.3,34.3],[34.5,14],[37.5,-10.8],[-21.3,45]])lamp(...p)
 function lantern(x,z){
  const y=G(x,z)
  box(x,y-.15,z,.75,.35,.75,0x777570,4);box(x,y+.2,z,.3,.75,.3,0x85817a)
  box(x,y+.95,z,.72,.18,.72,0x777570);box(x,y+1.13,z,.46,.43,.46,0xffba57,1)
  rod([x,y+1.54,z],[x,y+2.05,z],.72,0x66645f,0,.12,4);rock(x,y+1.88,z,.55,.2,.55,CREAM,0,6)
 }
 for(const p of [[35.7,15.6],[46.6,15],[28,24],[35.2,4.5],[31.5,-11.8]])lantern(...p)
 for(const [x,z] of [[-21.2,32],[1.8,28],[14.5,24.8],[7,-32]]){
  const y=G(x,z)
  for(const e of [-1.35,1.35])box(x+e,y-.1,z,.14,1.35,.14,WOOD)
  box(x,y+1.05,z,3,.14,.18,OAK,0,0,CREAM)
  for(let j=0;j<9;j++)rod([x-1.2+j*.3,y,z+.35],[x-1.2+j*.3,y+1.9,z-.05],.055,COATS[(j*3)%COATS.length],0,.04,4)
 }
 for(const [x,z] of [[3.5,25.5],[37.5,22.5]]){
  const y=G(x,z)
  rock(x,y+.5,z,.7,.65,.7,CREAM,0,9);rock(x,y+1.4,z,.49,.48,.49,CREAM,0,8);rock(x,y+2.03,z,.33,.34,.33,CREAM,0,8)
  rod([x+.2,y+2.03,z+.22],[x+.52,y+2,z+.55],.075,0xe57920,0,0,5)
  rod([x,y+2.27,z],[x,y+2.7,z],.27,0x2a2a2b,0,.24,8)
  for(const e of [-1,1])rod([x+e*.38,y+1.45,z],[x+e*1.05,y+1.8,z],.045,WOOD,0,.02,4)
 }


 const grove=[]
 function plant(x,z,h,kind,force=false){
  const r=h*(kind===3?.28:.19)
  if(!force){
   if(Math.max(Math.abs(x),Math.abs(z))>49.6-r||near(road,x,z)<3.4+r*.55||near(river,x,z)<3.1+r*.4)return
   if(Math.hypot(x-41,z-9)<6+r||blocks.some(([a,b,d])=>Math.hypot(x-a,z-b)<d+r*.64))return
   if(pisteDist(x,z)<5.55+r*.68||Math.abs(x-axis)<4+r&&z<29&&z>-41)return
   if(grove.some(p=>Math.hypot(x-p.x,z-p.z)<.155*(p.h+h)))return
  }
  grove.push({x,y:G(x,z),z,h,kind,yaw:ran()*6.28})
 }
 for(const [x,z,h,k] of [[-25.64,-9.3,12.1,3],[-25.8,-4,11,0],[-24.9,2,9,1],[-26,11,11.7,3],[-.56,-1,5.8,1],[-27.6,-17,10,2],[-23.9,24,7,3],[-12.12,23.6,5.4,1],[-21.9,26,6.1,2],[-18.3,28.2,5.6,3],[-23.4,22.4,8,1],[-12.6,31.2,4.6,2],[-16.7,32.4,5.3,0],[-22.7,18.9,6,3],[-25.28,7,11.9,1],[.36,8.1,10.72,1],[-.33,4.2,9.7,3]])
  plant(x,z,h,k,true)
 for(let j=0;j<2900&&grove.length<275;j++){
  const x=ran()*98-49,z=ran()*98-49
  const high=z<-2||x<-26&&z<25
  plant(x,z,high?3.6+ran()*7.6:2.3+ran()*4.45,ran()<.19?3:j%3)
 }
 for(let j=0;j<210;j++){
  const x=-47+ran()*94,z=-48+ran()*95
  if(pisteDist(x,z)<6.3||Math.abs(x-axis)<4||near(road,x,z)<4||blocks.some(([a,b,d])=>Math.hypot(x-a,z-b)<d))continue
  const y=G(x,z),r=.32+ran()*.794
  rock(x,y+r*.14,z,r,r*.68,r*.9,pick([0x596366,0x69635f,0x465d50]),5,7)
  rock(x-.08,y+r*.58,z,r*.97,r*.43,r*.94,CREAM,5,7)
 }
 return {pin:[axis-3,G(axis-3,-2)+6.4,-2],note:lodge(0,5.7,11.6),ground:G,grove}
}
