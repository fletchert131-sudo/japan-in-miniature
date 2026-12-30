import {iso,polar,shop,tint} from './miniature.js'

const pi=Math.PI,diag=pi/4
const enamel=0x384046,porcelain=0xf1e2cd
export function streetKit({face,box,rod,rock}){
 const lights=[]
 const shadeCards=shop(206),cards=shop(1365272588),{ran,pick}=cards
 function sprig(x,y,z,w,i){
  const u=i%2*.5+.009,v=(i<2?.5:0)+.01,a=ran()*pi
  const c=tint(i===2?0xc8dfcb:i===3?0xedffe0:0xfffbfa,.86+ran()*.2)
  for(let j=0;j<3;j++){
   const b=a+j*2.0944,r=w*(.86+ran()*.22),pitch=j===0?1.25:.35
   const p=(s,h)=>polar(...polar(x,y+h*Math.cos(pitch),z,s,b),h*Math.sin(pitch),b+pi/2)
   cards.face(p(-r,-r),p(r,-r),p(r,r),p(-r,r),c,13,u,v,u+.482,v+.48)
  }
 }
 function tree(x,y,z,h,kind,rich=1){
  let pink=kind==='sakura',t=pink?pick([0,0,1]):pick([2,3,3]),r=h*(pink?.436:.395)
  rod([x,y-.18,z],[x,y+h*.75,z],h*.038,0x59402b,0,h*.022)
  rock(x,y+h*.67,z,r*.38,h*.133,r*.4,pink?0xb86971:0x40621e,5,7)
  sprig(x,y+h*.73,z,r,t)
  for(let j=0;j<(rich?5:3);j++){
   let a=j*2.4+.47,dy=.51+ran()*.32
   const p=polar(x,y+h*dy,z,r*(.41+ran()*.28),a)
   rod([x,y+h*.35,z],p,h*.02,0x62412e,0,h*.008,4)
   sprig(...p,r*(.41+.37*ran()),t)
  }
 }
 function wall(a,b,y,H,k,c=0xffffff){
  const u=(k%3)/3+.004,v=(2-Math.floor(k/3))/3+.004
  face([a[0],y,a[1]],[b[0],y,b[1]],[b[0],H,b[1]],[a[0],H,a[1]],c,11,u,v,u+.325,v+.325)
 }
 function building(x,z,w,d,h,c,roof,market){
  const hero=c===0xd74b24
  const type=hero?4:h>17?pick([0,0,2,1,5]):pick([3,3,4,5,5,1])
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+w*a*.5,z+d*b*.5])
  box(x,.16,z,w-.06,h,d-.06,c,0,0,roof)
  const first=market||hero?Math.min(h*.61,hero?4:4.7):.17,levels=Math.max(1,Math.round((h-first)/7.4))
  const shade=hero?0xff6635:tint(pick([0xfffdee,0xf4faff,0xfff9ee,0xe5eff9]),.94+ran()*.12)
  for(let i=0;i<4;i++){
   const a=corners[i],b=corners[(i+1)%4]
   if(first>.18)wall(a,b,.16,first,pick([6,7,8]))
   for(let l=0;l<levels;l++)wall(a,b,first+l*(h+.16-first)/levels,first+(l+1)*(h+.16-first)/levels,type,shade)
   box(a[0],.14,a[1],.15,h+.29,.15,hero?0xe15322:tint(c,1.1))
  }
  let rail=hero?0xfc5527:type===2?0x76838e:0xd4cbbb
  if(market)box(x,first-.1,z,w+.29,.18,d+.29,rail)
  if(hero){
   for(let i=0;i<4;i++)box(x,3.29+i*3.08,z,w+.18,.87,d+.2,rail)
   for(let s of [-1,1])box(x+s*w*.45,.12,z,.91,h,d+.16,rail)
   for(let i=0;i<15;i++)sprig(37.52,13.1-i*.56,z+d*.5+.12,.65+ran()*.45,3)
  }
  if(h>10){
   for(let i=0;i<3;i++){
    const p=x-w*.46+.2*i
    box(p,.17,z+d/2+.17,.12,h,.22,i===1?enamel:rail)
   }
   let u=x+w*.19
   box(u,h+.15,z,w*.32,.24,d*.8,enamel)
   for(let j=0;j<6;j++)box(u,h+.36,z-d*.36+j*.135*d,w*.33,.072,.043,0xc3c8c6)
  }
  if(ran()<.49||hero){
   for(let i=0;i<4;i++){
    let X=x+(.43-i*.14)*w,Z=z+d*.415
    box(X,h+.315,Z,w*.13,.42,.69,0x967450)
    sprig(X,h+.91,Z,.79,2+i%2)
   }
  }
 }
 function walker(x,z,id=Math.floor(16*ran()),h=1.5+.29*ran(),shade=0xffffff,turn=diag){
  const a=(id%8)/8+.0007,b=(id<8?.5:0)+.003
  const P=(s,y)=>[x+s*Math.cos(turn),y+.021,z-s*Math.sin(turn)]
  let w=.191*h
  cards.face(P(-w,0),P(w,0),P(w,h),P(-w,h),shade,14,a,b,a+.1236,b+.494)
  const r=.27*h
  const Q=(s,d)=>[x+s,.019,z+d]
  shadeCards.face(Q(-r,-r),Q(r,-r),Q(r,r),Q(-r,r),0x191923,15)
 }
 function crossing(){
  const mid=4*Math.SQRT2
  for(let s of [-1,1]){
   for(let [side,f,h] of [[9,15,6.3],[6.24,26.82,5.54],[4.79,40.6,8.33]]){
    let [x,,z]=iso(mid+s*side,0,f)
    lights.push(x,h-.21,z)
    rod([x,0,z],[x,h-.268,z],.094,enamel,0,.058,9)
    for(let [y,r,b,c,k] of [[-.58,.065,.24,enamel,0],[-.34,.24,.21,0xffda8a,1],[-.13,.25,.1,enamel,0],[-.03,.26,.093,enamel,0]]){
     rod([x,h+y,z],[x,h+y+b,z],r,c,k,r,12)
    }
    if(f>32){
     let p=(a,y)=>iso(mid+s*side+a,y,f)
     for(let y of [h-.7,h-4.4])rod(p(-.1,y),p(s*1.68,y),.045,enamel)
     face(p(.1*s,h-4.37),p(1.62*s,h-4.37),p(1.62*s,h-.75),p(.1*s,h-.75),porcelain,11,.812,.132,.881,.224)
    }
   }
  }
 }
 return {tree,walker,building,sprig,crossing,cards,shadeCards,lights}
}
