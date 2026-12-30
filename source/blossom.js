import {iso,shop,tint} from './miniature.js'
export function sprays({rod,face},line){
 const {ran,pick}=shop(215)
 const flower=(x,y,z,w)=>{
  const angle=ran()*6.283,lean=(ran()-.5)*1.88
  const c=pick([0xffafc6,0xb9576a,0xfab2be,0xffc1ce,0xda6e88])
  const base=iso(x,y,z)
  for(let j=0;j<5;j++){
   const a=angle+1.25664*j,l=w*(.83+.29*ran())
   const p=(u,v,f)=>{
    const s=l*(u*Math.cos(a)-v*Math.sin(a)),r=l*(v*Math.cos(a)+u*Math.sin(a))
    return iso(x+s,y+r*Math.cos(lean),z+l*f+Math.sin(lean)*r)
   }
   const left=p(-.32,.38,.155),right=p(.32,.38,.155)
   face(base,left,p(0,.47,.081),right,0xdb4c7a,11)
   face(left,p(-.39,.811,.39),p(-.158,1,.295),p(0,.926,.21),tint(c,1.034),11)
   face(right,p(.39,.811,.39),p(.158,1,.295),p(0,.926,.21),c,11)
   face(left,right,p(0,.926,.21),null,c,11)
   face(base,p(.107,.31,.36),p(.016,.34,.351),null,0xffdd75,11)
  }
 }
 function twig(x,y,z,s,f,l,depth){
  const mid=[x+l*s*.49,y+l*(ran()-.62)*.51,z+l*f*.54]
  const tip=[x+l*s,y+l*(ran()-.76)*.69,z+l*f]
  const w=.057*l
  rod(iso(x,y,z),iso(...mid),w,0x4b2525,12,w*.66,7)
  rod(iso(...mid),iso(...tip),w*.73,0x492129,12,w*.29,6)
  if(depth){
   twig(...mid,s*.48-.21,f*.57+.37,l*.77,depth-1)
   twig(...tip,s*.76+.22,f*.87-.13,l*.71,depth-1)
  }
  for(let i=0;i<5;i++){
   const angle=i*2.39+ran()*.32,span=.106+.114*ran()
   const v=[tip[0]+Math.sin(angle)*span,tip[1]+Math.cos(angle)*span,tip[2]+ran()*.12]
   rod(iso(...tip),iso(...v),.012,0x93304b,12,.007,4)
   flower(...v,.048+ran()*.072)
  }
 }
 for(let j=2;j<line.length;j++){
  const [x,y,z]=line[j]
  for(let n=0;n<3;n++)twig(x,y,z,.32+.69*ran(),(n-1)*.58-.12,.66+ran()*.64,2)
 }
}
