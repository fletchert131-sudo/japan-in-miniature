import * as T from 'three'
export function optics(renderer){
 const target=new T.WebGLRenderTarget(1,1,{samples:4,depthBuffer:true})
 const u={streetLight:{value:0},dip:{value:new T.Vector3(0,100,0)},sceneTex:{value:target.texture},px:{value:new T.Vector2()},amount:{value:0},dusk:{value:0},aim:{value:new T.Vector2()}}
 const stage=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coord;
 uniform sampler2D sceneTex;uniform vec3 dip;uniform float amount,dusk,streetLight;uniform vec2 px,aim;
 void main(){
  vec2 ray=coord-aim;
  vec4 c=texture2D(sceneTex,coord);
  vec3 bloom=vec3(0.);
  if(amount>.001){
    vec2 d=ray*(.01+.133*length(ray))*amount;
    for(int i=1;i<11;i++){
      float t=float(i)/10.-.55;
      c+=texture2D(sceneTex,coord+t*d);
    }
    c/=11.;
  }
  if(dusk>.05){
    vec2 r=vec2(px.x*2.25,0.);
    for(int j=0;j<10;j++){
     vec3 s=texture2D(sceneTex,coord+r).rgb;
     bloom+=max(vec3(0.),s-.37);
     r=mat2(-.7374,.6755,-.6755,-.7374)*r*1.235;
    }
    c.rgb+=mix(.078,.037,streetLight)*bloom*vec3(1.19,.8,.56)*dusk;
    if(streetLight>.4){
     float d=smoothstep(.4,.94,streetLight);
     c.rgb=mix(c.rgb,c.rgb*vec3(.956,.962,.993)+vec3(.014,.024,.044),d);
     c.rgb*=1.-.37*d*dot(ray,ray);
    }
  }
  if(dip.y<1.45){
    float wet=dip.x;
    float splash=1.-smoothstep(.02,.82,abs(dip.y));
    vec2 flow=coord*vec2(22.,16.)+dip.z*vec2(2.,-4.);
    vec2 glass=sin(flow.yx+sin(flow*.792)*1.64)+.45*cos(flow*1.524-dip.z);
    vec2 wave=glass*(splash*.009+.00052*wet);
    vec3 lens=texture2D(sceneTex,clamp(coord+wave,.001,.999)).rgb;
    c.rgb=mix(c.rgb,lens,splash+.33*wet);
    c.rgb+=vec3(.046,.097,.107)*splash*(.46+.43*glass.x);
    c.rgb*=1.-.421*wet*dot(ray,ray);
  }
  gl_FragColor=c;
 }`})
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 screen.frustumCulled=false;stage.add(screen)
 const size=new T.Vector2()
 return function output(world,camera,dive,dark,focus,dip,blur,street=false){
  u.streetLight.value=street?dive:0
  if(dip)u.dip.value.copy(dip)
  else u.dip.value.set(0,100,0)
  if(dive<=0&&dark<.05){renderer.render(world,camera);return}
  renderer.getDrawingBufferSize(size)
  target.setSize(size.x,size.y)
  renderer.setRenderTarget(target);renderer.render(world,camera);renderer.setRenderTarget(null)
  u.px.value.set(1/size.x,1/size.y)
  u.aim.value.set(focus.x*.5+.5,focus.y*.5+.5)
  u.dusk.value=dark
  u.amount.value=blur*Math.pow(Math.sin(Math.PI*dive),1.45)
  renderer.render(stage,ortho)
 }
}
