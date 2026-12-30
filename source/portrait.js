const tau=2*Math.PI
const sat=x=>Math.max(0,Math.min(x,1))
const smooth=x=>sat(x)**2*(3-2*sat(x))
const mix=(a,b,t)=>a+t*(b-a)
const bell=x=>Math.exp(-x*x)
const tint=c=>[c>>16,(c>>8)&255,c&255].map(v=>v/255)
const shape=[
 [-85,4,74,65,0],[-80,24,92,31,0],[-69,44,101,-4,0],
 [-53,58,101,-34,0],[-43,66,104,-51,0],[-33,70,102,-64,0],
 [-25,73,100,-68,3],[-19,75,101,-71,14],[-13,77,102,-75,18],
 [-6,79,101,-78,15],[4,80,100,-83,11],[16,80,99,-88,7],
 [27,81,100,-90,4],[38,82,102,-92,1],[57,82,99,-93,0],
 [80,80,94,-90,0],[101,75,84,-83,0],[123,62,67,-69,0],
 [140,41,42,-45,0],[149,16,16,-17,0],[151,1,1,-1,0]
]
const levels=shape.map(p=>p[0])
function section(y){
 let i=1
 while(i<shape.length-1&&y>levels[i])i++
 const a=shape[i-1],b=shape[i],t=sat((y-a[0])/(b[0]-a[0]))
 return a.map((v,j)=>mix(v,b[j],t))
}
export function portrait({id,near,lady,skin,hair,pos,attr,normal,index,colors,oval,tube,bar}){
 const light=tint(skin),dark=tint(hair)
 const long=[1,5,10,12].includes(id),knot=id===3||id===8
 const beanie=id===15,older=id===11
 const cut=beanie?0:[4,7,9,13,14].includes(id)?1:2
 const part=(id%2===1?-1:1)*(.29+.1*(id%3))
 const width=(lady?.91:.946)+.023*(id%4-1)
 const height=(lady?.95:.998)+.016*((3*id)%5-2)
 const base=pos.length/3
 function add(x,y,z,rgb,v=1,nx=0,ny=0,nz=1){
  const n=pos.length/3
  pos.push(x*width*.001,y*height*.001,z*.001)
  attr.push(1,0,0,0)
  normal.push(nx,ny,nz)
  colors.push(rgb[0]*v,rgb[1]*v,rgb[2]*v)
  return n
 }
 function join(a,b,c,d){
  index.push(a,b,c,a,c,d)
 }
 function ring(n,layers,make){
  const start=pos.length/3
  for(let k=0;k<layers.length;k++)for(let j=0;j<n;j++){
   const angle=tau*j/n
   make(layers[k],angle)
   if(k){
    const a=start+(k-1)*n+j,b=start+(k-1)*n+(j+1)%n
    join(a,b,b+n,a+n)
   }
  }
 }
 function depth(x,y,s=section(y)){
  const [,w,f,b,nose]=s
  const q=Math.abs(x),z=Math.sqrt(Math.max(0,1-(q/w)**2))
  const eyes=bell((q-32)/21)*bell((y-19)/11)
  const cheek=bell((q-43)/23)*bell((y+2)/21)
  return (b+f)*.5+(f-b)*.5*z*(1+.135*(1-z*z))+nose*(lady?.91:older?1.11:1)*bell(q/(11+3*bell((y+18)/8)))-4.9*eyes+2.9*cheek
 }
 const close=near?32:12
 ring(close,near?levels:levels.filter((_,i)=>[0,2,5,8,11,14,16,18,20].includes(i)),(y,a)=>{
  const s=section(y),[,w,f,b]=s,x=Math.sin(a)*w,c=Math.cos(a)
  const z=c>0?depth(x,y,s):(f+b)*.5+(f-b)*.5*c
  const front=smooth(c*2)
  const tone=.7+.3*smooth((y+85)/43)+.04*c-.19*front*bell((Math.abs(x)-32)/20)*bell((y-19)/13)-.12*front*bell((y+25)/6)*bell(x/19)-.065*front*bell((y+55)/7)*bell(x/23)-.11*bell((y-81)/14)
  const blush=front*bell((Math.abs(x)-43)/26)*bell((y+4)/21)
  const jaw=older?.21*smooth((-y-24)/17):0
  const scalp=smooth((y-mix(18,93,smooth((c+.05)/.78)))/23)
  const rgb=[light[0]*(1-jaw),light[1]*(1-.1*blush-jaw*.66),light[2]*(1-.085*blush-jaw*.5)]
  const inset=1-.25*scalp
  add(x*inset,y,z*inset,rgb.map((v,j)=>mix(v,dark[j],scalp)),tone,Math.sin(a),.49*Math.max(-1,Math.min(1,(y-22)/85)),c)
 })
 const capColor=beanie?tint(0x292732):dark
 ring(near?32:14,near?[0,.045,.17,.39,.61,.81,.94,1]:[0,.17,.51,.8,1],(t,a)=>{
  const c=Math.cos(a),d=Math.sin(a),u=Math.atan2(d,c)
  const sides=smooth((Math.abs(u)-.74)/.63),back=smooth((Math.abs(u)-1.63)/.59)
  const wave=Math.sin(5*u+id)
  const fore=beanie?57:knot||older?88:cut===1?60:76
  const temple=-36*bell((Math.abs(u)-1.21)/.143)+10*bell((Math.abs(u)-1.55)/.145)
  const fringe=beanie?0:13*bell((u-part)/.16)+4*wave-11*bell((u+part)/.54)+2.4*Math.sin(16*u+id)
  const line=mix(mix(fore+fringe,beanie?19:10,sides)+temple,-49,back)
  const y=mix(line,151,t)
  const [,w,f,b]=section(y)
  const flow=u+.24*t*Math.sign(part)
  const locks=beanie?.6*Math.sin(flow*26):2.8*Math.sin(flow*8+id)+1.5*Math.cos(flow*17)
  const volume=beanie?14:knot?6:cut===1?15:9
  const puff=(8+volume*Math.sin(t*2.85)+locks)*Math.sqrt(1-t)
  const x=(w+puff)*d-14*part*t-6*part*Math.sin(t*3)
  const z=(f+b)*.5+c*((f-b)*.5+puff+3.5*d*d*Math.max(c,0))
  const top=(beanie?19:7+volume*.5)*t+locks*4*t*(1-t)
  const v=(.78+.2*Math.sin(t*3.1)+.15*t+.073*locks)*(1-.2*bell((u-part)/.09))
  add(x,y+top,z,capColor,v,d*(1-t),t-.14,c*(1-t))
 })
 if(near){
  const start=base*3
  const coarse=normal.slice(start,start+levels.length*close*3)
  normal.fill(0,start)
  for(let k=index.length-3;k>=0&&index[k]>=base;k-=3){
   const a=index[k]*3,b=index[k+1]*3,c=index[k+2]*3
   for(let j=0;j<3;j++){
    const m=(j+1)%3,n=(j+2)%3
    const v=(pos[b+m]-pos[a+m])*(pos[c+n]-pos[a+n])-(pos[b+n]-pos[a+n])*(pos[c+m]-pos[a+m])
    for(const p of [a,b,c])normal[p+j]+=v
   }
  }
  for(let j=start;j<normal.length;j+=3){
   const v=Math.hypot(normal[j],normal[j+1],normal[j+2])
   if(v<1e-9)normal[j+1]=1
   else for(let k=0;k<3;k++)normal[j+k]/=v
   if(j-start<coarse.length){
    const soft=.32+.4*smooth((Math.abs(pos[j])-.007)/.027)
    for(let k=0;k<3;k++)normal[j+k]=mix(normal[j+k],coarse[j+k-start],soft)
   }
  }
 }
 function accent(x1,x2,y,arch,thickness,rgb,offset=1.65,slope=0){
  const n=near?6:2
  for(let i=0;i<=n;i++){
   const t=i/n,x=mix(x1,x2,t),h=y+arch*4*t*(1-t)+slope*(t-.5)
   const w=thickness*(.07+.93*Math.sin(Math.PI*t)**.62)
   for(const side of [-1,1]){
    const a=h+w*side
    add(x,a,depth(x,a)+offset,rgb,1,x*.009,.04,1)
   }
   const j=pos.length/3-4
   if(i)join(j,j+2,j+3,j+1)
  }
 }
 const lips=light.map((v,k)=>v*[.81,.42,.46][k])
 const eyes=tint(0x352429)
 const smile=[1,3,8,10,14].includes(id)
 accent(-22,22,-40,smile?-4:-1.25,near?3.25:3.75,lips,2.2)
 if(near)accent(-21,21,-40,smile?-4:-1.25,1.1,tint(0x703b3b),2.8)
 for(const sign of [-1,1]){
  const out=x=>sign*x
  const k=sign
  accent(out(16),out(47),16,2,near?4.1:4.4,near?tint(0xcbb4a2):eyes,2.25,.6)
  accent(out(14),out(54),33,4.8,lady?2.6:3.8,dark.map(v=>v+.087),2.6,-1.8)
  if(!near)continue
  accent(out(24),out(37),17,.4,5.25,tint(0x2d2121),3.1)
  accent(out(16),out(49),16.5,5,1.72,eyes,3.85,1.4)
  accent(out(4),out(13),-21,.7,1.95,lips,2.65)
  oval(1,k*.082*width,-.004,.001,.012,.026,.016,skin,8)
  if(older){
   for(let j=0;j<10;j++){
    const pt=a=>[k*(.032+.021*Math.cos(a)),.015+.014*Math.sin(a),.105-.009*Math.cos(a)]
    bar(1,pt(tau*j/10),pt(tau*(j+1)/10),.0019,0x392e29,4)
   }
   bar(1,[k*.052,.02,.098],[k*.086,.017,.004],.0017,0x403633,4)
  }
 }
 if(older&&near)bar(1,[-.012,.018,.115],[.012,.018,.115],.002,0x392e29,5)
 if(knot)oval(1,0,.015,-.108,.058,.054,.051,hair,10)
 if(near&&!knot&&!beanie&&!older){
  const direction=Math.sign(part)
  const count=cut===1?7:4
  for(let j=0;j<count;j++){
   const w=j/(count-1),x=direction*(.025-.084*w)
   const delta=.004*Math.cos(31*j+id),h=(cut===1?.055:.072)+.006*Math.sin(2*j+id)+delta
   const z=.112-.04*w*w-(cut===1?0:.005)
   const v=(s,y,r,d,t)=>[y,r,d,x+direction*s,z+t]
   tube(1,hair,[v(-.009,h,.001,.001,-.008),v(-.003,h+.013,.009,.006,-.001),v(.008,h+.026,.014,.011,-.007),v(.016,h+.041,.018,.014,-.027),v(.018,h+.047,.008,.006,-.057)],0,7,.08)
  }
 }
 if(long){
  tube(1,hair,[[-.221,.075,.031,0,-.115],[-.182,.103,.055,0,-.11],[-.093,.099,.071,0,-.08],[-.013,.097,.067,0,-.069],[.052,.094,.057,0,-.057],[.093,.082,.051,0,-.042],[.128,.053,.039,0,-.026]],0,near?16:8,.09)
  for(const k of [-1,1])tube(1,hair,[[-.144,.005,.009,k*.092,.004],[-.078,.015,.032,k*.084,.012],[.017,.019,.049,k*.075,.009],[.068,.019,.04,k*.068,.022],[.107,.008,.023,k*.059,.025]],0,near?9:5,.06)
 }
 if(beanie)tube(1,0x211f29,[[.042,.099,.113],[.047,.101,.114],[.076,.101,.114],[.08,.098,.112]],0,near?20:10,.014)
}
