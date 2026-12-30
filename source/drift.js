import * as T from 'three'
import {iso,shop} from './miniature.js'
export function drift(material){
 const {ran,pick,face,finish}=shop(871)
 for(let i=0;i<76;i++){
  const low=i<27
  const x=low?-10+ran()*10:-14.6+ran()*6.91
  const z=low?23+ran()*15:21+ran()*15.2
  const base=iso(x,low?.062:3.3+ran()*3.83,z)
  const angle=ran()*6.283,c=pick([0xf7acc4,0xffc3d7,0xffdde3,0xf896ae])
  const w=.021+ran()*.024
  const P=(a,h,b)=>[base[0]+w*(a*Math.cos(angle)+b*Math.sin(angle)),base[1]+w*h,base[2]+w*(b*Math.cos(angle)-a*Math.sin(angle))]
  const u=ran(),v=low?-1:ran()
  for(const side of [-1,1]){
   face(P(0,0,-1.3),P(side*.68,.21,-.26),P(side*.61,.29,.78),P(0,.039,.69),c,15,u,v,u,v)
   face(P(side*.61,.29,.78),P(side*.23,.25,1),P(0,.039,.69),null,c,15,u,v,u,v)
  }
 }
 const mesh=new T.Mesh(finish(),material)
 mesh.frustumCulled=false
 return mesh
}
