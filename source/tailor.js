import * as T from 'three'
import {portrait} from './portrait.js'

const bounds=[
 [18,493,102],[36,486,107],[19,493,99],[44,483,97],
 [23,490,98],[45,483,105],[20,490,93],[20,488,93],
 [27,495,98],[14,497,95],[31,495,94],[15,496,102],
 [26,497,99],[14,498,96],[32,497,107],[16,498,97]
]
const cloth=[0x262831,0xd8c1a0,0x292826,0x252326,0xb37932,0x991e29,0xf2f0ef,0x354334,0x725338,0xe2dfd8,0x425568,0x594e4a,0xe3d9c4,0x404050,0xe3bf61,0x191825]
const pants=[0x262832,0xe4cdb5,0x252328,0xd9c8af,0x425068,0xa62934,0x262427,0x9a846c,0xccb294,0x272634,0x262b32,0x3d3733,0x1c1b21,0x15161b,0xe8bf6b,0x201f22]
const tau=Math.PI*2
export function character(id,cover,near){
 const [top,bottom,cx]=bounds[id],rev=id<8?-1:1
 const skin=[0xdeac85,0xe2b795,0xe7b898,0xedc4a0,0xcc9368][id%5],hair=id===11?0x51463f:[0x211c1c,0x43322b,0x251f21,0x342521,0x221d1b,0x312124,0x211e23][id%7]
 const dress=[1,3,5,12,14].includes(id),lady=dress||id===8||id===10
 const shoe=[1,3,5,14].includes(id)?0x855739:id===2||id===10?0xe7dfcf:0x251f22
 const thick=lady?.91:1
 const jacket=cloth[id],trouser=pants[id]
 const carrying=cover?1:id===0||id===9?2:0
 const pos=[],attr=[],normal=[],index=[],colors=[]
 const vColor=c=>[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]
 const clothN=near?14:7
 function tube(bone,c,rows,tex=0,n=clothN,folds=0){
  let start=pos.length/3
  const tint=vColor(c)
  for(let i=0;i<rows.length;i++){
   const [y,w,d,x=0,z=0,percent=0,uOff=0]=rows[i]
   const l=rows[Math.max(i-1,0)],u=rows[Math.min(i+1,rows.length-1)]
   const slope=Math.atan2(l[1]-u[1],u[0]-l[0])
   for(let j=0;j<n;j++){
    const a=tau*j/n,dx=Math.sin(a),dz=Math.cos(a)
    const wrinkle=1+folds*(.63*Math.sin(7*a+.4*y)+.37*Math.cos(13*a-2.2*y))
    const scale=bone>=5&&bone<=7||bone>=11&&bone<=13?.82:1
    pos.push(x+dx*w*wrinkle*scale,y,z+dz*d*wrinkle*scale)
    const norm=new T.Vector3(dx*Math.cos(slope),Math.sin(slope),dz*Math.cos(slope)).normalize()
    normal.push(norm.x,norm.y,norm.z)
    const q=cx+(dx*w+uOff)*(bottom-top)*rev/1.74
    const uvX=(192*(id%8)+Math.min(190,Math.max(2,q)))/1536
    const uvY=1-((id>7?512:0)+top+Math.max(.172,percent)*(bottom-top))/1024
    attr.push(bone,uvX,uvY,tex)
    const b=(1+folds*.72*Math.cos(7*a+.3*y))*(i===0?.8:1)
    colors.push(...tint.map(t=>t*b))
    if(i>0){
     const a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n
     index.push(a,b,b+n,a,b+n,a+n)
    }
   }
  }
 }
 function oval(bone,x,y,z,w,h,d,c,n=8){
  tube(bone,c,[[-1,.06],[-.72,.69],[0,1],[.72,.69],[1,.06]].map(([q,r])=>[y+q*h,w*r,d*r,x,z]),0,near?n:5)
 }
 function bar(bone,a,b,r,c,n=5){
  const A=new T.Vector3(...a),B=new T.Vector3(...b)
  const e=B.clone().sub(A).normalize(),s=e.clone().cross(new T.Vector3(0,0,1))
  if(s.lengthSq()<.001)s.set(1,0,0)
  s.normalize()
  const t=e.clone().cross(s),start=pos.length/3
  for(const v of [A,B])for(let i=0;i<n;i++){
   const u=i*tau/n,N=s.clone().multiplyScalar(Math.cos(u)).addScaledVector(t,Math.sin(u))
   pos.push(...v.clone().addScaledVector(N,r).toArray())
   attr.push(bone,0,0,0)
   colors.push(...vColor(c));normal.push(...N.toArray())
   if(v===B){
    const p=start+i,q=start+(i+1)%n
    index.push(p,q,q+n,p,q+n,p+n)
   }
  }
 }
 const vest=id===5,short=vest||[4,6,13,14].includes(id)
 tube(0,jacket,[[-.134,.16,.108,0,0,.55],[-.085,.182,.125,0,0,.534],[.046,.179,.118,0,0,.458],[.191,.161,.1,0,0,.378],[.308,.181,.117,0,0,.317],[.418,.2,.118,0,0,.245],[.49,.21,.087,0,0,.192],[.528,.165,.081,0,.005,.168],[.559,.074,.07,0,.017,.162],[.559,.038,.036,0,.017,.161]].map(v=>{v[1]*=thick;return v}),.96,near?18:8,.032)
 tube(1,skin,[[-.138,.049,.039,0,-.042],[-.109,.046,.043,0,-.035],[-.084,.045,.042,0,-.029],[-.044,.046,.044,0,-.012],[-.013,.051,.041,0,-.003]],0,near?14:8)
 portrait({id,near,lady,skin,hair,pos,attr,normal,index,colors,oval,tube,bar})
 for(const s of [-1,1]){
  const leg=s<0?2:8,arm=leg+3
  const c=dress?skin:trouser
  if(!dress)tube(leg,c,[[-.472,.058,.056],[-.418,.066,.073],[-.266,.074,.079],[-.118,.09,.096],[-.046,.096,.099],[.046,.085,.082]],0,near?11:6,.03)
  tube(leg+1,c,[[-.422,dress?.032:.062,dress?.034:.064],[-.368,dress?.036:.058,dress?.035:.06],[-.236,dress?.049:.065,dress?.054:.066,0,-.007],[-.147,.061,.078,0,-.009],[-.051,.06,.068],[.014,.067,.068],[.051,.061,.053]],dress?(id===5?-.53:-.555):0,near?10:6,.04)
  tube(leg+2,shoe,[[-.086,.055,.127,0,.044],[-.058,.06,.134,0,.046],[-.033,.055,.109,0,.043],[.001,.042,.066,0,.004],[.026,.039,.049,0,-.008]],0,near?12:6)
  if(near)tube(leg+2,id===10?0xc6c6c2:0x1a171a,[[-.089,.057,.127,0,.045],[-.07,.061,.134,0,.045]])
  const sleeve=short?(vest?.049:.080):.071
  tube(arm,vest?skin:jacket,[[-.18,sleeve,.068,0,0,.286,s*.2],[-.10,sleeve*1.06,.077,0,0,.239,s*.205],[.008,sleeve*.96,.074,0,0,.185,s*.2],[.032,sleeve*.44,.051,0,0,.166,s*.2]],vest?0:.71,near?10:6,.032)
  tube(arm,short?skin:jacket,[[-.33,short?.038:.061,.054],[-.233,short?.046:.065,.063],[-.165,short?.051:.07,.068]])
  tube(arm+1,short?skin:jacket,[[-.26,short?.028:.049,short?.031:.056],[-.21,short?.035:.055,.053],[-.078,short?.047:.062,.057],[.018,short?.04:.064,.058]],0,near?9:5,.032)
  oval(arm+2,0,-.041,.006,.032,.077,.041,skin,7)
  if(near&&!short)tube(arm+1,id===0||id===9?0xd2ccbc:jacket,[[-.257,.051,.054],[-.232,.056,.055]])
 }
 if(dress){
  const h=id===5?.53:.555
  tube(15,trouser,[[-h,.229,.265,0,.022,.538+h*.528],[-h+.033,.226,.247,0,.031,.522+h*.528],[-.31,.208,.207,0,.048,.665],[-.12,.181,.142,0,.015,.551],[.03,.17,.119,0,.007,.458],[.14,.149,.103,0,.009,.393]],.63,near?32:12,.098)
 }
 if(id===2||id===13){
  tube(0,id===2?0x665749:0x242632,[[-.017,.105,.055,0,-.136],[.039,.144,.091,0,-.139],[.32,.14,.093,0,-.14],[.418,.105,.052,0,-.131],[.429,.065,.027,0,-.119]],0,10)
  for(const s of [-1,1])bar(0,[s*.13,.48,-.054],[s*.13,.305,-.174],.018,0x39302b)
 }
 if(carrying===2){
  const c=0x312627
  bar(13,[0,-.029,0],[0,-.162,.089],.009,c)
  bar(13,[0,-.029,0],[0,-.162,-.089],.009,c)
  tube(13,c,[[-.419,.053,.176],[-.401,.069,.188],[-.164,.051,.177],[-.144,.034,.166]],0,10)
 }
 if([5,6,1,12,14].includes(id)){
  const c=id===1||id===14?0xbd9669:0x302321
  bar(0,[.163,.51,-.025],[.228,.039,-.126],.013,c)
  bar(0,[.168,.51,.025],[.232,.041,-.044],.012,c)
  tube(0,c,[[-.118,.068,.106,.244,-.091],[-.084,.083,.123,.239,-.09],[.064,.067,.117,.237,-.093],[.093,.055,.109,.237,-.095]],0,9)
 }
 if(cover){
  const r=id===5?.59:.525
  const shade=cover===1?0x9a0c19:cover===2?0x7b878e:0x323342
  tube(14,shade,[[-.119,r,.98*r],[-.068,.922*r,.922*r],[.029,.681*r,.681*r],[.104,.267*r,.267*r],[.119,.003,.003]],0,16,.017)
  bar(14,[.19,-.869,.29],[0,.136,0],.011,0x312a26)
  if(near)for(let i=0;i<8;i++){
   const t=i*tau/8
   bar(14,[0,.108,0],[r*Math.sin(t),-.126,r*Math.cos(t)],.004,0x4a292b,3)
  }
 }
 let g=new T.InstancedBufferGeometry()
 for(const [key,items,n] of [['position',pos,3],['normal',normal,3],['skin',attr,4],['color',colors,3]]){
   g.setAttribute(key,new T.Float32BufferAttribute(items,n))
 }
 g.setIndex(index)
 g.computeBoundingSphere()
 return {g,carrying}
}
