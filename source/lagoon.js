import * as T from 'three'
import {shop,iso} from './miniature.js'
import {marine} from './marine.js'
import {garden} from './coral.js'

const waves=`
uniform float seconds,wet,dusk,travel,opening;
uniform sampler2D grain;
float hash(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 p){return .56*hash(p)+.286*hash(p*2.32)+.154*hash(p*5.66);}
vec2 sf(vec3 p){return vec2(p.x-p.z,p.x+p.z)*.70710678;}
float wave(vec2 q){
 return .063*sin(dot(q,vec2(.45,1.18))+seconds*1.54)+.041*sin(dot(q,vec2(-.82,.41))-seconds*1.37)+.016*sin(q.x*2.8+q.y*1.43+seconds*2.1);
}
vec3 sea(vec3 d){
 float elevation=smoothstep(-.56,.42,d.y);
 float glance=pow(max(.0,dot(d,normalize(vec3(.206,.402,-1.)))),6.);
 return mix(vec3(.003,.178,.265),vec3(.004,.475,.691),elevation)+vec3(.036,.203,.171)*glance;
}
float caustic(vec2 p){
 vec2 q=p*1.45;
 float a=seconds*.62;
 vec2 r=q+vec2(.45*sin(q.y*1.86+a)+.23*cos(q.x*2.18-a),.35*cos(q.x*2.36-a*.85)+.26*sin(q.y*1.69+a));
 vec2 s=sin(r*3.2+vec2(1.07,-.83)*a);
 float c=abs(s.x+s.y+.57*sin((r.x-r.y)*2.54+a*.42));
 float v=abs(sin(dot(r,vec2(2.25,3.24))+a)+.88*cos(r.x*4.3-a*.87));
 return pow(1.-smoothstep(.01,.45,c),2.)*.68+pow(1.-smoothstep(.0,.36,v),2.)*.42;
}
float rays(vec3 d){
 float u=(d.x-.224)/max(.144,.91-d.y);
 float q=fbm(vec2(u*19.-seconds*.22,d.y*.69+seconds*.06));
 float r=hash(vec2(u*67.+seconds*.143,d.y*.725+seconds*.087));
 return smoothstep(.23,.89,q*.7+r*.34)*(.64+.36*sin(u*13.-seconds*.46))*(.34+smoothstep(-.52,.55,d.y));
}
`
const vertex=waves+`
attribute vec3 detail;
#if defined(TURTLE) || defined(FISH)
 attribute vec3 pulse;
#else
 attribute vec3 dye;
#endif
varying vec3 pos,N,local,paint,uvk;
void main(){
 vec3 p=position,n=normal;
 local=p;uvk=detail;
 #ifdef TURTLE
  float k=detail.x;
  float f=pulse.x;
  paint=pulse;
  if(k==33.||k==34.){
   float side=sign(position.z);
   float front=step(33.5,k);
   float w=smoothstep(.48,2.63,abs(position.z));
   float phase=f-.69*w;
   float swing=.422*sin(phase)+.109*sin(2.*phase+.61);
   float a=mix(swing-.05,.147*sin(f-1.52)-.053,front)*side;
   mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));
   vec2 origin=vec2(-.083,side*.56);
   p.yz=r*(p.yz-origin)+origin;n.yz=r*n.yz;
   p.x+=(.318*cos(f-.34)-.16)*w;
   p.y+=.13*w*cos(phase*1.23);
  }else if(k>=32.&&k!=38.){
   float stretch=smoothstep(1.17,1.72,p.x);
   p.y+=stretch*.038*sin(f+.51);
   p.z+=stretch*.073*cos(f*.41);
  }
 #elif defined(FISH)
  float flap=sin(pulse.x+p.x*2.91);
  p.z+=.263*flap*pow(max(0.,.72-p.x),1.42);
  if(detail.x==43.)p.z+=.092*sign(p.z)*flap*detail.z;
  paint=pulse;
 #else
  paint=dye;
 #endif
 mat4 transform=modelMatrix;
 #ifdef USE_INSTANCING
  transform=transform*instanceMatrix;
 #endif
 pos=(transform*vec4(p,1.)).xyz;
 N=mat3(transform)*n;
 #if !defined(TURTLE) && !defined(FISH)
  vec2 q=sf(pos);
  if(detail.x<8.&&q.y>12.&&q.y<43.&&pos.y>=.01&&pos.y<6.){
   vec2 hull=vec2(-15.,32.);
   if(length(q-hull)<7.35)pos.y+=wave(hull)+.016*sin(seconds*1.5)*(q.x+15.);
   else if(length(q-vec2(7.,16.5))<3.3)pos.y+=wave(vec2(7.,16.5));
   else if(length(q-vec2(18.,23.))<3.3)pos.y+=wave(vec2(18.,23.));
   else if(length(q-vec2(-25.,24.5))<3.3)pos.y+=wave(vec2(-25.,24.5));
   else if(pos.y<.08)pos.y+=wave(q);
  }
  if(detail.x==10.&&pos.y>-.1)pos.y=wave(q);
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`

const skin=`
vec2 cells(vec2 p){
 vec2 tile=floor(p),f=fract(p);
 vec2 d=vec2(8.);
 for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){
  vec2 b=vec2(i,j);
  vec2 o=vec2(hash((tile+b)*3.15),hash((tile+b)*6.3+19.));
  vec2 delta=b+o*.66+.17-f;
  float v=dot(delta,delta);
  if(v<d.x)d=vec2(v,d.x);
  else d.y=min(d.y,v);
 }
 return sqrt(d);
}
vec3 carapace(vec3 p,vec3 uvk,float fine,vec2 paintSeed){
 vec2 e=vec2((p.x+.066)/1.5,p.z/(1.04+.089*p.x));
 float r=length(e);
 float a=atan(e.y,e.x);
 float mid=abs(e.y)+max(.0,abs(e.x)-.44)*.43;
 float z=abs(e.y);
 float split=abs(mid-.282-.066*cos(e.x*15.3));
 float rib=abs(fract((e.x+.048)*2.47+mix(.49,.03,step(.279,mid))+.16*cos(z*7.))-.5);
 float seam=min(.68*rib,split);
 if(r>.846)seam=.29*abs(fract(a*3.82)-.5);
 seam=min(seam,abs(r-.846));
 float grainA=fbm(vec2(a*8.4,r*18.6)+paintSeed);
 float striae=fbm(vec2(a*60.+2.*sin(14.*r+a*4.),r*6.4)+paintSeed);
 float curl=fbm(e*14.+grainA*.95);
 float ring=cos(326.*seam+5.6*curl-.44*striae);
 seam+=.004*(curl-.5)+.002*fine;
 float grainB=fbm(e*8.+1.93*grainA);
 float grainC=hash(vec2(a*163.,r*13.));
 float bars=.5+.5*cos(a*79.+grainB*12.+sin(r*10.)*4.);
 vec3 shell=mix(vec3(.146,.082,.033),vec3(.831,.486,.137),smoothstep(.36,.712,.57*grainB+.199*grainC+.14*bars+.14*grainA));
 shell*=.684+.29*grainA+.113*bars+.162*striae+.078*ring;
 shell=mix(shell,vec3(.93,.666,.23),smoothstep(.6,.827,striae+grainA*.11)*.5);
 shell*=1.-.412*smoothstep(.0,.023,seam)*(1.-smoothstep(.023,.039,seam));
 float rim=1.-smoothstep(.0,.021,seam+.005*fine);
 shell=mix(shell,vec3(.994,.794,.401),rim*.68+.28*smoothstep(.88,.984,r));
 shell+=.075*sin(305.*seam)*(1.-smoothstep(.0,.09,seam));
 return shell;
}
vec3 turtleColour(vec3 p,vec3 n,vec3 k,float fine,float pattern){
 if(k.x==30.)return carapace(p,k,fine,vec2(pattern*11.17,-pattern*14.63));
 if(k.x==31.||k.x==38.)return mix(vec3(.61,.575,.264),vec3(1.,.892,.53),.49+fine*.53+.26*sin(p.x*21.+p.z*4.));
 if(k.x==36.)return vec3(.599,.362,.112);
 if(k.x==37.)return vec3(.019,.033,.021);
 if(k.x==39.)return vec3(1.);
 float fin=step(32.5,k.x)*(1.-step(34.5,k.x));
 vec2 st=mix(vec2(p.x,p.y+.37*abs(p.z)),vec2(p.x,p.z),fin);
 if(k.x==35.)st=vec2(p.x,p.y-.46*abs(p.z));
 st*=mix(12.,8.4,fin);
 st+=vec2(2.28,1.67)*pattern;
 vec2 d=cells(st+fbm(st*1.41)*.35);
 float mottled=fbm(st*.74+fbm(st*2.1)*.412);
 float edge=1.-smoothstep(.019,.119,d.y-d.x+.037*fine);
 float light=mix(smoothstep(.13,.24,.219-p.y),.25*(1.-n.y),fin);
 vec3 skin=mix(vec3(.09,.115,.063),vec3(.44,.454,.224),.28+.45*d.x+fine*.22);
 skin=mix(skin,vec3(.824,.749,.456),light*.67);
 skin=mix(skin,vec3(.159,.093,.037),smoothstep(.4,.72,mottled)*.83);
 skin+=vec3(.25,.185,.094)*smoothstep(.72,.89,mottled+.16*fine);
 skin=mix(skin,vec3(.978,.875,.644),edge*(.735+.27*mottled));
 if(k.x==35.||k.x==32.){
  float cream=1.-smoothstep(-.064,.054,p.y-.139*clamp((p.x-1.69)*1.86,0.,1.)+.028*mottled);
  skin=mix(skin,vec3(.932,.871,.654)*(.826+.23*mottled),cream*.85);
  if(k.x==35.){
   float nose=smoothstep(2.19,2.34,p.x);
   skin=mix(skin,vec3(.726,.599,.369),nose*.62);
   skin*=1.-.31*(1.-smoothstep(.088,.121,length(p.xy-vec2(2.083,.237))));
  }
 }
 skin*=.88+.22*fbm(4.*st)+.13*fine;
 return skin;
}
vec3 fishColour(vec3 p,float k,float id){
 float q=p.y+.23*p.x;
 vec3 ink=vec3(.024,.046,.113),gold=vec3(1.,.829,.036),paper=vec3(.996,.965,.792);
 vec3 c=gold;
 if(id==1.)c=k==41.?gold:mix(vec3(.087,.213,.713),vec3(.056,.579,.988),.57+p.y);
 if(id==2.)c=mix(vec3(.251,.538,.617),paper,.58-p.y);
 if(id==3.)c=q>.413||k==41.?gold:(abs(p.x-.485+p.y*.31)<.127||abs(p.x+.135+p.y*.46)<.174?ink:paper);
 if(id==4.)c=abs(cos(p.x*6.32-q*.68))>.876?paper:vec3(1.,.298,.01);
 if(id==1.&&abs(p.y-.149-.164*sin(p.x*2.6))<.079)c=ink;
 if(k==43.)c*=.79;
 if(k==40.&&length(p.xy-vec2(.576,.084))<.069)c=ink;
 return c;
}`

const fragment=waves+skin+`
varying vec3 pos,N,local,paint,uvk;
uniform sampler2D sunMap,roofMap;
uniform mat4 sunMatrix,roofMatrix;
uniform vec3 sun,swimmers[3];
float occlusion(vec3 p,mat4 m,sampler2D tex,float r,float bias){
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
 vec3 n=dot(N,N)>.000001?normalize(N):vec3(.0,1.,.0),v=normalize(cameraPosition-pos);
 if(dot(n,v)<.0)n=-n;
 vec2 q=sf(pos),p=pos.xz+pos.y*vec2(.47,.36);
 vec3 dir=vec3(sf(-v).x,-v.y,sf(-v).y);
 float depth=max(0.,-pos.y),dist=length(cameraPosition-pos);
 float fine=hash(p*99.)-.5;
 float rough=fbm(p*8.24)-.5;
 vec3 c=paint;
 if(k==11.){
  float stone=fbm(pos.xz*.41+vec2(depth*1.26,0.));
  vec3 strata=mix(vec3(.245,.212,.178),vec3(.547,.415,.292),stone+.104*rough);
  strata*=.88+.11*cos(depth*2.2+stone*.63);
  gl_FragColor=vec4(strata*(1.-.682*dusk),1.);
  return;
 }
 if(k==10.){
  if(wet>.45)discard;
  vec2 m=vec2(pos.x+pos.z,depth);
  float glints=caustic(m*vec2(.67,.5));
  c=mix(vec3(.026,.635,.69),vec3(.005,.203,.279),smoothstep(0.,8.7,depth));
  c+=vec3(.165,.35,.35)*glints*(1.-.083*depth);
  c+=.054*rough+.065*fbm(m*.82);
  if(depth>7.75+.33*rough)c=vec3(.476,.399,.265)*(.73+.119*fine+.26*rough);
  gl_FragColor=vec4(c*(1.-.77*dusk),1.);
  return;
 }
 if(k==8.){
  gl_FragColor=vec4(c*(.76+.18*rough)*(1.-.71*dusk),1.);
  return;
 }
 float shadow=0.,ao=0.;
 #if !defined(TURTLE) && !defined(FISH)
  shadow=occlusion(pos+n*.091,sunMatrix,sunMap,.00057,.00065);
  ao=occlusion(pos+n*.066,roofMatrix,roofMap,.00217,.00112);
 #endif
 if(k<8.||k==25.){
  float key=max(0.,dot(n,sun))*(1.-shadow);
  vec3 base=vec3(.48,.582,.66)*(.724+.24*n.y)+vec3(.792,.601,.429)*key;
  if(k==25.||k==5.)c*=1.12+rough*.536+fine*.35;
  else if(k==4.)c*=.83+.31*hash(vec2(uvk.y*4.,uvk.z*28.));
  else if(k==3.)c*=.79+.36*pow(.5+.5*cos(uvk.y*27.),.57);
  else c*=1.084+fine*.12+rough*.29;
  c*=mix(base,vec3(.254,.377,.626)*(.67+.62*key),dusk)*(1.-.36*ao);
  if(k==1.)c=paint*mix(vec3(1.15,1.04,.886),vec3(1.47,.881,.417),dusk);
  c=mix(c,vec3(.686,.875,.962),smoothstep(21.,107.,dist)*.49*travel);
  c=mix(c,sea(dir)+vec3(.244,.426,.393)*rays(dir),wet);
  gl_FragColor=vec4(c,1.);
  return;
 }
 vec3 key=normalize(vec3(-.27,.93,-.51));
 float sunlit=clamp(dot(n,key),.0,1.);
 float net=caustic(pos.xz-pos.y*key.xz+.054*rough);
 float bump=fbm(p*1.16);
 #ifdef TURTLE
   c=turtleColour(local,n,uvk,fine,paint.z);
   c*=1.02+fine*.185+rough*.068;
 #elif defined(FISH)
   c=fishColour(local,k,paint.y);
   c*=1.86;
 #else
  if(k==9.){
   float sand=.5+.5*cos(q.y*14.+3.*bump+q.x*1.96+sin(q.x*.94)*2.);
   c*=.92+.134*sand+.123*rough+.112*fine;
  }else{
   float pit=fbm(p*42.);
   if(k==20.)c=mix(c,vec3(.233,.382,.231),bump*.87);
   if(k==21.||k==22.||k==24.)c*=.662+.732*pit+.26*fine;
   if(k==23.)c*=.88+.372*cos(pit*19.+4.*sin(q.y*23.));
   if(k==21.||k==24.)c*=vec3(1.37,1.114,1.21);
   if(k==22.)c*=.82+.362*hash(p*101.);
   c*=.97+.348*rough+.23*fine+.162*bump;
  }
  for(int j=0;j<3;j++){
   vec3 diff=pos-swimmers[j];
   shadow=max(shadow,.77*(1.-smoothstep(.44,2.1,length(diff.xz-diff.y*key.xz))));
  }
 #endif
 float light=(.21+.79*sunlit)*(1.-.863*shadow);
 vec3 ambient=vec3(.239,.344,.427)*(.92+n.y*.114);
 vec3 direct=vec3(.983,.884,.672)*(.827+1.114*net)*light;
 vec3 lit=c*(ambient+direct)*(1.-.48*ao);
 #ifdef TURTLE
  float shine=pow(max(.0,dot(reflect(-v,n),key)),22.);
  lit*=vec3(1.66,1.24,1.08);
  lit+=vec3(1.,.954,.719)*(.73*shine+1.02*net*light);
  lit+=vec3(.763,.964,.911)*.411*pow(1.-clamp(dot(n,v),0.,1.),3.);
  if(k==37.)lit=c+vec3(.11,.17,.173)*smoothstep(.243,.313,local.y);
  if(k==30.)lit+=vec3(.21,.236,.135)*pow(max(.0,n.y),3.)*max(.0,net);
  if(k==33.||k==34.)lit+=vec3(.23,.185,.094)*smoothstep(.48,2.52,abs(local.z))*light;
  if(k==31.||k==38.)lit*=vec3(1.18,1.11,.93);
  if(k==39.)lit=vec3(1.);
 #endif
 #ifdef FISH
  lit+=vec3(.08,.08,.047)+vec3(.202,.325,.315)*pow(max(0.,dot(reflect(-v,n),key)),8.);
 #endif
 #if !defined(TURTLE) && !defined(FISH)
  float tide=smoothstep(17.,41.,q.y)*.65;
  lit*=vec3(1.05,1.01,.98)+tide*vec3(.21,.114,.087);
  float skylight=.73+.54*bump+.21*rough;
  lit+=c*vec3(.128,.301,.28)*skylight;
  lit+=vec3(.128,.554,.495)*net*skylight*(1.-shadow*.65);
  if(k>=21.){
   float polyps=hash(p*58.+rough);
   float scatter=smoothstep(.61,.922,polyps);
   float rim=pow(1.-clamp(dot(n,v),.0,1.),2.);
   lit+=c*vec3(.176,.061,.013)*skylight;
   lit+=vec3(.91,.821,.631)*(.432*scatter+.244*rim)*(.41+.67*sunlit);
   if(k==24.)lit+=vec3(.52,.352,.186);
  }
 #endif
 vec3 beer=exp(-vec3(.092,.034,.018)*depth);
 vec3 shallow=lit*beer+vec3(.0,.163,.232)*(1.-exp(-depth*.338));
 vec3 scatter=sea(dir);
 float optical=max(0.,dist-2.1);
 vec3 water=mix(scatter,lit,exp(-vec3(.116,.069,.057)*optical));
 water+=vec3(.31,.592,.57)*rays(dir)*(1.-exp(-optical*.089))*.68;
 float brightness=pow(max(.0,dot(dir,normalize(vec3(.198,.308,-1.)))),19.);
 water+=vec3(.2,.281,.161)*brightness*rays(dir)*smoothstep(4.,15.,dist);
 c=mix(shallow,water,wet);
 gl_FragColor=vec4(c*(1.-.711*dusk),1.);
}`

const surface=waves+`
varying vec3 pos;
uniform vec3 swimmers[3];
void main(){
 vec2 q=sf(pos);
 vec3 eye=normalize(cameraPosition-pos);
 float dist=length(cameraPosition-pos);
 vec3 d=vec3(sf(-eye).x,-eye.y,sf(-eye).y);
 vec2 p=q*vec2(1.49,3.1);
 float t=seconds*.72;
 float f=fbm(p*.64+vec2(t*.23,-t*.34));
 float r=fbm(p*1.18+f*1.03+vec2(t,-t));
 float s=fbm(p*1.27-r+vec2(-t,.61*t));
 float crest=caustic(q*1.72+f*.3);
 vec3 n=normalize(vec3((s-.5)*.66,1.,(r-.5)*.753));
 vec3 reflectDir=reflect(d,n);
 float glint=pow(max(0.,dot(reflectDir,normalize(vec3(.37,.59,-.91)))),82.);
 float grazing=pow(1.-abs(dot(n,d)),3.);
 vec3 air=mix(vec3(.009,.56,.64),vec3(.003,.276,.453),smoothstep(10.,48.,q.y));
 air+=vec3(.02,.118,.141)*(.6+f*1.4);
 air=mix(air,vec3(.42,.817,.965),.54*grazing+.067);
 air+=vec3(.843,.993,1.)*(glint*1.235+crest*.14+smoothstep(.723,.914,r)*.754);
 float alpha=.39+.49*grazing+.36*glint+.17*crest;
 for(int i=0;i<3;i++)alpha-=.225*(1.-smoothstep(1.,3.4,length(swimmers[i].xz-pos.xz)));
 float foam=(1.-smoothstep(.0,.23,abs(wave(q)-.057)))*smoothstep(.78,.94,f*.26+r*.74);
 air+=foam;
 float window=pow(max(0.,dot(d,normalize(vec3(.24,.385,-1.)))),13.);
 float under=clamp(.33+1.34*(r+s-1.)+crest*.11+.109*glint,.0,1.);
 vec3 below=mix(vec3(.005,.112,.197),vec3(.046,.531,.58),under);
 float beams=pow(max(0.,dot(d,normalize(vec3(.185,.349,-1.)))),48.);
 below+=vec3(.681,.765,.495)*window*(under+crest*.192);
 below+=vec3(.95,.819,.46)*beams*(under+smoothstep(.607,.816,r)*1.23)*1.58;
 below+=vec3(.705,.865,.644)*smoothstep(.765,.966,r+crest*.08);
 below=mix(below,sea(d),smoothstep(12.,36.,dist));
 below+=vec3(.263,.46,.394)*rays(d);
 float side=smoothstep(-.24,.21,-cameraPosition.y);
 gl_FragColor=vec4(mix(air,below,side)*(1.-dusk*.668),clamp(mix(alpha,1.,side),.0,1.)*smoothstep(.152,.619,dist));
}`

function plankton(uniforms){
 const {ran}=shop(8881),data=[],g=new T.BufferGeometry()
 for(let i=0;i<3700;i++)data.push(ran()*36-12,-ran()*8.7,ran()*31+22)
 for(let i=0;i<324;i++)data.push(4.6+ran()*3.54,ran()*2.7,53.3+ran()*3.1)
 g.setAttribute('position',new T.Float32BufferAttribute(data,3))
 const points=new T.Points(g,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`uniform float seconds,wet,travel,burst;
   uniform vec2 resolution;
   varying float alpha,bubble;
   void main(){
    vec3 p=position;
    bubble=step(0.,p.y);
    float phase=fract(p.x*37.87);
    if(bubble>.5){
     p.y=-mod(-p.y+3.-seconds*(1.92+phase),3.);
     p.x+=.26*sin(p.y*3.+phase*6.);
     alpha=burst*(.44+.29*phase);
    }else{
     p.y=-mod(-p.y+9.-seconds*(.071+.052*phase),9.);
     p.x+=.52*sin(seconds*.55+p.z+phase);
     alpha=wet*.43*phase;
    }
    vec4 mv=modelViewMatrix*vec4((p.z+p.x)*.7071,p.y,(p.z-p.x)*.7071,1.);
    gl_Position=projectionMatrix*mv;
    float depth=-mv.z;
    alpha*=smoothstep(.16,1.15,depth)*(1.-smoothstep(12.,25.,depth));
    gl_PointSize=clamp(resolution.y*projectionMatrix[1][1]*mix(.007,.037*phase,bubble)*(.31+phase)/max(.35,depth),1.,mix(5.,49.,bubble));
   }`,
  fragmentShader:`varying float alpha,bubble;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float r=length(p);
    float bead=.112+.51*smoothstep(.3,.48,r)+.79*(1.-smoothstep(.03,.14,length(p+vec2(.12,.29))));
    gl_FragColor=vec4(.799,.986,1.,alpha*mix(1.,bead,bubble)*(1.-smoothstep(.41,.5,r)));
   }`
 }))
 points.frustumCulled=false
 points.renderOrder=3
 return points
}

export function lagoon(lamp,m){
 const uniforms={...lamp.uniforms,seconds:{value:0},wet:{value:0},opening:{value:0},burst:{value:0},swimmers:{value:[new T.Vector3(),new T.Vector3(),new T.Vector3()]}}
 const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})
 const reef=garden(m,material)
 const life=marine(uniforms,vertex,fragment)
 const surfaceMesh=new T.Mesh(new T.PlaneGeometry(100,100,172,172),new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
  vertexShader:waves+`varying vec3 pos;
   void main(){
    pos=vec3(position.x,0.,-position.y);
    pos.y=wave(sf(pos));
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
   }`,fragmentShader:surface
 }))
 surfaceMesh.renderOrder=1
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 ray;
   void main(){
    vec4 v=inverse(projectionMatrix)*vec4(position.xy,.8,1.);
    ray=vec3(vec4(v.xyz,0.)*viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
   }`,
  fragmentShader:waves+`varying vec3 ray;
   void main(){
    vec3 d=normalize(ray);d=vec3(sf(d).x,d.y,sf(d).y);
    vec3 sky=mix(vec3(.766,.922,.949),vec3(.098,.554,.833),smoothstep(.01,.366,d.y));
    float cloud=fbm(d.xz/max(.05,d.y)*1.51+seconds*.006);
    sky=mix(sky,vec3(1.,.991,.915),smoothstep(.58,.82,cloud)*.833);
    if(d.y<.0)sky=vec3(.026,.597,.673);
    vec3 abyss=sea(d)+vec3(.244,.426,.393)*rays(d);
    gl_FragColor=vec4(mix(sky,abyss,wet),opening);
   }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-500
 const group=new T.Group()
 group.add(sky,life.group,surfaceMesh,plankton(uniforms))
 const optics=new T.Vector3()
 function advance(t,dive,eye){
  for(const k of ['sunMap','roofMap','sunMatrix','roofMatrix'])uniforms[k]=lamp.uniforms[k]
  uniforms.seconds.value=t
  uniforms.opening.value=T.MathUtils.smoothstep(dive,.362,.625)
  const wet=uniforms.wet.value=T.MathUtils.smoothstep(-eye.y,-.24,.25)
  uniforms.burst.value=T.MathUtils.smoothstep(-eye.y,-.62,.19)*(1-T.MathUtils.smoothstep(-eye.y,1.67,3.87))
  optics.set(wet,eye.y,t)
  life.advance(t,dive)
 }
 return {material,garden:reef,group,advance,life,optics}
}
