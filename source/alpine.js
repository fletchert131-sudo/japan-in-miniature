import * as T from 'three'
import {flotilla} from './boats.js'
import {drift} from './drift.js'
const common=`
uniform float t,dusk,travel,morning,reflected;
uniform sampler2D grain;
float noise(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 p){
 return noise(p)*.54+noise(2.214*p)*.27+noise(4.61*p)*.13+noise(11.57*p)*.06;
}
vec2 local(vec2 p){return vec2(p.x-p.y,p.x+p.y)*.70710678;}
vec3 sky(vec3 d){
 vec2 dir=local(d.xz);
 float elevation=max(.0,d.y);
 float g=exp(-3.7*elevation);
 float l=exp(-5.*abs(dir.x+.52)-abs(elevation-.105)*7.);
 vec3 col=mix(vec3(.168,.397,.704),vec3(1.,.838,.749),g);
 col+=vec3(.145,.01,-.082)*l;
 col=mix(col,vec3(1.,.804,.54),l*.82);
 col+=vec3(.187,.018,-.027)*exp(-6.*abs(dir.x+.39)-abs(elevation-.14)*7.1);
 col+=vec3(.093,-.033,.037)*exp(-150.*pow(abs(elevation-.165),2.));
 col+=vec3(.214,.186,.097)*exp(-7.8*abs(dir.x+.43)-10.4*abs(elevation-.121));
 vec2 wind=dir/max(.036,elevation+.013);
 float veil=fbm(wind*vec2(3.2,6.9)+t*.013);
 col+=vec3(.19,.121,.105)*smoothstep(.56,.83,veil)*smoothstep(.04,.21,elevation);
 col+=vec3(.11,-.022,-.069)*exp(-abs(elevation-.095)*7.3);
 return mix(col,vec3(.028,.057,.154)+vec3(.224,.111,.072)*g,dusk);
}
`
const vertex=`
attribute vec3 dye,detail;
uniform float reflected,t;
varying vec3 pos,N,paint,uvk;
void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 N=mat3(modelMatrix)*normal;
 paint=dye;uvk=detail;
 if(detail.x>14.5&&detail.x<15.5){
  float cycle=t*(.063+.022*detail.y)+detail.y;
  float u=fract(cycle);
  float wave=sin(12.56637*u);
  float h=detail.z<0.?0.:1.-smoothstep(0.,.81,u);
  float size=detail.z<0.?1.:smoothstep(.0,.093,u)*(1.-smoothstep(.88,1.,u));
  float lift=.012*wave+max(.0,detail.z)*sin(u*37.7)*.117*h;
  pos.xz+=vec2(.7071,-.7071)*(detail.z<0.?wave*.27:7.36*u+wave*.48)+vec2(.18*cos(u*25.13274));
  pos.y=detail.z<0.?pos.y+lift:mix(.069+(pos.y-floor(pos.y*10.)*.1)*.117,pos.y,h)+lift;
  uvk.y=size;
 }
 vec3 p=pos;
 if(p.y<0.)p.y*=.796;
 if(reflected>.5)p.y=.082-p.y;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`
const fragment=common+`
varying vec3 pos,N,paint,uvk;
uniform sampler2D canopy,peak,ridge,sunMap,roofMap;
uniform mat4 sunMatrix,roofMatrix;
uniform vec3 sun;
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
 if(k>1.5&&k<2.5&&N.y>.87)discard;
 if(reflected>.5&&pos.y<.04)discard;
 if(k>14.5&&k<15.5){
  if(uvk.y<.13)discard;
  gl_FragColor=vec4(paint*(1.04-.27*reflected-.42*dusk),1.);
  return;
 }
 vec3 n=normalize(N);
 vec3 v=cameraPosition-pos;
 float dist=length(v);
 v=normalize(v);
 if(dot(v,n)<0.)n=-n;
 vec2 p=local(pos.xz),uv=uvk.yz;
 vec2 coord=pos.xz+pos.y*vec2(.368,1.18);
 vec3 c=paint;
 float fine=noise(coord*23.)-.5;
 float rough=noise(coord*5.)-.5;
 float dawn=morning*(1.-dusk);
 vec3 day,night;
 if(k>15.5){
   float h=(k-16.)*.124;
   day=mix(vec3(.21,.329,.411),vec3(.82,.74,.8),h)+.092*fbm(coord*3.)+.136*exp(-.097*max(.0,pos.y));
   night=day*vec3(.21,.28,.43);
 }else if(k>8.5&&k<9.5){
   float y=clamp((29.77-pos.y)/28.1,0.,1.);
   float w=15.+320.*y+98.*y*y;
   vec2 ref=vec2(1112.-y*24.,759.-y*196.);
   vec3 silk=texture2D(peak,(ref+vec2(uv.x*w,0.))/vec2(1586.,992.)).rgb;
   float flank=smoothstep(.722,.966,abs(uv.x));
   float side=sqrt(max(0.,1.-uv.x*uv.x))*sign(uv.y);
   vec3 second=texture2D(peak,(ref+vec2(side*w,0.))/vec2(1586.,992.)).rgb;
   silk=mix(silk,second,flank);
   float ns=clamp(.017+.319*y+.07*y*y,0.,.393);
   vec3 cone=texture2D(ridge,vec2(.505+uv.x*ns,.978-y*.21)).rgb;
   vec3 flankTex=texture2D(ridge,vec2(.505+side*ns,.978-y*.21)).rgb;
   cone=mix(cone,flankTex,flank);
   silk=mix(silk,cone,.865-.861*travel);
   vec3 frost=mix(silk*vec3(.92,.98,1.05),vec3(.99,.993,1.),smoothstep(.59,.93,silk.r)*.51);
   float groove=fbm(vec2((uv.x-.5*side)*134.+y*4.,y*6.))-.5;
   float shin=clamp(.85+.11*dot(n,sun)+groove*.23+fine*.076,.68,1.1);
   day=mix(frost*1.073,silk,dawn)*shin;
   day+=vec3(.02,.039,.059)*y;
   day*=mix(vec3(.837,.913,.962),vec3(1.,.973,.95),smoothstep(-.71,.37,uv.x));
   day*=1.-.057*fbm(vec2(uv.x*83.,y*4.71));
   day*=vec3(.97,.991,1.068);
   day+=dawn*vec3(.361,.183,.097)*smoothstep(-.26,.68,-uv.x)*(1.-smoothstep(.18,.76,y));
   float gleam=(1.-travel)*smoothstep(.16,.7,day.r);
   day+=vec3(.185,.039,-.095)*gleam;
   day=mix(day,vec3(.687,.73,.76)*(.68+.61*fbm(coord*1.32)),.31*smoothstep(.61,.91,y));
   float line=7.9+1.54*sin(.233*p.x)+1.85*fbm(p*2.381);
   float belt=1.-smoothstep(line-.6,line+1.,pos.y);
   vec3 fir=vec3(.069,.157,.199)+vec3(.189,.256,.117)*fbm(coord*4.4);
   day=mix(day,fir,belt*.815);
   day=mix(day,vec3(.748,.822,.909),.385*smoothstep(.56,.97,y)*(1.-.84*belt));
   day+=vec3(.115,.063,.023)*(1.-travel)*smoothstep(-.26,.5,uv.x)*smoothstep(.57,.81,day.r);
   night=vec3(.049,.086,.17)+frost*vec3(.34,.422,.51)*shin-.062*belt;
 }else{
   bool blossom=k>12.5;
   if(blossom){
    vec4 leaves=texture2D(canopy,uv);
    if(leaves.a<.46)discard;
    c*=leaves.rgb;
    if(uv.y<.5)c*=vec3(.87,.94,.9);
   }
   if(k>9.5&&k<10.5){
    float b=(uv.y-.4)*2.61;
    vec3 rounded=vec3(sin(uv.x)*cos(b),sin(b),cos(uv.x)*cos(b));
    n=normalize(rounded+.092*n+vec3(fine,rough,noise(pos.zy*25.)-.5)*.23);
    float moss=fbm(coord*5.)+.31*fine+.27*rough;
    c*=.9+.33*fine+.28*rough+.24*(fbm(coord*8.)-.5);
    c=mix(c,vec3(.292,.36,.119)*(.83+.47*fine),smoothstep(.44,.74,moss)*max(0.,n.y+.22));
    c*=.56+.54*smoothstep(.09,.24,pos.y+fine*.082);
   }
   float shadow=shade(pos+n*.076,sunMatrix,sunMap,.0007,.0006);
   float ao=shade(pos,roofMatrix,roofMap,.0039,.0019);
   float incidence=max(0.,dot(n,sun));
   float light=incidence;
   vec3 lamp=vec3(0.);
   if(k>11.5&&k<12.5){
     float bark=fbm(vec2(p.x*4.,pos.y*45.+p.y*13.)+fbm(coord*11.)*4.);
     c*=.56+.82*bark+.59*fine+.32*rough;
     c+=vec3(.145,.111,.091)*smoothstep(.58,.81,bark)*max(0.,n.y+.37);
   }else if((k>.5&&k<1.5)||(k>6.5&&k<7.5)){
    float pane=noise(floor(coord*2.)*.67);
    vec2 glass=fract(uv*vec2(4.8,4.1));
    float frame=max(step(.919,glass.x),step(.945,glass.y));
    c=mix(c,vec3(.274,.22,.18),.41+.19*pane);
    lamp=vec3(1.,.552,.191)*(.34+.83*pane);
    if(k>6.5){
     float edge=length(fract(uv*vec2(.5,1.))-.5);
     lamp+=vec3(.785,.386,.13)*exp(-edge*edge*5.);
    }else{
     c*=1.-.32*frame;
     lamp*=1.-.52*frame;
    }
   }else if(k>1.5&&k<2.5){
    float deep=smoothstep(0.,2.76,-pos.y);
    float fleck=fbm(coord*vec2(1.,7.));
    c=mix(vec3(.075,.632,.762),vec3(.021,.188,.324),deep)+fleck*.084;
    light=.67;
   }else if(k>3.5&&k<4.5){
    float rings=fbm(vec2(pos.y*2.2,(pos.x-pos.z)*18.)+rough*.2);
    c*=.58+.76*rings+.33*fine;
    float wood=sin(p.y*32.+radians(pos.y)*10.+rough*1.31);
    c*=.941+.071*wood;
   }else if(k>4.5&&k<5.5){
    c*=.62+.75*fbm(coord*2.4)+.32*rough+.216*fine;
    float lichen=fbm(coord*5.43);
    if(pos.y<1.3&&p.x< -8.)c=mix(c,vec3(.203,.269,.119),smoothstep(.44,.66,lichen)*max(.0,n.y)*.81);
    if(pos.y<.34)c*=.715;
   }else if(k>5.5&&k<6.5){
    c*=.655+.54*abs(sin(uv.x*6.283))+.184*step(.8,fract(uv.y*2.6))+.164*rough;
   }else if(k>7.5&&k<8.5){
    float v=pos.y+rough*.064;
    vec2 grid=vec2(pos.x+pos.z,v)*vec2(.695,2.96);
    grid.x+=floor(grid.y)*.53;
    float joint=max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5));
    c*=.696+.55*noise(floor(grid))-.34*smoothstep(.4,.49,joint)+.31*rough+.24*fine;
    if(v< -5.03)c*=.84;
    if(v< -7.7)c*=.56;
   }
   if(k>10.5&&k<11.5)light=.57+.36*incidence;
   if(blossom)light=.47+.48*incidence;
   float lum=1.-shadow*.41-ao*.21;
   vec3 blue=vec3(.69,.802,1.)*.849+.07*n.y;
   vec3 gold=mix(vec3(.99,.94,.78),vec3(1.21,.719,.43),dawn);
   day=c*(blue+gold*(.19+.48*light)*lum)*(.93-.16*ao);
   day+=c*vec3(.17,.083,.038)*light*(1.-shadow);
   if(blossom){
    day*=1.11;
    day+=dawn*c*vec3(.29,.138,.082)*(.4+.6*incidence);
   }
   day+=lamp*(.28+.295*dawn);
   day*=1.+fine*.047;
   night=c*(vec3(.26,.375,.566)*(.73+.4*light));
   night+=lamp;
   if(blossom&&uv.y>.5)night+=c*vec3(.129,.073,.105);
   if(p.x< -14.||p.y< -13.)night+=c*exp(-abs(pos.y-3.)*.118)*vec3(.491,.198,.048);
 }
 vec3 color=mix(day,night,dusk);
 float haze=travel*smoothstep(20.,108.,dist);
 float bank=fbm(vec2(p.x*.32+t*.037,p.y*.08+pos.y*.41));
 float fog=exp(-max(.0,pos.y)*.442)*smoothstep(27.,65.,dist)*travel*(.74+.82*bank);
 vec3 air=mix(vec3(.875,.804,.792),vec3(.206,.27,.411),dusk);
 color=mix(color,air,.156*haze+.665*fog);
 if(pos.y>0.&&p.y< -12.&&k!=9.){
  color=mix(color,vec3(.221,.295,.393),travel*.133*smoothstep(1.,9.,pos.y));
 }
 if(k>8.5&&k<9.5)color=mix(color,day,.09*dawn);
 color=mix(color,mix(vec3(.225,.37,.482),vec3(.05,.11,.22),dusk),.45*travel*step(0.,pos.y)*exp(-abs(pos.y)*6.));
 if((k>4.5&&k<5.5)||(k>12.5&&k<13.5)){
  float shade=.16+.84*smoothstep(20.,65.,dist)*travel;
  if(k>12.5&&uv.y<.5)color*=vec3(.84,.883,1.07);
  if(k<12.5||uv.y<.5)color=mix(color,color*vec3(.446,.601,.752)+vec3(.073,.064,.125),shade);
  if(k>12.5&&uv.y>.5)color*=vec3(1.034,.983,.957);
 }
 if(k>10.5&&k<11.5)color*=vec3(1.06,.94,.98)*(.83+.23*noise(coord*4.));
 if(p.y< -12.)color=mix(color,vec3(.765,.699,.75),travel*.207*exp(-.063*pos.y));
 if(reflected>.5)color*=vec3(.872,.876,.91);
 if(k<.5&&paint.r>.82&&paint.g<.32)color+=paint*vec3(.42,.219,.108)*(1.-dusk*.45);
 if(p.x< -29.&&p.y< -4.&&pos.y>8.&&k<8.5){
  color*=1.09;
  if(k<.5&&paint.g<.32&&paint.r>.41)color+=vec3(.189,.069,.036)*(1.-dusk*.75);
  if(k>5.5&&k<6.5)color*=vec3(1.08,1.07,1.06);
  if(k>.5&&k<1.5)color+=vec3(.073,.04,.015);
 }
 if(k>1.5&&k<2.5&&(pos.x<49.99||p.y<18.||p.x<1.)){
  vec2 block=vec2((p.x+p.y*.16)*1.3,pos.y*1.72);
  block.x+=floor(block.y)*.471;
  float edge=max(abs(fract(block.x)-.5),abs(fract(block.y)-.5));
  color=vec3(.394,.335,.271)*(.68+.515*noise(floor(block))-.25*smoothstep(.37,.48,edge)+.28*fine)*(1.-.62*dusk);
 }
 if(k>15.5)color=mix(sky(vec3(-v.x,0.,-v.z)),color,smoothstep(.49,.8,travel));
 gl_FragColor=vec4(clamp(color,0.,1.),1.);
}
`
const water=common+`
varying vec3 pos;
uniform sampler2D mirror;
uniform vec2 resolution;
uniform vec4 wake[27];
float foam(vec2 p,int offset,float w){
 vec2 rel=p-wake[offset].xy;
 if(dot(rel,rel)>w*w*211.)return 0.;
 float l=dot(rel,wake[offset].zw);
 float r=abs(dot(rel,vec2(-wake[offset].w,wake[offset].z)));
 float bow=(1.-smoothstep(.0,.21*w,abs(r+.44*max(l,0.)-w*.63)))*(1.-smoothstep(.82*w,1.99*w,abs(l)));
 float closest=900.,d=0.;
 for(int j=0;j<8;j++){
  vec2 q=p-wake[offset+j].xy;
  vec2 seg=wake[offset+j+1].xy-wake[offset+j].xy;
  float a=clamp(dot(q,seg)/max(.0001,dot(seg,seg)),0.,1.);
  vec2 dy=q-a*seg;
  float ds=dot(dy,dy);
  if(ds<closest){closest=ds;d=float(j)+a;}
 }
 float s=sqrt(closest)/w;
 float wakeWidth=.52+.32*d;
 float central=(1.-smoothstep(.17,.79+.2*d,s))*.41;
 float lateral=exp(-9.*abs(s-wakeWidth))+.5*exp(-15.*abs(s-wakeWidth*.75))+.34*exp(-21.*abs(s-wakeWidth-.27));
 float e=1.-smoothstep(3.9,8.,d);
 return bow*.64+smoothstep(.001,.45,d)*(central+lateral+.17*exp(-3.*abs(s-wakeWidth)))*e;
}
void main(){
 vec2 p=local(pos.xz);
 vec3 v=normalize(cameraPosition-pos);
 float distanceToEye=length(cameraPosition-pos);
 float low=1.-clamp(v.y,0.,1.);
 vec2 s=gl_FragCoord.xy/resolution;

 vec2 wind=p*vec2(2.,13.);
 float band=fbm(wind*vec2(.24,.19)+vec2(t*.14,-t*.58))-.5;
 float grain=noise(wind*.66+vec2(-.27*t,t*1.19)+band*1.95)-.5;
 float fine=noise(wind*vec2(1.42,2.06)+vec2(t*.43,-t*2.21)+grain*1.68)-.5;
 float shine=noise(p*vec2(6.,31.)+vec2(-t*1.03,t*1.81))-.5;
 float moving=band*.96+grain*.42+fine*.223;
 vec2 wiggle=vec2(.0053*(grain+band)+.003*fine,(.021*band+.016*grain+.012*fine+.006*shine));
 wiggle*=mix(.49,1.,low);
 vec2 uv=clamp(s+wiggle,vec2(.001),vec2(.999));
 vec3 refl=texture2D(mirror,uv).rgb;
 float feather=.001+abs(fine)*.003;
 refl=refl*.6+.2*texture2D(mirror,uv+vec2(.0004,feather)).rgb+.2*texture2D(mirror,uv-vec2(.0004,feather)).rgb;
 float shore=min(p.x+20.7-.128*p.y-1.47*sin(p.y*.29)-.84*sin(p.y*.49)+2.52*cos((p.y+4.)*.097),p.y+17.7-1.93*sin(.18*p.x-1.4));
 if(p.y>41.)shore=p.x+14.719672844-12.1*smoothstep(41.,64.,p.y);
 shore=min(shore,48.-6.*cos(.11*p.y)+2.*sin(.61*p.y)+15.*smoothstep(3.,21.,p.y)-p.x);
 float rim=50.-max(abs(pos.x),abs(pos.z));
 float shoal=1.-smoothstep(.2,6.,min(shore,rim)+moving*1.24);
 vec3 deep=mix(vec3(.029,.355,.574),vec3(.018,.127,.23),dusk);
 vec3 shallows=mix(vec3(.118,.712,.743),vec3(.065,.33,.397),dusk);
 vec3 water=mix(deep,shallows,shoal*.87);
 water+=moving*.091+.036*grain;
 vec3 color=mix(water,refl,clamp(.226+.382*pow(low,1.8)+.306*travel-.14*shoal+(.228+.296*refl.r)*(1.-travel),.08,.975));
 color+=vec3(.002,.04,.07)*(1.-travel)*(1.-dusk);
 color+=vec3(.18,.32,.384)*smoothstep(.1,.63,moving)*(.62-.38*travel);
 color+=vec3(.59,.75,.89)*smoothstep(.371,.673,moving+shine*.133)*(.63-.46*travel);
 float sun=exp(-6.4*abs(local(-v.xz).x+.53))*morning;
 color+=vec3(1.,.562,.22)*sun*(.021+.24*pow(max(0.,.48+moving),6.));
 float trail=foam(p,0,.67)+foam(p,9,1.52)+foam(p,18,.67);
 float spindrift=clamp(.65+grain*.61+shine*.49+fine*.49,.04,1.);
 color=mix(color,mix(vec3(.953,1.,1.),vec3(.398,.685,.86),dusk),min(1.,trail*spindrift*(4.95-2.79*travel)));
 float mist=travel*smoothstep(27.,59.,distanceToEye)*(.121+.56*fbm(p*vec2(.24,.13)+vec2(.068*t,0.)));
 color=mix(color,vec3(.89,.782,.787),mist);
 float flicker=noise(vec2(p.x*8.,p.y*116.)+vec2(.41*t,t*2.));
 color+=.34*vec3(.813,.856,.894)*smoothstep(.46,.595,grain+band)*smoothstep(.5,.98,flicker);
 float sheen=exp(-abs(s.y-.392)*3.)*exp(-4.4*abs(local(-v.xz).x+.51));
 color+=vec3(.43,.203,.067)*travel*sheen*(1.+smoothstep(.04,.31,moving))*(.65+.48*shine);
 color*=1.-.405*travel*smoothstep(.198,.503,abs(s.y-.5));
 color+=vec3(.63,.83,1.)*pow(max(.0,grain+band-.14),3.)*.32;
 color+=vec3(.071,.162,.193)*shoal*(1.-travel)*(1.-dusk)*.514;
 color+=vec3(.12,.114,.113)*(1.-travel)*(1.-dusk)*max(0.,moving);
 gl_FragColor=vec4(color,1.);
}
`
const horizon=common+`
varying vec3 ray;
uniform float openSky;
void main(){
 vec3 d=normalize(ray);
 if(reflected>.5)d.y=-d.y;
 if(d.y<-.001&&reflected<.5){
   float fog=exp(d.y*79.);
   gl_FragColor=vec4(mix(vec3(.966,.87,.799),sky(vec3(d.x,0.,d.z)),fog),openSky);
 }else gl_FragColor=vec4(sky(d),reflected>.5?1.:openSky);
}
`
export function alpine(lamp,peak,ridge,grove,ranges){
 const uniforms={...lamp.uniforms,peak:{value:peak},ridge:{value:ridge},morning:{value:0},openSky:{value:0},wake:{value:null}}
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment})
 const fleet=flotilla(material)
 uniforms.wake.value=fleet.wakes
 const surface=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:water}))
 surface.rotation.x=-Math.PI/2
 surface.position.y=.041
 const far=new T.Mesh(ranges,material)
 const skybox=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthWrite:false,depthTest:true,transparent:true,
  vertexShader:`varying vec3 ray;
   void main(){
    vec4 v=inverse(projectionMatrix)*vec4(position.xy,.8,1.);
    ray=vec3(vec4(v.xyz,0.)*viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
   }`,fragmentShader:horizon
 }))
 skybox.frustumCulled=false
 skybox.renderOrder=-1000
 const group=new T.Group()
 group.add(fleet.root,new T.Mesh(grove,material),surface,far,skybox,drift(material))
 function advance(t,dive,morning){
  fleet.update(t)
  lamp.uniforms.t.value=t
  for(const k of ['sunMap','roofMap','sunMatrix','roofMatrix'])uniforms[k]=lamp.uniforms[k]
  uniforms.morning.value=morning
  uniforms.openSky.value=T.MathUtils.smoothstep(dive,.28,.63)
  far.visible=dive>.595
 }
 function reflect(stage,camera){
  surface.visible=false
  lamp.reflect(stage,camera)
  surface.visible=true
 }
 return {material,group,advance,reflect}
}
