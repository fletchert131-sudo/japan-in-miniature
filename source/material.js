import * as T from 'three'

const vertexShader=`
attribute vec3 dye,detail;
uniform float reflected;
varying vec3 pos,N,paint,uvk;
void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;paint=dye;uvk=detail;
 vec3 p=pos;
 if(reflected>.5)p.y=.082-p.y;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragmentShader=`
varying vec3 pos,N,paint,uvk;
uniform sampler2D sunMap,roofMap,grain,street,canopy,walkers,machiya,mirror;
uniform vec2 resolution;
uniform float reflected;
uniform mat4 sunMatrix,roofMatrix;
uniform vec3 sun;
uniform float dusk,t,travel,city;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){return texture2D(grain,p/256.).r;}
float ridges(vec2 p){
 return noise(p)*.55+noise(p*2.302)*.32+noise(p*5.839)*.13;
}
float shadow(vec3 p,mat4 m,sampler2D map,float bias,float r){
 vec3 loc=(m*vec4(p,1.)).xyz*.5+.5;
 vec2 d=vec2(r,0.);
 float s=0.;
 for(int i=0;i<8;i++){
  float delta=loc.z-bias-texture2D(map,loc.xy+d).r;
  s+=smoothstep(.0,bias,delta);
  d=mat2(-.737,.676,-.676,-.737)*d*1.22;
 }
 return s*.125;
}
void main(){
 #ifdef TRAIN
 if(abs(pos.z)>49.77)discard;
 #endif
 vec3 n=normalize(N),v=normalize(cameraPosition-pos);
 if(dot(n,v)<0.)n=-n;
 float k=uvk.x;
 vec2 uv=uvk.yz;
 vec2 plane=pos.xz+pos.y*vec2(.405,.917);
 if(reflected>.5&&pos.y<.14)discard;
 vec4 leaf=vec4(1.);
 if(k>12.5){
   if(k<13.5)leaf=texture2D(canopy,uv);
   else leaf=texture2D(walkers,uv);
   if(leaf.a<.47)discard;
 }
 if(reflected>.5){
   vec3 ref=paint*.28;
   if(k>13.5)ref=leaf.rgb*.13;
   else if(k>12.5)ref=leaf.rgb*.32;
   else if(k>11.5)ref=texture2D(machiya,uv*.309+vec2(.012)).rgb;
   else if(k>10.5)ref=texture2D(machiya,uv).rgb*paint;
   else if(k>6.5&&k<7.5)ref=texture2D(street,uv).rgb;
   else if(k>.5&&k<1.5)ref=paint*1.37;
   gl_FragColor=vec4(ref,1.);
   return;
 }
 float sunMask=shadow(pos+n*.06,sunMatrix,sunMap,.00048,.00043);
 float ao=shadow(pos,roofMatrix,roofMap,.0012,.0038);
 vec3 c=paint,glow=vec3(0);
 float rough=noise(plane*7.)-.5;
 float grit=hash(floor(plane*34.))-.5;
 float gain=1.;
 float light=max(0.,dot(n,sun));
 if(city>.5 && k<.1&&pos.y>-.08&&pos.y<.14)c+=vec3(.08,.067,.04)*noise(plane*1.38);
 if(k>.5&&k<1.5){
  glow=paint*1.19+vec3(.14,.059,.0);
  gain=1.12;
 }else if(k>1.5&&k<2.5){
  vec2 q=vec2(pos.x-pos.z,pos.x+pos.z)*vec2(.27,1.85);
  float f=ridges(q+vec2(t*.21,t*.74)),g=ridges(q*.74-vec2(t*.4,t*.76));
  float wave=f+g-1.;
  float spark=smoothstep(.21,.44,wave);
  float rim=pow(1.-max(0.,v.y),3.);
  c*=1.+wave*.25;
  c+=vec3(.46,.65,.76)*(.16*rim+spark*.63);
  glow=vec3(.13,.39,.66)*(spark+.06);
 }else if(k>2.5&&k<3.5){
  vec2 tile=uv/vec2(1.01,1.75);
  vec2 cell=fract(tile);
  float pane=hash(floor(tile)+floor(pos.xz*.033));
  vec2 edge=abs(cell-.5);
  float glass=1.-smoothstep(.37,.435,max(edge.x,edge.y*1.36));
  vec3 window=mix(vec3(.092,.142,.192),vec3(.57,.72,.82),pane*.54+max(.0,pos.y)*.009);
  window+=.15*step(.75,cell.y);
  window+=.15*step(.82,cell.x);
  if(pane>.814)window=mix(window,vec3(.94,.86,.7),.61);
  c=mix(c,window,glass);
  float strip=step(.93,cell.y)+.5*step(.957,cell.x);
  c*=.97+.15*strip;
  glow=mix(vec3(1.,.612,.212),vec3(.65,.786,1.),step(.86,pane))*glass*smoothstep(.26,.56,pane)*(.395+.56*pane)*(.78+.24*hash(floor(tile.yx*vec2(1.,.3))));
 }else if(k>3.5&&k<4.5){
  vec2 q=uv*vec2(1.1,2.3);
  q.x+=.47*floor(q.y);
  vec2 e=abs(fract(q)-.5);
  c*=.8+.37*hash(floor(q))-.2*smoothstep(.406,.492,max(e.x,e.y))+.23*rough;
 }else if(k>4.5&&k<5.5){
  c*=.82+.37*noise(plane*2.4)+rough*.33+grit*.16;
  light=.19+.81*light;
 }else if(k>5.5&&k<6.5){
  c*=.7+.27*abs(sin((pos.x-pos.z)*9.))+.11*step(.6,fract((pos.x+pos.z)*1.9));
 }else if(k>6.5&&k<7.5){
  vec3 d=texture2D(street,uv).rgb;
  glow=d*(.73+.19*step(.59,d.r));
  c=mix(vec3(.77,.74,.65),d,.85)+vec3(.14);
  gain=1.16;
 }else if(k>7.5&&k<8.5){
  vec2 q=vec2(pos.x+pos.z,pos.y);
  float layer=pos.y+.05*noise(q);
  c*=.9+.16*noise(q*6.)-.18*step(.89,fract(layer*2.));
  if(layer < -5.7)c*=vec3(.71,.72,.78);
  if(layer < -7.8)c*=vec3(.63,.59,.59);
  if(city>.5){
   vec2 wall=q*vec2(.84,1.68);
   wall.x+=.5*floor(wall.y);
   vec2 tile=abs(fract(wall)-.5);
   float seam=step(.454,max(tile.x,tile.y));
   c*=.86+.32*hash(floor(wall))-.14*seam+.24*rough;
   c=mix(c,vec3(.59,.54,.51),.29);
  }
 }else if(k>8.5&&k<9.5){
  c*=.89+.19*ridges(plane*1.8);
  float drift=ridges(plane*.8);
  float snow=smoothstep(22.,25.,pos.y+drift*7.+sign(n.x)*.8-2.6*noise(plane*.29));
  c=mix(c,vec3(.915,.925,.985),snow);
  light=mix(light,.85,.24*snow);
 }else if(k>9.5&&k<10.5){
  float sparkle=pow(noise(plane*1.23+t*.06),5.);
  c*=.55+.7*smoothstep(-6.,.0,pos.y)+sparkle;
 }else if(k>10.5&&k<12.5){
  if(k>11.5)uv=vec2(.009+.333*mod(floor((pos.z+50.)/10.),3.),.009)+uv*.314;
  vec3 d=texture2D(machiya,uv).rgb;
  float warm=smoothstep(.0,.25,d.r-d.b);
  float lit=smoothstep(.35,.84,d.r*.7+d.g*.3);
  bool shop=uv.y<.334;
  c=d*paint;
  float pane=hash(floor(uv*vec2(17.,13.))+floor(pos.xz*.12));
  float fres=pow(1.-abs(dot(v,n)),2.);
  if(uv.y>.66)c+=vec3(.21,.31,.42)*(fres+.36*max(n.z,0.));
  gain=shop?1.68:1.38;
  glow=mix(d*vec3(.44,.61,.86)*lit*(.1+.79*step(.73,pane)),d*vec3(1.15,.96,.71),max(warm,shop?.76:.0));
  if(paint.g<.48){c=vec3(d.r*1.41,d.g*.71,d.b*.52);glow+=vec3(.28,.045,0.)*lit;}
  if(shop)glow+=vec3(.24,.138,.031)*lit;
 }else if(k>12.5&&k<13.5){
  c=leaf.rgb*paint;
  if(uv.y<.5)c*=vec3(.86,.88,.87);
  light=.53+.42*light;
  gain=1.22;
  glow=leaf.rgb*vec3(.43,.217,.08)*max(0.,1.-pos.y*.06);
  if(uv.y>.5)glow+=leaf.rgb*vec3(.39,.23,.33);
 }else if(k>13.5){
  c=leaf.rgb*paint;
  light=.44+.33*light;
  glow=c*vec3(.39,.34,.33)+vec3(.039,.029,.022)*smoothstep(.05,.44,fract(uv.y*2.));
 }
 c*=1.+.085*rough+.047*grit+.1*(noise(plane*.67)-.5);
 vec3 warm=vec3(1.07,1.,.86);
 vec3 fill=vec3(.682,.735,.823)*(.914+.10*n.y);
 vec3 ambient=mix(fill,vec3(.75,.736,.812),light*.45);
 vec3 sunny=c*(ambient+warm*(.37*light+.05)*(1.-sunMask))*gain;
 sunny*=1.-.31*ao-.098*sunMask;
 float ember=sin(dusk*3.14159);
 sunny*=vec3(1.031,1.003,.978)+vec3(.223,.02,-.12)*ember;
 vec3 moon=c*(vec3(.245,.313,.455)+vec3(.195,.16,.12)*light)*(1.-ao*.51)+glow;
 if(city>.5&&pos.y>-.23){
   float nearSign=exp(-.00165*dot(pos.xz-vec2(13.,8.),pos.xz-vec2(13.,8.)));
   float warmRoad=exp(-abs(pos.x-18.)*.095)+exp(-abs(pos.z-10.)*.095);
   float l=exp(-pos.y*.25);
   vec3 tint=vec3(.30,.16,.06)*warmRoad;
   vec3 lamp=vec3(.26,.37,.54)*nearSign;
   float gloss=(.45+noise(plane*1.4)*.55)*(.72+.63*sin(pos.x*.9-pos.z*.85));
   moon+=(lamp*.51+tint*.57)*l*(c+.065);
   moon+=(lamp*.28+tint*.21)*l*gloss*max(.0,n.y);
 }
 if(city>.5){
  sunny*=vec3(1.134,1.108,1.072);
  if(k>10.5&&k<12.5)sunny+=glow*.18;
  if(k>6.5&&k<7.5){
   vec3 wall=texture2D(street,uv).rgb;
   sunny=mix(sunny,wall*1.23,.68);
   moon=wall*1.045;
  }
  if(pos.y<.075&&pos.y>-.01&&abs(n.y)>.98&&k<.1){
   float stripe=step(.7,paint.r);
   vec2 loc=pos.xz-vec2(18.,10.);
   vec2 axes=abs(loc);
   vec2 diagonal=abs(vec2(loc.x-loc.y,loc.x+loc.y)*.70710678);
   float across=100.;
   if(min(diagonal.x,diagonal.y)<2.68&&max(diagonal.x,diagonal.y)<12.65){
    across=diagonal.y<2.68&&diagonal.x>2.68?diagonal.x:diagonal.y;
    across*=.91;
   }else if(axes.x>7.42&&axes.x<10.14&&axes.y<6.53)across=axes.y;
   else if(axes.y>7.42&&axes.y<10.14&&axes.x<6.53)across=axes.x;
   float aa=clamp(fwidth(across),.012,.22);
   if(across<99.){
    stripe=1.-smoothstep(.226-aa,.226+aa,abs(fract(across)-.5));
    sunny=mix(sunny,vec3(.94,.92,.84)*(1.-.16*sunMask-.12*ao),stripe);
    moon=mix(moon,vec3(.7,.658,.612),stripe);
   }
   vec2 s=gl_FragCoord.xy/resolution;
   float f=noise(plane*26.);
   float chip=(rough+.31*grit)*.119;
   float wet=ridges(plane*2.)*.6+f*.4;
   float varnish=clamp(wet*.93-.052,.0,1.);
   vec2 ripple=vec2(rough*.01+grit*.005,(f-.5)*.071+chip*.31+grit*.036);
   vec3 reflection=texture2D(mirror,clamp(s+ripple*vec2(.78,1.),.001,.999)).rgb;
    vec3 bands=vec3(0.);
   for(int j=0;j<5;j++){
    float o=float(j)-2.;
    bands+=texture2D(mirror,clamp(s+vec2(ripple.x*o*.83,ripple.y+o*.039),.001,.999)).rgb;
   }
   reflection=mix(reflection,bands*.2,.57);
   vec3 wash=vec3(.108,.094,.115)+stripe*vec3(.365,.338,.322);
   wash+=(chip+.085*(wet-.5)+.067*grit)*(stripe*.59+.67);
   vec3 pooled=wash*(.7+.61*varnish)+reflection*(.15+.945*varnish);
   pooled+=pow(f,10.)*reflection*.42;
   moon=mix(moon,pooled,travel);
   sunny+=vec3(chip*.55);
  }
 }
 vec3 color=mix(sunny,moon,dusk);
 if(city>.5){
   if(k>13.5)color*=mix(1.,.82,dusk);
   if(pos.x>46.97&&pos.y<10.52&&pos.y>.13){
    float portal=exp(-abs(pos.y-2.51)*.71);
    color+=portal*vec3(.236,.121,.011)*(.89+.33*rough);
    color+=c*vec3(.215,.21,.18)*(1.-dusk);
   }
 }
 if(max(max(color.r,color.g),color.b)>.8){
   vec3 hi=max(vec3(0.),color-.8);
   color=min(color,vec3(.8))+.18*(1.-exp(-hi*4.5));
 }
 color=1.083*(color-.47)+.47;
 color+=.035*glow*dusk;
 if(city>.5&&k>6.5&&k<7.5)color+=vec3(.076,.093,.128)*(1.-dusk);
 if(travel>0.){
  float haze=smoothstep(40.,132.,length(cameraPosition-pos))*travel;
  color=mix(color,mix(vec3(.84,.88,.94),vec3(.081,.124,.24),dusk),haze*.46);
 }
 gl_FragColor=vec4(color,1.);
}`
export function lighting(renderer){
 const noise=new Uint8Array(65536)
 let seed=113
 for(let i=0;i<noise.length;i++){seed=Math.imul(seed,1664525)+1013904223;noise[i]=seed>>>23}
 const grain=new T.DataTexture(noise,256,256,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=grain.minFilter=T.LinearFilter;grain.needsUpdate=true
 const sun=new T.Vector3(-.46,.82,.61).normalize()
 const uniforms={sunMap:{},roofMap:{},sunMatrix:{},roofMatrix:{},sun:{value:sun},grain:{value:grain},street:{},canopy:{},machiya:{},walkers:{},reflected:{value:0},resolution:{value:new T.Vector2()},mirror:{value:null},dusk:{value:0},t:{value:0},city:{value:0},travel:{value:0}}
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})
 const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
 let baked
 function cast(world,name,dir,scale,size){
  let rt=uniforms[name+'Map'].target
  if(!rt){
   rt=new T.WebGLRenderTarget(size,size)
   rt.depthTexture=new T.DepthTexture(size,size)
   uniforms[name+'Map']={value:rt.depthTexture,target:rt}
  }
  const camera=new T.OrthographicCamera(-scale,scale,scale,-scale,.1,320)
  camera.position.copy(dir).multiplyScalar(156)
  camera.lookAt(0,0,0);camera.updateMatrixWorld()
  uniforms[name+'Matrix'].value=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  renderer.setRenderTarget(rt);renderer.render(world,camera);renderer.setRenderTarget(null)
 }
 const pool=new T.WebGLRenderTarget(1,1)
 return {material,uniforms,reflect(world,camera){
   const {x,y}=uniforms.resolution.value
   pool.setSize(Math.floor(x*.47),Math.floor(y*.47))
   uniforms.mirror.value=null
   uniforms.reflected.value=1
   renderer.setRenderTarget(pool)
   renderer.render(world,camera)
   renderer.setRenderTarget(null)
   uniforms.reflected.value=0
   uniforms.mirror.value=pool.texture
 },bake(world,mesh){
   if(baked===mesh)return
   baked=mesh;world.overrideMaterial=depth
   cast(world,'sun',sun,77,1536);cast(world,'roof',new T.Vector3(.0001,1,0),51,768)
   world.overrideMaterial=null
 }}
}
