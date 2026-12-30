import * as T from 'three'
import {shop,mix} from './miniature.js'
import {routes,skiPose} from './piste.js'

const coats=[0xff5009,0xdf2636,0xff9232,0xf64c0f,0x039fb9,0x1457b5,0xeca112,0xeb2022,0xff9021,0x264480,0xc92738,0x117e99,0xeda821,0xff9b13,0x1e768e,0xef3523,0x3d57b8]
const count=routes.reduce((n,r)=>n+r.n,0)

function racer(){
 const {box,face,rod,finish}=shop(9593)
 const pants=0x23334c,boots=0x101d2e,puff=0xffffff,pearl=0xfff4d6
 function shape(x,sections,col,k=0){
  let prev
  for(const [y,z,w,d] of sections){
   const ring=[]
   for(let j=0;j<=14;j++){
    const a=j*Math.PI/7
    ring.push([x+w*Math.cos(a),y,z+d*Math.sin(a)])
    if(j&&prev)face(prev[j],prev[j-1],ring[j-1],ring[j],col,k)
   }
   prev=ring
  }
 }
 function seam(a,b,c,r,k=0){
  rod(a,b,r,c,k,r,8)
 }
 function sleeve(a,b,stops){
  const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const h=new T.Vector3(0,0,1).cross(dir).normalize()
  const t=dir.clone().cross(h)
  let prev
  for(const [u,r,c,tag] of stops){
   const ring=[]
   for(let i=0;i<=14;i++){
    const angle=Math.PI*i/7
    const radius=r*(1+.032*Math.sin(angle*5+u*7))
    const offset=h.clone().multiplyScalar(Math.cos(angle)).addScaledVector(t,Math.sin(angle)).multiplyScalar(radius).toArray()
    ring.push(a.map((v,j)=>mix(v,b[j],u)+offset[j]))
    if(i&&prev)face(prev[i-1],prev[i],ring[i],ring[i-1],c??puff,tag??14)
   }
   prev=ring
  }
 }
 for(const e of [-1,1]){
  const x=e*.16
  box(x,.025,.03,.117,.032,1.77,boots)
  box(x,.057,.03,.11,.012,1.77,pearl)
  box(x,.067,-.64,.113,.014,.3,0xff3c16)
  for(const f of [-1,1]){
   const z=.03+f*.875
   rod([x,.045,z],[x,f>0?.18:.128,z+.135*f],.058,boots,0,.04)
  }
  box(x,.078,.05,.129,.06,.42,0x222732)
  box(x,.107,.05,.135,.13,.303,boots)
  rod([x,.16,0],[x,.35,.083],.093,boots,0,.105,9)
  for(const y of [.226,.289])rod([x,y,.03],[x,y+.025,.046],.101,0xe66c26,0,.104,9)
  const knee=[x,.545,.202],hip=[e*.106,.904,-.077]
  sleeve([x,.316,.056],knee,[[0,.114],[.21,.125,pants,0],[.29,.106,0x2b3d53,0],[.75,.117,pants,0],[1,.11,pants,0]])
  sleeve(knee,hip,[[-.14,.088],[.086,.111,pants,0],[.28,.121,0x253652,0],[.54,.136,pants,0],[.66,.131,0x1b233a,0],[1.1,.145,pants,0]])
  shape(x,[[.446,.186,.082,.082],[.532,.198,.112,.12],[.61,.155,.105,.098]],pants)
  seam([e*.264,.516,.146],[e*.26,.769,.062],0x3d4e68,.008)
  const elbow=[e*.343,1.086,.011],hand=[e*.455,1.002,.291]
  sleeve([e*.184,1.302,.139],elbow,[[-.36,.021],[-.18,.088],[.12,.118],[.32,.107],[.43,.111],[.49,.108,0x1c2c3d,0],[.55,.107,pearl,0],[.79,.102],[.87,.09],[1.02,.104],[1.26,.056,0x1c2637,0]])
  sleeve(elbow,hand,[[-.25,.05],[-.1,.092],[.06,.106],[.27,.099],[.36,.086],[.49,.097],[.64,.089],[.88,.081],[1.,.076,boots,0]])
  seam([e*.45,1.007,.268],[e*.474,1.015,.376],boots,.073)
  seam([e*.42,1.027,.322],[e*.392,1.06,.366],0x2b3035,.029)
  seam([e*.439,1.06,.384],[e*.425,1.109,.398],0x202733,.025)
  const pole=[e*.74,.102,-.784]
  rod([e*.44,1.092,.406],pole,.012,0x29252c,15,.009,6)
  rod([e*.71,.197,-.61],[e*.715,.18,-.625],.051,boots,15,.051,8)
 }
 shape(0,[[.77,-.04,.174,.119],[.915,-.066,.245,.167],[1.034,.001,.202,.15]],pants)
 shape(0,[[.842,-.071,.227,.177],[.878,-.061,.25,.178],[.923,-.058,.247,.163],[.975,-.049,.251,.186],[1.027,-.002,.234,.181],[1.068,.019,.224,.162],[1.14,.05,.247,.18],[1.203,.081,.241,.169],[1.234,.095,.249,.182],[1.302,.115,.253,.184],[1.36,.154,.222,.156],[1.401,.182,.143,.122]],puff,14)
 shape(0,[[.827,-.068,.232,.174],[.87,-.069,.246,.18]],boots)
 shape(0,[[1.307,.135,.213,.168],[1.355,.137,.201,.167],[1.369,.125,.196,.156]],0x1c293f)
 shape(0,[[1.31,.11,.16,.178],[1.394,.135,.205,.19],[1.46,.15,.132,.135]],puff,14)
 shape(0,[[1.009,-.17,.106,.06],[1.083,-.175,.152,.104],[1.304,-.075,.16,.123],[1.373,-.022,.109,.058],[1.388,-.018,0,0]],0x1c2833)
 for(const e of [-1,1]){
  rod([e*.1,1.075,-.245],[e*.11,1.294,-.16],.009,0x586570)
  rod([e*.101,1.314,-.075],[e*.177,1.377,.125],.023,boots)
 }
 for(const e of [-1,1]){
  rod([e*.132,1.019,-.198],[e*.181,1.178,-.12],.012,boots)
  rod([e*.185,1.197,-.11],[e*.185,1.315,-.03],.014,boots)
  box(e*.083,1.111,-.279,.029,.043,.019,0x918780)
 }
 shape(0,[[1.061,-.219,.121,.061],[1.133,-.243,.132,.053],[1.157,-.231,.126,.059],[1.22,-.197,.116,.051]],0x30414c)
 for(const e of [-1,1]){
  seam([e*.114,1.074,-.25],[e*.124,1.227,-.207],0x81867f,.006)
  seam([e*.123,1.14,-.258],[e*.059,1.164,-.287],0x1e2429,.009)
  seam([e*.108,1.236,-.204],[e*.083,1.318,-.163],0x152229,.013)
  seam([e*.127,1.501,.178],[e*.126,1.412,.172],boots,.029)
 }
 seam([-.064,1.226,-.247],[.064,1.226,-.247],pearl,.011)
 shape(0,[[1.376,.207,.094,.107],[1.499,.246,.15,.165],[1.565,.24,.156,.168],[1.66,.23,.114,.134],[1.699,.235,0,0]],boots)
 shape(0,[[1.487,.244,.151,.17],[1.519,.248,.162,.177],[1.552,.246,.161,.169]],0x566071)
 shape(0,[[1.537,.239,.165,.184],[1.607,.239,.16,.18],[1.672,.233,.113,.138],[1.708,.224,.051,.069],[1.715,.223,0,0]],0x132234)
 shape(0,[[1.441,.35,.099,.066],[1.483,.359,.147,.092],[1.538,.362,.145,.087],[1.561,.355,.102,.06]],0xf09c32,10)
 shape(0,[[1.482,.238,.156,.174],[1.503,.238,.162,.181],[1.521,.238,.161,.183]],puff,14)
 for(const e of [-1,1]){
  seam([e*.082,1.615,.083],[e*.075,1.651,.103],0x506475,.009)
  seam([e*.038,1.621,.067],[e*.031,1.657,.088],0x455869,.009)
 }
 return finish()
}

function plume(group,uniforms){
 const {ran}=shop(8888)
 const g=new T.BufferGeometry(),data=[]
 for(let i=0;i<count;i++)for(let j=0;j<734;j++)data.push(i,ran(),ran(),ran())
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(data.length/4*3),3))
 g.setAttribute('seed',new T.Float32BufferAttribute(data,4))
 const cloud=new T.Points(g,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`attribute vec4 seed;
   uniform vec4 tracks[${count}],stride[${count}];
   uniform float seconds;
   uniform vec2 resolution;
   varying float fog;
   void main(){
    int j=int(seed.x);
    vec4 p=tracks[j],v=stride[j];
    float a=fract(seconds*(1.07+.39*seed.w)+seed.y);
    float s=sign(seed.z-.5);
    float jet=.46+abs(v.z)*3.89;
    float lag=2.14*a;
    float kick=.16*s+(seed.z-.5)*a*3.84-v.z*a*10.1;
    vec3 world=p.xyz+vec3(kick-v.x*lag*(1.-a*.31),.1+v.y*lag+jet*3.7*a*(1.-a)*seed.w*seed.w,-lag);
    vec4 at=modelViewMatrix*vec4(world,1.);
    gl_Position=projectionMatrix*at;
    float soft=step(fract(seed.y*17.86),.296);
    fog=p.w*(1.-a)*jet*mix(1.06,.274,soft)*smoothstep(1.,4.,-at.z);
    gl_PointSize=clamp(resolution.y*projectionMatrix[1][1]*mix(.017,.426,soft)*(.42+a)/max(1.,-at.z),1.,68.);
   }`,
  fragmentShader:`varying float fog;
   void main(){
    float d=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(1.,.992,.971,fog*(1.-smoothstep(.0,1.,d)));
   }`
 }))
 cloud.frustumCulled=false
 group.add(cloud)
}
export function skiers(group,material,G){
 const g=racer(),data=new T.InstancedBufferAttribute(new Float32Array(4*count),4)
 const colors=new T.InstancedBufferAttribute(new Float32Array(3*count),3)
 g.setAttribute('bend',data)
 g.setAttribute('jacket',colors)
 const mesh=new T.InstancedMesh(g,material,count)
 mesh.frustumCulled=false
 const m=new T.Object3D()
 group.add(mesh)
 const tracks=Array.from({length:count},()=>new T.Vector4())
 const stride=tracks.map(()=>new T.Vector4())
 const u=material.uniforms
 u.tracks={value:tracks}
 u.stride={value:stride}
 for(let j=0;j<count;j++){
  const c=coats[j]
  colors.setXYZ(j,(c>>16)/255,(c>>8&255)/255,(c&255)/255)
 }
 plume(group,u)
 return t=>{
  let i=0
  for(const route of routes)for(let j=0;j<route.n;j++){
   const {x,z,yaw,lean,visible}=skiPose(route,j,t)
   const y=G(x,z),dx=G(x+.5,z)-G(x-.5,z),dz=G(x,z+.5)-G(x,z-.5)
   const c=Math.cos(yaw),s=Math.sin(yaw)
   data.setXYZW(i,lean,dx*c-dz*s,dz*c+dx*s,Math.sin(t*2.81+i*.92)*.023+.022*Math.cos(yaw*5.22)-.027)
   m.position.set(x,y,z)
   m.scale.setScalar(Math.max(.0001,visible))
   m.rotation.y=yaw
   m.updateMatrix()
   mesh.setMatrixAt(i,m.matrix)
   tracks[i].set(x,y,z,visible)
   stride[i].set(Math.tan(yaw),-dz-dx*Math.tan(yaw),lean,0)
   i++
  }
  mesh.instanceMatrix.needsUpdate=data.needsUpdate=true
 }
}
export {count}
