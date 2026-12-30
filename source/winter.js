import * as T from 'three'
import {shop} from './miniature.js'
import {gondolas} from './gondola.js'
import {skiers,count} from './carve.js'
import {forest} from './firs.js'
import {cars} from './piste.js'

const vertex=`
attribute vec3 dye,detail;
varying vec3 pos,N,paint,uvk;
#ifdef RACER
 attribute vec4 bend;
 attribute vec3 jacket;
#endif
void main(){
 vec3 p=position;
 paint=dye;
 uvk=detail;
 #ifdef RACER
  if(detail.x==14.)paint=jacket;
  float lean=bend.x;
  float flex=abs(lean);
  float h=smoothstep(.21,1.32,p.y);
  float boot=1.-smoothstep(.24,.63,p.y);
  float shin=smoothstep(.21,.61,p.y)*(1.-smoothstep(.61,.91,p.y));
  float swing=sign(position.x);
  float weight=bend.w-.35*flex-.031;
  float inside=swing*lean;
  float advance=sin(float(gl_InstanceID)*3.278)*.039;
  float reach=smoothstep(.219,.466,abs(position.x))*smoothstep(.71,.85,p.y);
  p.y+=boot*dot(p.xz,bend.yz)+h*(weight+advance)-.12*shin*flex-.167*shin*inside;
  p.x+=lean*(smoothstep(.21,.86,position.y)*1.243+.28*h+shin*.12-.364*smoothstep(.92,1.58,position.y));
  p.z+=h*flex*.27+shin*(flex*.185+inside*.24+.058)+.14*smoothstep(.87,1.68,position.y)-.052*smoothstep(.36,.81,position.y);
  p.y+=.145*position.x*lean*smoothstep(.83,1.24,position.y);
  float turn=smoothstep(.81,1.43,position.y)*(lean*.68+bend.w*1.12);
  p.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p.xz;
  if(detail.x==15.){
   reach=clamp((position.y-.102)/.93,0.,1.09);
   p=position+mix(vec3(0.,dot(position.xz,bend.yz),0.),
     vec3(1.434*lean,.854*(weight+advance)+.06*inside,.25*flex-.047),reach);
   p.x+=swing*flex*(1.-reach)*.78;
   p.y+=(1.-reach)*max(.0,.43*inside+.058);
  }
  p.x+=swing*flex*reach*.218;
  p.y-=swing*lean*reach*.427;
  p.z-=swing*(lean*.48+bend.w*2.13)*reach;
  if(detail.x==14.)paint*=.84+.132*smoothstep(.75,1.32,position.y)+.084*cos(position.y*79.);
  if(position.y>1.45&&detail.x!=14.&&detail.x!=10.&&gl_InstanceID%3==1)paint=mix(paint,vec3(.86,.89,.94),smoothstep(1.53,1.57,position.y));
 #endif
 mat4 transform=modelMatrix;
 #ifdef USE_INSTANCING
  transform=transform*instanceMatrix;
 #endif
 N=mat3(transform)*normal;
 pos=(transform*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`

const common=`
uniform sampler2D grain,peak;
uniform float seconds,dusk,openSky,travel;
float noise(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 p){return .55*noise(p)+.29*noise(p*2.37)+.16*noise(p*5.18);}
vec3 mist(){return mix(vec3(.951,.839,.779),vec3(.165,.225,.361),dusk);}
`
const fragment=common+`
varying vec3 pos,N,paint,uvk;
uniform sampler2D sunMap,roofMap;
uniform mat4 sunMatrix,roofMatrix;
uniform vec3 sun,cabins[${cars}];
uniform vec4 tracks[${count}];
float shade(vec3 p,mat4 m,sampler2D tex,float r,float bias){
 vec3 w=(m*vec4(p,1.)).xyz*.5+.5;
 vec2 offset=vec2(r,0.);
 float value=0.;
 for(int i=0;i<5;i++){
  value+=smoothstep(0.,bias,w.z-bias-texture2D(tex,w.xy+offset).r);
  offset=mat2(-.77,.71,-.71,-.77)*offset*1.25;
 }
 return .2*value;
}
void main(){
 float k=uvk.x;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(cameraPosition-pos);
 vec2 p=pos.xz+pos.y*vec2(.4,.31);
 vec3 c=paint;
 float dist=length(cameraPosition-pos);
 float grainy=noise(p*49.)-.5;
 float relief=fbm(p*3.55)-.5;
 vec2 jitter=vec2(noise(pos.xz*98.),noise(pos.xz*144.22))-.5;
 float shadow=shade(pos+n*.107+vec3(jitter.x,0.,jitter.y)*.167,sunMatrix,sunMap,.00078,.00086);
 float ao=shade(pos+n*.084,roofMatrix,roofMap,.00165,.0014);
 if(k==9.&&pos.x<27.&&pos.z<30.){
  for(int j=0;j<${count};j++){
   vec2 delta=pos.xz-tracks[j].xz;
   float t=clamp(dot(delta,vec2(.48,-.82)),0.,1.);
   vec2 d=delta-vec2(.72,-.998)*t;
   shadow=max(shadow,(1.-smoothstep(.014,.168,dot(d,d)))*tracks[j].w*.97);
   ao=max(ao,(1.-smoothstep(.04,.26,dot(delta,delta)))*tracks[j].w);
  }
  if(pos.x>-13.&&pos.x<5.){
   for(int j=0;j<${cars};j++){
    vec3 delta=pos-cabins[j];
    vec2 d=(delta.xz-delta.y*sun.xz/sun.y)*vec2(1.,.75);
    shadow=max(shadow,(1.-smoothstep(.8,3.16,dot(d,d)))*.71);
   }
  }
 }
 float slope=travel*(1.-smoothstep(3.,11.,abs(pos.x+17.)))*(1.-smoothstep(5.,23.,pos.z));
 vec2 drift=vec2(pos.x*.42+pos.z*.26,pos.z*.82+pos.x*.35);
 float canopy=fbm(drift*vec2(.26,.33)+fbm(drift*vec2(.87,1.74))*.69);
 float streak=.48+.35*cos(drift.y*1.18)+.09*relief;
 float veil=smoothstep(.32,.77,canopy*.66+streak*.42);
 float shadeFall=clamp(.83+(pos.z+14.)*-.055,.26,1.);
 if(k==9.||k==14.||k==15.){
  shadow=max(shadow,clamp(slope*shadeFall*(1.48*veil+.08),0.,.94));
 }
 float light=max(0.,dot(n,sun))*(1.-shadow*.941);
 vec3 ambient=mix(vec3(.49,.556,.704),vec3(.165,.247,.372),dusk);
 vec3 direct=mix(vec3(.64,.528,.389),vec3(.27,.293,.392),dusk);
 vec3 lit=ambient*(.67+.32*n.y)+direct*light;
 vec3 col=c*lit;
 if(k==9.||k==12.||min(c.r,min(c.g,c.b))>.855&&k==0.){
  float top=k==9.?1.:max(.0,n.y);
  float grainMask=1.-smoothstep(10.,55.,dist);
  float wind=fbm(p*vec2(8.,1.22)+.49*relief);
  float layers=fbm(p*.41);
  float crust=.097*relief+.098*(wind-.5)+grainy*.109*grainMask;
  if(k==9.)crust+=.074*(layers-.5)+.021*(noise(p*vec2(77.,1.95))-.5)*grainMask;
  vec3 blue=mix(vec3(.433,.539,.733),vec3(.18,.276,.454),dusk);
  vec3 warm=mix(vec3(1.043,.966,.918),vec3(.436,.574,.775),dusk);
  vec3 ice=mix(blue,warm,clamp(light*1.09,0.,1.));
  col=ice*c*(.805+.195*top+crust);
  if(k==12.){
   float edgeLight=pow(max(0.,1.-dot(v,n)),2.);
   col*=1.11+.071*grainy+.13*relief;
   col+=vec3(1.,.605,.295)*(.25*edgeLight+.19*max(0.,n.x))*travel;
  }
  float crystal=noise(p*95.);
  col+=vec3(1.,.96,.86)*smoothstep(.888,.974,crystal)*.35*grainMask*light;
 }else if(k==1.){
  float w=noise(floor(pos.xz*1.7)+floor(pos.y)*3.);
  col=c*vec3(1.21,.99,.76)*(.73+.47*w+.43*dusk)+vec3(.08,.04,.0);
 }else if(k==10.){
  vec3 r=reflect(-v,n);
  float ridge=.12+.03*noise(r.xz*73.);
  float horizon=smoothstep(ridge-.04,ridge+.04,r.y);
  col=mix(vec3(.086,.104,.139),vec3(.174,.383,.547),horizon);
  col+=vec3(.75,.438,.21)*pow(max(0.,dot(r,sun)),7.);
  col+=.28*exp(-abs(r.y-ridge)*14.);
  col+=vec3(.14,.127,.097)*noise(floor(uvk.yz*vec2(2.,1.)));
  float band=smoothstep(.0,.35,uvk.z);
  vec2 scene=vec2(.484-.136*r.x,.305-.15*r.y);
  vec3 bounce=texture2D(peak,vec2(scene.x,1.-scene.y)).rgb;
  col=mix(col,bounce*vec3(.7,.84,.974),.49*band);
  col+=vec3(.46,.236,.085)*pow(1.-max(.0,dot(n,v)),3.);
  col*=1.-.4*dusk;
 }else if(k==2.){
  float ripples=fbm(pos.xz*vec2(4.,9.)+seconds*.28);
  col=c*(lit+.35*ripples)+vec3(.21,.22,.175)*pow(ripples,4.);
 }else if(k==11.){
  col*=.82+grainy*.42+relief*.66;
 }else if(k==13.){
  float bark=noise(vec2(p.x+p.y,pos.y*25.));
  col=lit*mix(vec3(.26,.215,.22),vec3(.929,.839,.768),smoothstep(.187,.52,bark));
 }else{
  float timber=k==4.?noise(uvk.yz*vec2(2.,21.)):0.;
  col*=1.07+.111*grainy+.102*relief+.2*timber;
  if(k==14.){
   float fold=noise(vec2(p.x*7.,pos.y*57.)+.65*relief);
   col*=1.16+.11*fold;
   col+=vec3(.89,.353,.08)*pow(1.-max(.0,dot(n,v)),3.)*.31;
  }
  if(c.r>c.g*1.6||k==14.)col*=vec3(1.36,1.19,1.13);
  float spec=pow(max(0.,dot(reflect(-v,n),sun)),34.);
  col+=vec3(1.,.862,.68)*spec*(1.-shadow)*.38;
 }
 if(k!=1.)col*=1.-ao*.23;
 float edge=smoothstep(.1,.87,travel);
 float fog=1.-exp(-.016*max(0.,dist-10.));
 float farEdge=smoothstep(19.,52.,pos.z);
 col=mix(col,mist(),min(.93,(fog*.62+farEdge*.442)*edge));
 float glare=pow(max(0.,dot(-v,normalize(vec3(-.59,.22,1.)))),7.);
 col+=vec3(1.,.669,.307)*.173*glare*edge*(1.-dusk);
 gl_FragColor=vec4(col,1.);
}`

const horizon=common+`
varying vec3 ray;
void main(){
 vec3 d=normalize(ray);
 float x=-atan(d.x,d.z),y=asin(d.y);
 float cloud=fbm(vec2(x*5.7-seconds*.013,y*22.));
 vec3 air=mix(vec3(.917,.824,.789),vec3(.174,.431,.72),smoothstep(-.11,.295,y));
 air+=.132*(cloud-.48);
 float u=.485+.356*(x+.013),v=.187-.516*(y-.079);
 float left=.20+.67*v;
 float right=.492+.994*v;
 float mask=smoothstep(left,left+.069,u)*(1.-smoothstep(right-.049,right,u));
 mask*=smoothstep(.158,.189,v-.425*max(.0,u-.514))*(1.-smoothstep(.37,.44,v))*smoothstep(.281,.381,u);
 vec3 mountain=texture2D(peak,vec2(u,1.-v)).rgb;
 float ranges=fbm(vec2(x*5.,.0))*.135+sin(x*9.)*.04;
 float trees=fbm(vec2(x*124.,y*48.));
 float below=1.-smoothstep(-.193,-.041,y-ranges+cloud*.045);
 vec3 valley=mix(vec3(.355,.443,.577),vec3(.742,.763,.821),.53*cloud+.42*trees);
 vec3 c=mix(air,valley,below);
 c=mix(c,mountain,mask);
 for(int j=0;j<3;j++){
  float i=float(j);
  float wave=fbm(vec2(x*7.5,i*6.+.23));
  float treeLine=-.159-i*.046+.112*min(1.,abs(x)*1.7)+.059*(wave-.5)+noise(vec2(x*186.,i))*.022;
  float pine=1.-smoothstep(treeLine-.012,treeLine+.002,y);
  vec3 hills=mix(vec3(.305,.391,.519),vec3(.919,.83,.758),.35+i*.085+.21*trees);
  c=mix(c,hills,pine*.699);
 }
 c=mix(c,mist(),smoothstep(.167,.422,-y)*.94);
 vec2 delta=vec2(x-.528,y-.199);
 float radial=length(delta);
 c+=vec3(1.,.701,.38)*(.34*exp(-radial*2.8)+.7*exp(-radial*9.)+1.45*exp(-radial*59.));
 c=mix(c,c*vec3(.201,.278,.46),dusk);
 gl_FragColor=vec4(c,openSky);
}`

function snowfall(uniforms){
 const {ran}=shop(9429)
 const g=new T.BufferGeometry(),points=[]
 for(let j=0;j<12100;j++)points.push(ran()*97-48.5,ran()*43,ran()*97-48.5)
 for(let j=0;j<48;j++)points.push(100+ran()*6,ran(),ran()*5)
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const flakes=new T.Points(g,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float seconds,travel;
   uniform vec2 resolution;
   varying float opacity;
   void main(){
    vec3 p=position;
    float size=fract(position.x*79.32);
    p.y=mod(p.y-seconds*(.65+size*1.13),43.);
    float gust=seconds*.935+p.y*.14+p.z;
    p.x+=1.3*sin(gust)+.31*sin(gust*1.34);
    p.z+=.92*cos(p.x*.17+seconds*1.57);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    float d=-mv.z;
    float h=resolution.y*projectionMatrix[1][1]/max(1.,d);
    opacity=smoothstep(1.,4.,d)*smoothstep(0.,4.,p.y)*(1.-smoothstep(36.,43.,p.y));
    opacity*=mix(.24,.94,size)*(1.-.14*travel);
    gl_PointSize=clamp(.86+h*(.018+.024*size),.94,13.);
    if(position.x>90.){
     float u=fract(position.y+seconds*.22);
     vec3 steam=vec3(38.+position.x-100.+u*(.76+sin(gust)*.67),1.49+4.96*u,6.51+position.z);
     vec4 at=modelViewMatrix*vec4(steam,1.);
     gl_Position=projectionMatrix*at;
     gl_PointSize=clamp(resolution.y*projectionMatrix[1][1]*(1.1+u)/max(1.,-at.z),.99,53.);
     opacity=.164*sin(u*3.14159)*(1.-travel);
    }
   }`,
  fragmentShader:`varying float opacity;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(1.,.994,.985,opacity*(1.-smoothstep(.12,1.,r)));
   }`
 }))
 flakes.frustumCulled=false
 return flakes
}

export function winter(lamp,peak,{grove,ground}){
 const uniforms={...lamp.uniforms,seconds:{value:0},openSky:{value:0},peak:{value:peak},cabins:{value:Array.from({length:cars},()=>new T.Vector3())}}
 const shader={uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment}
 const material=new T.ShaderMaterial(shader)
 const trees=forest(grove,material)
 const group=new T.Group()
 const lift=gondolas(group,material)
 const race=skiers(group,new T.ShaderMaterial({...shader,defines:{RACER:1}}),ground)
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,
  vertexShader:`varying vec3 ray;
   void main(){
    vec4 v=inverse(projectionMatrix)*vec4(position.xy,.8,1.);
    ray=vec3(vec4(v.xyz,0.)*viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
   }`,fragmentShader:horizon
 }))
 sky.frustumCulled=false
 sky.renderOrder=-1000
 group.add(sky,snowfall(uniforms))
 function advance(t,dive){
  for(const k of ['sunMap','roofMap','sunMatrix','roofMatrix'])uniforms[k]=lamp.uniforms[k]
  uniforms.seconds.value=t
  uniforms.openSky.value=T.MathUtils.smoothstep(dive,.42,.7)
  lift(t,uniforms.cabins.value)
  race(t)
 }
 return {trees,group,material,advance}
}
