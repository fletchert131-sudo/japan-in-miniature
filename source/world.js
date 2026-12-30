import * as T from 'three'
import {shop,sat} from './miniature.js'
import {optics} from './optics.js'
import {lighting} from './material.js'
import {descent} from './descent.js'
import {commute} from './commute.js'
import {tokyo} from './tokyo.js'
import {fuji} from './fuji.js'
import {lakePath,lakeOrbit} from './lakePath.js'
import {alpine} from './alpine.js'
import {skiPath} from './skiPath.js'
import {winter} from './winter.js'
import {niseko} from './ski.js'
import {divePath,bayOrbit} from './divePath.js'
import {lagoon} from './lagoon.js'
import {okinawa} from './reef.js'

const models={tokyo,fuji,niseko,okinawa}
const images={},cache={}
export function load(key){
 if(!images[key]){
  const img=new Image()
  img.src=ART[key]
  images[key]=img.decode().then(()=>img)
 }
 return images[key]
}
const tilt={tokyo:.478,fuji:lakeOrbit.tilt,niseko:.478,okinawa:bayOrbit.tilt}
const centers={tokyo:6,fuji:lakeOrbit.center,niseko:9,okinawa:bayOrbit.center}
export function sculpt(key){
 let s=shop(2481357)
 if(key==='okinawa'){
  s.box(0,-9.18,0,100,.14,100,0x634933,8)
  s.box(0,-9,0,100,.12,100,0xb9aa8b,8)
  const data=okinawa(s)
  return {...data,key,geometry:s.finish()}
 }
 s.box(0,-9,0,99.8,8.95,99.8,0xbba083,8)
 s.box(0,-9.18,0,99.65,.28,99.65,0x514439,4)
 s.box(0,-7.5,0,100,.21,100,0x927056,4)
 s.box(0,-5.63,0,100,.16,100,0xb8a184,4)
 s.box(0,-2.17,0,100,2.06,100,key==='niseko'?0xe5e7ee:0xb7a58e,4)
 let data=models[key](s)
 return {...data,key,geometry:s.finish()}
}
function sm(a,b,t){const k=sat((t-a)/(b-a));return k*k*(3-2*k)}
const V=(...v)=>new T.Vector3(...v)
export function viewPose(key,params,pin){
 let {cx,cy,w,yaw,pitch,dive=0}=params
 const goal=V(0,centers[key],0),a=Math.PI*.25+yaw
 let elevation=tilt[key]+pitch
 const radial=V(Math.sin(a),0,Math.cos(a))
 const orbit=radial.clone().multiplyScalar(Math.cos(elevation))
 orbit.y=Math.sin(elevation)
 let distance=480,scale=w*(key==='tokyo'?.765:.96)/141.5
 const x=innerWidth/2,y=innerHeight/2
 const lens=scale*distance
 let eye=goal.clone().addScaledVector(orbit,distance)
 if(dive>0&&key==='tokyo')return descent(params,cx,cy,lens,Math.max(Math.min(x*1.04,y*1.85),y*1.61))
 if(dive>0&&key==='fuji')return lakePath(params,cx,cy,lens)
 if(dive>0&&key==='niseko')return skiPath(params,cx,cy,lens)
 if(dive>0&&key==='okinawa')return divePath(params,cx,cy,lens)
 return {eye,goal,fl:scale*distance,cx,cy}
}

export function scene(canvas){
 let renderer
 try{
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setClearColor(0,0)
 }catch{return null}
 const lamp=lighting(renderer),output=optics(renderer)
 const camera=new T.PerspectiveCamera(35,1,.14,990)
 const shade=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec3 detail;
    varying vec2 place;
    void main(){
     place=detail.yz-.5;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`varying vec2 place;
    void main(){
     float d=length(place*vec2(2.,3.));
     gl_FragColor=vec4(.027,.018,.035,.7*(1.-smoothstep(.05,.89,d)));
    }`
 })
 const stage=new T.Scene()
 let current
 function resize(){
  renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio,2360/innerWidth))
  renderer.setSize(innerWidth,innerHeight,false)
 }
 resize()
 async function prepare(key){
  if(cache[key])return
  const [close,street]=await Promise.all([key==='okinawa'?null:load(key+'in'),load('tokyoin')])
  if(!lamp.uniforms.street.value){
   const tex=new T.Texture(street);tex.needsUpdate=true;tex.anisotropy=4
   lamp.uniforms.street.value=tex
  }
  if(key==='tokyo'||key==='fuji')await Promise.all((key==='fuji'?['canopy']:['machiya','walkers','canopy']).map(async id=>{
    if(lamp.uniforms[id].value)return
    let tex=new T.Texture(await load(id))
    tex.anisotropy=8
    tex.needsUpdate=true
    renderer.initTexture(tex)
    lamp.uniforms[id].value=tex
  }))
  let m=sculpt(key)
  if(m.cards){
   m.life=commute(m,lamp)
   m.people=new T.Mesh(m.cards,lamp.material)
   m.shade=new T.Mesh(m.shadeCards,shade)
   const lights=new T.BufferGeometry()
   lights.setAttribute('position',new T.Float32BufferAttribute(m.lights,3))
   m.halo=new T.Points(lights,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:lamp.uniforms,
    vertexShader:`uniform vec2 resolution;void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      p.z+=.32;
      gl_PointSize=clamp(1.73*projectionMatrix[1][1]*resolution.y/max(.2,-p.z),1.,370.);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`uniform float dusk;void main(){
      float d=2.*length(gl_PointCoord-.5);
      float halo=exp(-d*5.)+.15*exp(-d*2.);
      gl_FragColor=vec4(1.,.653,.238,dusk*halo*(1.-smoothstep(.6,1.,d))*.66);
    }`
   }))
  }
  if(key==='okinawa')m.reef=lagoon(lamp,m)
  if(key==='fuji'){
   const peak=new T.Texture(close)
   peak.anisotropy=4;peak.needsUpdate=true;renderer.initTexture(peak)
   const ridge=new T.Texture(await load('fuji'))
   ridge.anisotropy=4;ridge.needsUpdate=true;renderer.initTexture(ridge)
   m.lake=alpine(lamp,peak,ridge,m.grove,m.ranges)
  }
  if(key==='niseko'){
   const peak=new T.Texture(close)
   peak.anisotropy=4;peak.needsUpdate=true;renderer.initTexture(peak)
   m.snow=winter(lamp,peak,m)
  }
  m.mesh=new T.Mesh(m.geometry,m.reef?.material??m.snow?.material??m.lake?.material??lamp.material)
  m.mesh.frustumCulled=false
  cache[key]=m
 }
 function show(key){
   if(current!==cache[key]){
    current=cache[key];stage.clear();stage.add(current.mesh)
    if(current.snow)stage.add(current.snow.trees)
    if(current.reef)stage.add(current.reef.garden)
    lamp.bake(stage,current.mesh)
    if(current.reef)stage.add(current.reef.group)
    if(current.snow)stage.add(current.snow.group)
    if(current.lake)stage.add(current.lake.group)
    if(current.people)stage.add(current.people,current.shade,current.halo,current.life.root)
   }
 }
 function render(params){
  const {dark,t,dive=0}=params
  let {eye,goal,fl,cx,cy}=viewPose(current.key,params,current.pin)
  camera.near=Math.max(current.reef?.159:.34,eye.distanceTo(goal)-122)
  camera.far=eye.distanceTo(goal)+122
  camera.setViewOffset(innerWidth,innerHeight,innerWidth*.5-cx,innerHeight*.5-cy,innerWidth,innerHeight)
  camera.fov=360/Math.PI*Math.atan(innerHeight/(2*fl))
  camera.position.copy(eye)
  camera.lookAt(goal)
  camera.updateProjectionMatrix()
  const u=lamp.uniforms;u.city.value=+(current.key==='tokyo');u.dusk.value=dark;u.t.value=t;u.travel.value=sm(.35,.88,dive)
  camera.updateMatrixWorld()
  if(current.reef){
   renderer.getDrawingBufferSize(u.resolution.value)
   current.reef.advance(params.reefTime??0,dive,eye)
  }
  const focus=V(...current.pin).project(camera)
  focus.x*=1-sm(.45,.82,dive);focus.y*=1-sm(.45,.82,dive)
  if(current.snow){
   renderer.getDrawingBufferSize(u.resolution.value)
   current.snow.advance(params.skiTime??0,dive)
  }
  if(current.lake){
   renderer.getDrawingBufferSize(u.resolution.value)
   current.lake.advance(params.lakeTime??0,dive,params.morning??0)
   current.lake.reflect(stage,camera)
  }
  if(current.people){
   renderer.getDrawingBufferSize(u.resolution.value)
   current.life.update(params.cityTime??0,params.depart??0)
  }
  if(current.people&&u.travel.value>0){
   current.life.shade.visible=current.halo.visible=current.shade.visible=false
   lamp.reflect(stage,camera)
   current.life.shade.visible=current.halo.visible=current.shade.visible=true
  }
  output(stage,camera,dive,dark,focus,current.reef?.optics,current.people?.165:current.lake?.155:current.snow?.135:.125,!!current.people)
 }
 function project(point){
  const pos=V(...(Array.isArray(point)?point:current[point])).project(camera)
  return [(pos.x+1)*innerWidth*.5,(1-pos.y)*innerHeight*.5]
 }
 return {prepare,resize,render,show,project}
}
