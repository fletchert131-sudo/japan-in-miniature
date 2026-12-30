import * as T from 'three'
import {separate} from './avoid.js'
import {gaitMap,stride} from './gait.js'
import {character} from './tailor.js'

const pi=Math.PI,tau=pi*2,mid=4*Math.SQRT2
const wrap=(x,n)=>x-Math.floor(x/n)*n
const limit=x=>Math.min(1,Math.max(0,x))
const smooth=x=>limit(x)**2*(3-2*limit(x))
export const interval=120
export function rail(time){
 const lead=wrap(87.8+time*8.58,interval)-50
 const other=wrap(86.3+time*8.58,interval)-50
 return [lead,lead+interval,-other,-other-interval]
}
export function passengers(){
 let seed=18
 const ran=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const people=[]
 function lane(a,b,count,v,options={}){
  const [s,f]=a,ds=b[0]-s,df=b[1]-f
  const len=Math.hypot(ds,df),theta=Math.atan2(ds,df)
  const ahead=df>0
  for(let j=0;j<count;j++){
   const first=options.lead&&j===0
   const repeat=options.lead?.[0]===5&&j===3
   const id=first||repeat?options.lead[0]:(ahead?[8,9,10,11,12,13,14,15]:[0,1,2,3,4,6,7])[(j*2+people.length*3+Math.floor(ran()*1.88))%(ahead?8:7)]
   const h=first?options.lead[1]:(1.58+ran()*.2+(id===0||id===6||id===9||id===11?.09:0))
   const cover=first||repeat?options.lead[2]||0:(options.canopy&&j%6===3&&a[0]>0?(j%2)+2:0)
   const offset=wrap((options.offset??ran())+(j+(first?0:(ran()-.5)*.32))*len/count,len)
   const step=stride*h/1.73
   people.push({index:people.length,s,f,ds:ds/len,df:df/len,theta,len,v,offset,step,h,id,cover,lead:!!first,
    near:!!options.near,release:!!options.release,wait:!!options.wait,phase:ran(),side:(ran()-.5)*.21,
    tone:first?1:.72+ran()*.31,tint:first?.5:ran()})
  }
 }
 for(const [s,f,id,h,v,shade] of [[-3.58,31.93,1,1.74,1.07,2],[-1.74,32.64,0,1.81,1.18,0],[1.06,32.37,5,1.75,1.03,1]]){
  lane([s,37.3],[s*.93,2.04],7,v,{offset:37.3-f,lead:[id,h,shade],near:true,canopy:true,release:true})
 }
 for(const [s,sgn,v,off] of [[-.56,-1,1.2,10.87],[2.34,1,1.25,1.21],[-2.59,1,1.21,.54],[3.33,1,1.36,.62],[-4.48,1,1.38,1.22],[4.47,-1,1.18,1.93]]){
  const away=sgn===-1
  const near=[s,38.8],far=[s*.94,2.4]
  lane(away?near:far,away?far:near,s===-.56?6:10,v,{offset:off,near:true,canopy:Math.abs(s)>4.4})
 }
 for(let side of [-1,1]){
  for(let i=0;i<3;i++){
   let a=[side*(2.39+i*.78),4.02-i*.41],b=[side*(16.41+i*.31),18.89-i*.52]
   lane(i%2?a:b,i%2?b:a,9,1.04+ran()*.32,{offset:ran()*2})
   const c=[side*(6.23+i*.76),31.98+i*.55],d=[side*(16.3+i*.49),20.56+i*.86]
   lane(i%2?c:d,i%2?d:c,6,1.05+ran()*.27,{offset:ran()*1.3})
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<2;i++){
   let f=18.34+i*1.96+side*.4
   lane([side*17.57,f],[-side*17.57,f],14,1.18+ran()*.18,{offset:i*1.39+(side>0?.2:1.23)})
  }
  for(let i=0;i<3;i++){
   const s=6.12+i*1.8
   lane([s*side,5.55],[side*(s+1.19),10.63],4,0,{wait:true,offset:.23+ran()*.42})
  }
 }
 return people
}
export function locate(p,t,depart,result={}){
 const motion=p.release?depart:t
 const distance=motion*p.v
 const along=wrap(p.offset+distance,p.len)
 const turnDist=limit((p.f+p.df*along-28.65)/5.17)
 const weave=.049*Math.sin(.99*motion+p.phase*tau)+p.side
 const f=p.f+p.df*along-p.ds*weave
 const bend=p.near?Math.sign(p.s)*(Math.abs(p.s)<1?2.72:p.lead?1.77:2.12):0
 const turn=smooth(turnDist)
 const s=p.s+p.ds*along+p.df*weave+bend*turn
 result.x=(s+mid+f)*Math.SQRT1_2
 result.z=(f-mid-s)*Math.SQRT1_2
 const lateral=6*bend*turnDist*(1-turnDist)/5.17
 const y=turnDist
 const arc=(y**3/3-y**4*.5+y**5*.2)*18*bend*bend/5.17
 result.yaw=p.theta+pi*.25+Math.atan(lateral)+.029*Math.cos(.99*motion+p.phase*tau)
 result.pose=wrap(p.phase+(distance+arc*p.df)/p.step,1)
 result.lx=result.x-((p.df-p.ds)*weave+bend*turn)*Math.SQRT1_2
 result.lz=result.z+((p.ds+p.df)*weave+bend*turn)*Math.SQRT1_2
 result.radius=p.cover?.565:.257
 result.px=0
 result.pz=0
 result.walk=p.wait?0:p.release?smooth(motion/.26):1
 result.vx=(p.df+p.ds)*Math.SQRT1_2*p.v
 result.vz=(p.df-p.ds)*Math.SQRT1_2*p.v
 result.alpha=p.wait?1:smooth(along/.52)*smooth((p.len-along)/.58)
 return result
}
export function positions(traffic,t,depart,states=traffic.map(()=>({}))){
 const dt=t-states[0].time
 for(const p of traffic){
  const a=states[p.index]
  a.oldX=a.x
  a.oldZ=a.z
  a.time=t
  locate(p,t,depart,a)
 }
 const pairs=separate(states)
 if(dt>=0&&dt<.14)for(const a of states){
   const dx=a.x-a.oldX,dz=a.z-a.oldZ,d=Math.hypot(dx,dz)
   if(d>dt*2.32&&d<2.15){
    a.x=a.oldX+dx/d*dt*2.32
    a.z=a.oldZ+dz/d*dt*2.32
   }
 }
 if(dt>0&&dt<.14){
  for(let i=0;i<pairs.length;i+=2){
   const a=states[pairs[i]],b=states[pairs[i+1]]
   const gap=Math.min(a.alpha*2,b.alpha*2,1)*.92*(a.radius+b.radius)
   const dx=a.x-b.x,dz=a.z-b.z,d=dx*dx+dz*dz
   if(d>=gap*gap||d<.000001)continue
   const extra=(gap/Math.sqrt(d)-1)*.5
   a.x+=dx*extra;a.z+=dz*extra
   b.x-=dx*extra;b.z-=dz*extra
  }
 }
 return states
}
const walkVertex=`
 attribute vec4 skin,route,pace;
 attribute vec2 finish;
 attribute vec3 color;
 uniform sampler2D gait;
 uniform float reflected;
 varying vec3 world,nrm,dye;
 varying vec4 swatch;
 varying float edge,head;
 vec3 point(vec4 p,vec4 x,vec4 y,vec4 z){
  return vec3(dot(x,p),dot(y,p),dot(z,p));
 }
 void main(){
  float f=pace.x*64.;
  int i=int(floor(f)),y=i*3+int(pace.y);
  int y1=((i+1)%64)*3+int(pace.y);
  vec4 bone[3];
  for(int k=0;k<3;k++){
   int j=int(skin.x)*3+k;
   bone[k]=mix(texelFetch(gait,ivec2(j,y),0),texelFetch(gait,ivec2(j,y1),0),fract(f));
   if(pace.z<.999)bone[k]=mix(texelFetch(gait,ivec2(j,192+int(pace.y)),0),bone[k],pace.z);
  }
  vec3 r=point(vec4(position,1.),bone[0],bone[1],bone[2]);
  nrm=point(vec4(normal,0.),bone[0],bone[1],bone[2]);
  if(skin.w<0.){
   float hip=mix(texelFetch(gait,ivec2(1,y),0).w,texelFetch(gait,ivec2(1,y1),0).w,fract(f));
   r.y=min(r.y,mix(.932,hip,pace.z)+skin.w+.049);
  }
  if(skin.x==15.){
   float knee=max(texelFetch(gait,ivec2(11,y),0).w,texelFetch(gait,ivec2(29,y),0).w);
   float lift=max(0.,knee-.119)*pace.z;
   r.z+=smoothstep(.058,.27,-position.y)*(.074*nrm.z+(.057+lift*.7)*max(.0,nrm.z));
  }
  float a=route.w;
  mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));
  r.xz=rot*r.xz;
  nrm.xz=rot*nrm.xz;
  world=r*route.z+vec3(route.x,.009,route.y);
  dye=color;
  edge=pace.w;
  head=float(skin.x==1.);
  swatch=vec4(skin.yzw,finish.x);
  if(skin.x!=1.&&skin.x!=14.)dye*=mix(vec3(.76,.94,1.14),vec3(1.16,.9,.81),finish.y);
  vec3 at=world;
  if(reflected>.5)at.y=.082-at.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
 }`
const walkFragment=`
 uniform sampler2D walkers;
 uniform float dusk,reflected;
 varying vec3 world,nrm,dye;
 varying vec4 swatch;
 varying float edge,head;
 void main(){
  if(edge<1.&&edge<fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005837)))))discard;
  vec3 base=dye;
  if(swatch.z>.01){
   vec4 tex=texture2D(walkers,swatch.xy);
   base=mix(base,tex.rgb,swatch.z*smoothstep(.45,.91,tex.a));
  }
  if(reflected>.5){gl_FragColor=vec4(base*.16,1.);return;}
  base*=swatch.w;
  vec3 n=normalize(nrm),v=normalize(cameraPosition-world);
  float rim=pow(1.-abs(dot(n,v)),3.);
  float warm=dot(n,normalize(vec3(-.7,.34,-.5)));
  float sun=max(0.,dot(n,normalize(vec3(-.46,.82,.61))));
  float high=smoothstep(.0,1.29,world.y);
  vec3 day=base*(.77+.35*sun+.07*n.y)+.064*rim;
  vec3 lit=base*(vec3(.69,.65,.655)+.13*n.y+.115*high);
  lit+=max(warm,0.)*vec3(.131,.063,.022)*(base+.132);
  lit+=vec3(.036,.027,.031)*high+rim*(.43+.57*high)*mix(vec3(.069,.131,.214),vec3(.265,.119,.064),warm*.5+.5);
  if(head>.5){
   float key=dot(n,normalize(vec3(-.52,.76,-.39)));
   float skin=smoothstep(.19,.62,dye.r);
   float gloss=pow(max(0.,dot(n,normalize(vec3(.44,.86,.15)+v))),10.);
   vec3 glow=vec3(1.,.51,.32)*max(0.,key)*.1+vec3(.32,.55,.97)*pow(rim,1.7)*.14;
   lit=base*(vec3(.69,.67,.68)+.119*n.y+.137*key+.025*n.x);
   lit+=glow+vec3(.045,.033,.046)+gloss*mix(.095,.032,skin);
   day=base*(.66+.47*sun+.17*n.y)+glow+vec3(.032,.026,.03);
  }
  gl_FragColor=vec4(mix(day,lit,dusk)*mix(.72,1.,smoothstep(.015,.35,world.y)),1.);
 }`

function footprints(count,positions){
 const g=new T.InstancedBufferGeometry()
 g.instanceCount=count
 g.setAttribute('position',new T.Float32BufferAttribute([-.39,0,-.27,.39,0,-.27,.39,0,.27,-.39,0,.27],3))
 g.setIndex([0,1,2,2,3,0])
 g.setAttribute('step',positions)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`attribute vec3 step; varying vec2 local; varying float density;
  void main(){
   local=position.xz/vec2(.39,.27);density=step.z;
   gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(step.x,.017,step.y),1.);
  }`,
  fragmentShader:`varying vec2 local;varying float density;void main(){
   float r=length(local);
   gl_FragColor=vec4(.019,.012,.02,.71*(1.-smoothstep(.08,.99,r))*density);
  }`
 })
 const mesh=new T.Mesh(g,mat)
 mesh.frustumCulled=false
 return mesh
}
export function commute(model,lamp){
 const root=new T.Group(),traffic=passengers()
 const stock=new T.ShaderMaterial({
  uniforms:lamp.uniforms,side:T.DoubleSide,defines:{TRAIN:1},
  vertexShader:lamp.material.vertexShader,fragmentShader:lamp.material.fragmentShader
 })
 const trains=rail(0).map((z,i)=>{
  const carriage=new T.Mesh(model.train,stock)
  if(i>=2)carriage.rotation.y=pi
  root.add(carriage)
  return carriage
 })
 const mat=new T.ShaderMaterial({
   uniforms:{...lamp.uniforms,gait:{value:gaitMap()}},side:T.DoubleSide,
   vertexShader:walkVertex,fragmentShader:walkFragment
 })
 const groups=new Map()
 const spots=new T.InstancedBufferAttribute(new Float32Array(traffic.length*3),3).setUsage(T.DynamicDrawUsage)
 const shade=footprints(traffic.length,spots)
 root.add(shade)
 for(const p of traffic){
  const key=[p.id,p.cover,p.near].join('-')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(p)
 }
 const sets=[]
 for(const entries of groups.values()){
  const {id,cover,near}=entries[0]
  const {g,carrying}=character(id,cover,near)
  const attr=()=>new T.InstancedBufferAttribute(new Float32Array(entries.length*4),4).setUsage(T.DynamicDrawUsage)
  const route=attr(),pace=attr()
  g.setAttribute('finish',new T.InstancedBufferAttribute(new Float32Array(entries.flatMap(p=>[p.tone,p.tint])),2))
  g.setAttribute('route',route)
  g.setAttribute('pace',pace)
  g.instanceCount=entries.length
  const crowd=new T.Mesh(g,mat)
  crowd.frustumCulled=false
  root.add(crowd)
  sets.push({entries,route,pace,carrying})
 }
 const flow=traffic.map(()=>({}))
 function update(t,depart){
  const places=rail(t)
  for(let i=0;i<4;i++){
   const car=trains[i],down=i>1
   car.position.set(down?90.25:0,0,places[i]+(down?37.8:-37.8))
   const nose=down?-places[i]:places[i]
   car.visible=nose>=-50&&nose<134
  }
  let n=0
  positions(traffic,t,depart,flow)
  for(const {entries,route,pace,carrying} of sets){
   for(let j=0;j<entries.length;j++){
    const p=entries[j]
    const out=flow[p.index]
    route.setXYZW(j,out.x,out.z,p.h/1.73,out.yaw)
    pace.setXYZW(j,out.pose,carrying,out.walk,out.alpha)
    spots.setXYZ(n++,out.x,out.z,out.alpha)
   }
   route.needsUpdate=pace.needsUpdate=true
  }
  spots.needsUpdate=true
 }
 return {root,shade,update}
}
