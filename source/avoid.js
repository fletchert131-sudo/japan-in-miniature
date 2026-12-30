export function separate(flow){
 const pairs=[]
 for(let i=1;i<flow.length;i++){
  const a=flow[i]
  if(a.alpha<.02)continue
  for(let j=0;j<i;j++){
   const b=flow[j]
   if(b.alpha<.02)continue
   const x=a.x-b.x,z=a.z-b.z,dist=x*x+z*z
   if(dist>5.76)continue
   const gap=a.radius+b.radius
   pairs.push(i,j)
   const vx=a.vx-b.vx,vz=a.vz-b.vz,sq=vx*vx+vz*vz
   if(sq<.24)continue
   const over=(vx*x+vz*z)/sq
   if(Math.abs(over)>.85)continue
   const v=Math.sqrt(sq)
   const cx=-vz/v,cz=vx/v,across=cx*x+cz*z
   if(Math.abs(across)>gap+.075)continue
   const alignment=cx*(a.lx-b.lx)+cz*(a.lz-b.lz)
   const t=Math.abs(over)/.85
   const push=(gap+.075-Math.abs(across))*(1-t*t*(3-2*t))*.5*(alignment<0?-1:1)*a.alpha*b.alpha
   a.px+=cx*push
   a.pz+=cz*push
   b.px-=cx*push
   b.pz-=cz*push
  }
 }
 for(const a of flow){a.x+=a.px;a.z+=a.pz}
 for(let k=0;k<5;k++){
  let count=0
  for(let j=0;j<pairs.length;j+=2){
   const a=flow[pairs[j]],b=flow[pairs[j+1]]
   const gap=(a.radius+b.radius)*Math.min(a.alpha*2,b.alpha*2,1)
   const x=a.x-b.x,z=a.z-b.z,r=x*x+z*z
   if(r>=gap*gap||r<.0000001)continue
   count++
   const correction=(gap/Math.sqrt(r)-1)*.505
   a.x+=x*correction
   a.z+=z*correction
   b.x-=x*correction
   b.z-=z*correction
  }
  if(!count)break
 }
 return pairs
}
