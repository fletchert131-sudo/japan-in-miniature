import {approach,mapDuration,lift} from './approach.js'
import {places,icon,logo} from './data.js'
import {createSea} from './sea.js'
import {duration} from './descent.js'
import {diveDuration} from './divePath.js'
import {skiDuration} from './skiPath.js'
import {lakeDuration} from './lakePath.js'
import {scene,load} from './world.js'
const $=id=>document.getElementById(id),root=document.body
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(v,a)),mix=(a,b,t)=>a+(b-a)*t,interp=(a,b,t)=>clamp((t-a)/(b-a))
const ease=x=>x*x*(3-2*x),sm=(a,b,t)=>ease(interp(a,b,t)),cubic=t=>1-(1-t)**3
const standard=matchMedia('(prefers-reduced-motion: reduce)')
const params=new URLSearchParams(location.search)
const reduced=()=>standard.matches
let W=innerWidth,H=innerHeight,narrow=false,wide=false,chart,frame,active=0,page='map',locked=false
let angle=0,target=0,tilt=0,targetTilt=0,hour=15,aimHour=15,clock=0,prev=0,down=null,needsDraw=true,backFromInside=false
let saved=[]
try{saved=JSON.parse(localStorage.getItem('japan.miniature.1')||'[]').filter(id=>places.some(p=>p.key===id))}catch{}
let useGL=!params.has('basic')&&scene($('gl'))
const continuous=()=>!!useGL
let reefTime=0,skiTime=0,lakeTime=0,cityTime=0,depart=reduced()?2.6:0,released=false
const live=()=>page!=='map'&&continuous()&&!paused&&!document.hidden&&!$('drawer').open
const current=()=>places[active],ready={},els=['model','view','atlas']
const set=(name,v)=>$(name).style.opacity=v
function position(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}
function label(el,x,y,dx,dy,axis){
 position(el,x,y)
 const style=el.style
 const ax=axis===undefined?(dx>0?'0%':dx===0?'-50%':'-100%'):axis
 for(const [k,v] of Object.entries({dx:dx+'px',dy:dy+'px',axis:ax,len:Math.hypot(dx,dy)+2+'px',ang:Math.atan2(dy,dx)+'rad'}))style.setProperty('--'+k,v)
}
function marker(name,action,hot,id){
 return `<button id="${id}" class="marker ${hot?'fav':''}" data-action="${action}"><span class="stem"></span><span class="node"></span><span class="tag">${name}${hot?icon('exit'):''}</span></button>`
}
function setup(){
 $('land').src=ART.map
 $('sea').style.backgroundImage='url('+ART.map+')'
 $('home').innerHTML=logo+'JAPAN'
 $('sound').innerHTML=icon('mute')
 $('full').innerHTML=icon('expand')
 if(!document.fullscreenEnabled)$('full').hidden=true
 $('list').innerHTML=icon('map')+'Destinations'
 setMotion()
 $('points').innerHTML=places.map((p,i)=>marker(p.title,'loc'+i,i===0,'pt'+i)).join('')

 $('pager').innerHTML=`<button aria-label="Previous destination" data-action="prev">${icon('back')}</button><button aria-label="Next destination" data-action="next">${icon('next')}</button><span id="count"></span>`
 $('turn').innerHTML=icon('turn',30)+'Drag to turn'
 $('dial').innerHTML=`<output for="hour" id="readout"></output><button data-action="am" aria-label="Daylight">${icon('sun')}</button><div class="rule"><div>${'<i></i>'.repeat(49)}<b></b></div><input type="range" id="hour" min="0" max="23.95" step=".05" value="15" aria-label="Time of day"></div><button data-action="pm" aria-label="Night">${icon('moon')}</button>`
 $('hour').oninput=e=>{velocity=0;aimHour=Number(e.target.value);hour=aimHour;paintDial();needsDraw=true}
 $('hour').onchange=()=>tone(aimHour>18?440:555)
 $('clouds').innerHTML=Array.from({length:11},()=>'<img alt="" draggable="false">').join('')
 for(const im of $('clouds').children)im.src=ART.cloud
 updateTrip()
 resize()
}
function resize(){
 W=innerWidth;H=innerHeight;narrow=W/H<1.06;wide=W/H>1.97
 root.classList.toggle('narrow',narrow)
 const ang=0
 const base=narrow?'portrait':'map'
 if($('land').dataset.base!==base){$('land').dataset.base=base;$('land').src=ART[base];$('sea').style.backgroundImage='url('+ART[base]+')'}
 const w=narrow?Math.min(H*.78,W):Math.min(W,H*1.98)
 const h=narrow?Math.min(H,W*2.23):Math.min(H,W*.81)
 chart={w,h,ang,ox:W*.5,oy:H*.5}
 const mask=wide||h<H||w<W?'linear-gradient(90deg,transparent,black 3%,black 97%,transparent),linear-gradient(0deg,transparent,black 3%,black 97%,transparent)':'none'
 Object.assign($('chart').style,{width:w+'px',height:h+'px',maskImage:mask,maskComposite:'intersect'})
 lastSea=-1
 drawChart()
 useGL?.resize?.()
 sizeFrame()
 needsDraw=true
}
function drawChart(k=1,biasX=0,biasY=0){
 const {w,h,ang,ox,oy}=chart, z=k,cx=ox+biasX,cy=oy+biasY
 position($('chart'),cx,cy)
 $('chart').style.transform=`translate(-50%,-50%) rotate(${ang}rad) scale(${z})`
 const cs=Math.cos(ang),sn=Math.sin(ang)
 places.forEach((p,i)=>{
   const [xx,yy]=narrow?[[.763,.45],[.62,.473],[.716,.258],[.097,.805]][i]:[p.x,p.y]
   const a=(xx-.5)*w*z,b=(yy-.5)*h*z,px=cx+a*cs-b*sn,py=cy+b*cs+a*sn
   const el=$('pt'+i),s=clamp(W*.032,29,72)
   let dx,dy
   if(narrow){
    dx=[4,-35,-38,32][i];dy=[Math.min(H*.15,110),-54,-23,-31][i]
   }else{
    dx=[s*1.45,-s*.78,-s*1.35,s*1.35][i];dy=[s*.4,-s*1.58,-s*.92,-s*1.23][i]
   }
   const bw=el.querySelector('.tag').offsetWidth
   if(px+dx+bw>W-14&&dx>0){dx=-Math.abs(dx);dy=i===0?56:dy}
   if(px+dx-bw<14&&dx<0){dx=Math.abs(dx)}
   if(py+dy<36)dy=Math.abs(dy)
   if(py+dy>H-36)dy=-Math.abs(dy)
   if(narrow&&i===0)label(el,px,py,-6,Math.min(H*.141,110),'-50%');else label(el,px,py,dx,dy)
   el.hidden=px<-4||py<-4||px>W+4||py>H+4
   p.screen=[px,py]
 })


}
function sizeFrame(){
 const tok=active===0
 const ratio=tok?1080/1456:2/3
 const w=narrow?Math.min(W*(useGL?.933:1.025),H*(W/H>.7?.61:.60)/.75):Math.min(W*.628,H*(tok?.988:1.095))
 const cx=W*(narrow?.5:.658),cy=narrow?H*(W/H>.72?.348:W/H>.59?.346:.351):H*.496
 frame={cx,cy,w:w/(tok?.765:.96),ratio,visible:w}
 const h=w*(tok?.76:.663)
 Object.assign($('object').style,{left:cx-w*.5+'px',top:cy-h*.5+'px',width:w+'px',height:h+'px'})
}
function setPage(p){
 page=p;root.dataset.page=p
 $('cityMotion').hidden=p==='map'||!continuous()
 for(const el of els)$(el).inert=(el==='atlas'?'map':el)!==page
 $('back').innerHTML=icon('back')+(p==='view'?current().title:'Map')
 $('gl').style.visibility=page==='model'||(page==='view'&&continuous())?'visible':'hidden'
 $('status').textContent=p==='map'?'Map of Japan':p==='view'?current().titleIn:current().title
 if(p!=='model'){root.classList.remove('night');root.style.color=''}
 $('note').hidden=true
 needsDraw=true
}
function placeInfo(){
 const p=current(),hstyle=p.title.length>6?'long':p.title.length>5?'med':''
 $('info').innerHTML=`<div class="index"><span lang="ja" class="jp">${p.jp}</span><i></i>${p.region}</div><h1 class="${hstyle}">${p.title}</h1><p>${p.description}</p><button class="cta" data-action="enter">${p.look} ${icon('exit')}</button>`
 $('count').innerHTML=`0${active+1}<i></i>04`
 $('details').innerHTML=`<div class="index"><span lang="ja" class="jp">${p.local}</span><i></i>${p.title} &nbsp; / &nbsp; ${String(p.hour).padStart(2,'0')}:00</div><h1>${p.titleIn}</h1><p>${p.tip}</p><div><button class="cta" data-action="save" id="save"></button><a class="guide" href="${p.link}" target="_blank" rel="noreferrer">Visitor guide ${icon('exit',17)}</a></div>`
 $('goNext').innerHTML=`<button data-action="next">${places[(active+1)%4].title} ${icon('next')}</button>`
 $('spots').innerHTML=marker(p.stop,'enter',true,'entrance')+`<button aria-label="About ${p.note[2]}" class="pininfo" id="more" data-action="note"><span>${icon('plus',18)}</span></button>`
 $('entrance').querySelector('.tag').insertAdjacentHTML('beforeend',`<span class="hourLabel">${String(p.hour).padStart(2,'0')}:00</span>`)
 $('object').setAttribute('aria-label',p.title+' miniature. Drag or use left and right arrows to turn and change the light.')
 sizeFrame();updateTrip();paintDial()
}
function updateTrip(){
 const savedNow=saved.includes(current().key)
 $('trip').innerHTML=icon('save')+'<span>My trip</span>'+(saved.length?'<b>'+saved.length+'</b>':'')
 $('trip').setAttribute('aria-label','My trip, '+saved.length+' saved')
 if($('save')){
  $('save').innerHTML=savedNow?icon('check')+'Saved to trip':icon('save')+'Save to trip'
  $('save').setAttribute('aria-pressed',String(savedNow))
 }
}
function save(key){
 const present=saved.includes(key)
 saved=present?saved.filter(v=>v!==key):[...saved,key]
 try{localStorage.setItem('japan.miniature.1',JSON.stringify(saved))}catch{}
 updateTrip();tone(present?330:740)
 $('status').textContent=present?'Removed from trip':'Saved to trip'
}
function drawer(kind){
 const trip=kind==='trip'
 let list=trip?saved.map(id=>places.find(p=>p.key===id)):places
 $('drawerContent').innerHTML=`<div class="drawerTop">${logo}<button data-action="close" aria-label="Close panel">${icon('close')}</button></div>
 <div class="index">JAPAN <i></i> 日本</div><h2>${trip?'My trip':'Destinations'}</h2>
 ${list.map(p=>`<div class="row"><button data-action="${trip?'visit':'loc'}${places.indexOf(p)}"><img alt="" src="${ART[p.key]}"><div><b>${trip?p.stop:p.title}</b><small>${trip?p.title:p.theme}</small></div>${trip?'':'<span class="fl">'+icon('next')+'</span>'}</button>${trip?`<button aria-label="Remove ${p.stop}" data-action="remove${places.indexOf(p)}">${icon('minus')}</button>`:''}</div>`).join('')}
 ${list.length?'':`<p>Save a place from a street or landscape view to keep it here for your trip.</p><button class="cta" data-action="list">Find a place ${icon('next')}</button>`}`
 if(!$('drawer').open)$('drawer').showModal()
}
function note(){
 if(!$('note').hidden){$('note').hidden=true;return}
 const btn=$('more').getBoundingClientRect(),n=current().note
 $('note').innerHTML=`<button data-action="note" aria-label="Close place note">${icon('close',17)}</button><strong>${n[2]}</strong>${n[3]}<br><a href="${n[4]}" target="_blank" rel="noreferrer">Visitor guide ${icon('exit',16)}</a>`
 $('note').hidden=false
 position($('note'),clamp(btn.x+44,12,W-$('note').offsetWidth-14),clamp(btn.y-38,12,H-$('note').offsetHeight-16))
}
function paintDial(){
 const n=Math.round(hour*12)*5%1440
 $('readout').textContent=String(Math.floor(n/60)).padStart(2,0)+':'+String(n%60).padStart(2,0)
 $('hour').setAttribute('aria-valuetext',$('readout').textContent)
 $('hour').value=hour
 $('dial').style.setProperty('--at',hour/24*100+'%')
}
async function prepare(i){
 const k=places[i].key
 if(!ready[k])ready[k]=useGL?useGL.prepare(k):Promise.all([k,k+'pm',k+'in'].map(load))
 return ready[k]
}
let warmTimer
function anticipate(event){
 if(locked||page!=='map'||!useGL)return
 const el=event.target.closest('#points .marker')
 if(!el)return
 const i=Number(el.id.slice(2))
 clearTimeout(warmTimer)
 warmTimer=setTimeout(async()=>{
  if(locked||page!=='map'||!useGL)return
  await prepare(i)
  if(locked||page!=='map'||!useGL)return
  useGL.show(places[i].key)
  useGL.render({...frame,cx:W/2,cy:H/2,w:W*.5,yaw:0,pitch:0,dark:0,t:clock,cityTime,skiTime,lakeTime,reefTime,depart})
 },80)
}
$('points').addEventListener('pointerover',anticipate)
$('points').addEventListener('focusin',anticipate)
function streetCamera(){
 const w=Math.max(W,H*1.6)*(narrow?1.1:1.06)
 const offset=clamp((w/W-1)/.74)
 const cx=active===0?(narrow?.325:.5)*W:Math.max(W-w*.49,W*.5+w*(.5-[.55,.674,.246,.806][active])*offset)
 return {w,cx,cy:H*.5,ratio:.625}
}
let seaTime=0,lastSea=-1,preference=standard.matches,paused=preference
let swell=useGL?createSea($('waves')):null
let velocity=0
function setMotion(){
 root.classList.toggle('stillMap',paused)
 $('motion').hidden=!swell
 $('cityMotion').setAttribute('aria-label',paused?'Play motion':'Pause motion')
 $('motion').innerHTML=(paused?icon('play'):'<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="1" width="3.5" height="14" rx="1"/><rect x="9.5" y="1" width="3.5" height="14" rx="1"/></svg>')+(paused?'Play motion':'Pause motion')
 $('cityMotion').innerHTML=$('motion').firstElementChild.outerHTML
}
function syncPreference(value){
 if(value===preference)return
 preference=paused=value
 velocity=0
 setMotion()
}
standard.addEventListener('change',e=>syncPreference(e.matches))
function backdrop(d,dive=0){
 const sky=[[249,245,237],[248,218,191],[166,161,188],[54,61,104],[12,13,17]]
 const i=Math.min(3,Math.floor(d*4))
 const mixColour=rgb=>'rgb('+rgb.map(Math.round).join(',')+')'
 const base=sky[i].map((v,j)=>mix(v,sky[i+1][j],d*4-i))
 if(!dive)return mixColour(base)
 const grade=rgb=>mixColour(rgb.map((v,j)=>mix(base[j],v,sm(.41,.75,dive))))
 return 'linear-gradient('+grade([12,13,17])+', '+grade([24,50,98])+' 53%, '+grade([130,97,83])+')'
}
function renderStreet(k,amount){
 const p=current(),{w,cx,cy}=streetCamera()
 const img=$('fallback')
 const sc=active===3?1:1+.052*(1-k)
 const dx=clamp((page==='view'?angle:0)*(narrow?1.36:.048)*w,W-cx-w/2,w/2-cx)
 const dy=(page==='view'?tilt:0)*.047*w
 if(img.dataset.key!==p.key+'in'){
  img.dataset.key=p.key+'in'
  img.style.background='url('+ART[p.key+'in']+') center / cover'
 }
 Object.assign(img.style,{width:w+'px',height:w*.625+'px',left:cx-w/2+'px',top:cy-w*.3125+'px',opacity:String(amount),zIndex:'1',transform:'translate('+dx+'px,'+dy+'px) scale('+sc+')'})
}
function draw(t,opt={}){
 if(page==='map'&&!opt.w)return
 if(page==='view'){
  if(!continuous()){renderStreet(1,1);return}
  opt={dive:1,panX:angle,panY:tilt,yaw:0,pitch:0}
 }
 const p=current(),d=Math.max(sm(15.8,20,hour),1-sm(4.5,7,hour))
 let params={...frame,yaw:angle,pitch:tilt,dark:d,t,cityTime,reefTime,skiTime,lakeTime,morning:1-sm(7,12,hour),depart,...opt}
 const {cx,cy,w,ratio,dive=0}=params
 const sky=active===0?'linear-gradient(#081332,#283858 39%,#ffc591)':active===1?'linear-gradient(#88ade0,#ffcca5 54%,#4e707f)':active===2?'linear-gradient(#3064a6,#d5e8fa 50%,#f5fafc)':'linear-gradient(#50b7ed,#bafafa 38%,#107a86)'
 $('studio').style.background=continuous()?backdrop(d,active===0?dive:0):dive>.4?sky:backdrop(d)
 root.classList.toggle('night',d>.52)
 root.style.color=d>.52||page==='view'?'#fffdf6':'#171819'
 if(useGL){
  useGL.show(p.key);useGL.render(params)
  const shade=$('contact')
  if(dive<.34){
   const polygon='polygon('+[[50,-9,50],[-50,-9,50],[-50,-9,-50],[50,-9,-50]].map(v=>useGL.project(v).map(x=>x+'px').join(' ')).join(',')+')'
   shade.firstElementChild.style.clipPath=polygon
   shade.style.transform='translate(-3px,6px)'
   shade.style.opacity=(1-sm(.06,.34,dive))*(1-.72*d)*.7*(opt.arrive??1)
  }else set('contact',0)
 }else{
  const id=p.key+(d>.5?'pm':''),ss=$('fallback').style
  $('studio').style.background=d>.5?'#0a0b10':active===0?'#faf6ef':'#fbe9de'
  if($('fallback').dataset.key!==id){ss.background='url('+ART[id]+') center / 100% 100% no-repeat';$('fallback').dataset.key=id}
  let m=active===0&&d>.5?.835:1
  Object.assign(ss,{width:w*m+'px',height:w*ratio*m+'px',left:cx-w*m*.5+'px',top:cy-w*ratio*m*.5+'px',transform:'',zIndex:''})
 }
 if(dive>0)return
 const proj=k=>useGL?useGL.project(k):[cx+(p[k][0]-.5)*w,cy+(p[k][1]-.5)*w*ratio]
 const [a,b]=proj('pin'),[x,y]=proj('note')
 let height=narrow?38:clamp(frame.visible*.074,44,87)
 const bw=$('entrance').querySelector('.tag').offsetWidth
 const leftLimit=Math.max(bw*.5+10,narrow?10:W*.32+bw*.5)
 if(active===1&&useGL&&Math.cos(angle)>.42)height=-height*(narrow?.84:.83)
 const edge=active===0?(narrow?-.62:-.89)*bw*sm(.1,.85,Math.cos(angle)):active===1&&useGL?.33*bw*sm(.3,.86,Math.cos(angle)):0
 const offset=clamp(a+edge,leftLimit,W-12-bw*.5)-a
 if(Math.abs(a+offset-x)<bw*.5+30&&Math.abs(b-height-y)<43)height=-height
 if(b-height<Math.max(68,H*.12))height=-Math.abs(height)
 label($('entrance'),a,b,offset,-height,'-50%')
 const more=$('more')
 const xmin=(narrow?0:W*.315)+23,xmax=W-23
 const ymin=72,ymax=(narrow?H*.576:H-86)
 const clear=(X,Y)=>X>=xmin&&X<=xmax&&Y>=ymin&&Y<=ymax&&
  (Math.abs(X-a)>46||Math.abs(Y-b)>46)&&
  (Math.abs(X-a-offset)>bw/2+26||Math.abs(Y-b+height)>44)
 let X=clamp(x,xmin,xmax),Y=clamp(active===1&&useGL?y-(narrow?33:48):y,ymin,ymax)
 if(!clear(X,Y)){
   const side=x<a?-1:1
   const options=[[a+side*51,b],[a-side*51,b],[a,b+51],[a,b-51],[a+offset+side*(bw/2+30),b-height],[a+offset-side*(bw/2+30),b-height],[X,b-height-51],[X,b-height+51],[X,b+99],[X,b-99]]
   const cost=point=>Math.hypot(point[0]-x,point[1]-y)
   const best=options.filter(v=>clear(...v)).sort((l,r)=>cost(l)-cost(r))[0]
   if(best)[X,Y]=best
 }
 position(more,X,Y)
 more.style.setProperty('--wire',Math.max(0,Math.hypot(x-X,y-Y)-3)+'px')
 more.style.setProperty('--bearing',Math.atan2(y-Y,x-X)+'rad')
}
const art=()=>useGL?'gl':'fallback'
function advance(rad){
 target+=rad
 const h=aimHour+rad*24/(Math.PI*2)
 aimHour=((h%24)+24)%24
}
function loop(ms){
 syncPreference(standard.matches)
 const dt=clamp((ms-prev)/1000,0,.08)
 clock=ms/1000;prev=ms
 if(page==='map'&&swell&&!document.hidden&&$('land').complete){
  if(!paused)seaTime+=dt
  if(lastSea<0||!paused&&ms-lastSea>=31){
   try{swell($('land'),seaTime);lastSea=ms}
   catch(e){swell=null;setMotion();console.error(e)}
  }
 }
 if(live()){
   if(active===1)lakeTime+=dt
   else if(active===2)skiTime+=dt
   else if(active===3)reefTime+=dt
   else{
    cityTime+=dt
    if(released)depart+=dt
   }
 }
 if(!locked&&page!=='map'){
   if(!down&&page==='model'&&Math.abs(velocity)>.023){
    advance(velocity*(1-Math.exp(-dt*5.4))/5.4)
    velocity*=Math.exp(-dt*5.4)
   }
   const moving=Math.abs(target-angle)+Math.abs(targetTilt-tilt)+Math.abs(hour-aimHour)>.0001
   const speed=reduced()?1:1-Math.exp(-dt*(down?32:13))
   if(moving||needsDraw){
    angle=mix(angle,target,speed);tilt=mix(tilt,targetTilt,speed)
    const delta=(aimHour-hour+36)%24-12
    hour= Math.abs(delta)<.002?aimHour:(hour+delta*speed+24)%24
    paintDial();draw(clock);needsDraw=false
   }
   else if(live())draw(clock)
   if(!down&&Math.abs(target-angle)<.04)root.classList.remove('turning')
 }
 requestAnimationFrame(loop)
}

let abortIntro=false
function animate(ms,fn,breakTest){
 return new Promise(resolve=>{
  if(reduced()||ms<1){fn(1);resolve();return}
  const start=performance.now()
  function run(now){
    let p=clamp((now-start)/ms)
    if(breakTest&&breakTest())p=1
    fn(p)
    if(p>=1)resolve();else requestAnimationFrame(run)
  }
  run(start)
 })
}
const clouds=[
 [-.41,-.31,1.17, .08,-12],[.36,.36,1.38,.01,-164],[-.47,.30,1.26,.16,20],[.43,-.26,1.34,.20,167],
 [-.33,.09,1.05,.25,-34],[.24,.27,1.1,.21,15],[-.07,-.30,1.01,.28,15],[.38,.01,1.32,.19,207],
 [-.23,-.08,.93,.38,31],[.16,.05,1.48,.46,-20],[-.02,.18,1.67,.39,11]]
function fly(p){
 const q=clamp(p)
 if(q>=1){set('clouds',0);return}
 set('clouds',1)
 const d=Math.max(W,H*1.2)
 $('clouds').style.background=`rgba(242,242,239,${(1-sm(0,.54,q))*.72})`
 for(let i=0;i<clouds.length;i++){
  let [x,y,w,t,r]=clouds[i],z=1/(1.16-.87*q-t*q*1.45),el=$('clouds').children[i]
  if(z<=0||z>=5){el.style.opacity=0;continue}
  const v=z*(.89+q*.47)
  el.style.width=d*w+'px'
  el.style.transform=`translate3d(${W*.5+x*d*v-d*w*.5}px,${H*.5+y*d*v*.78-d*w*.25}px,0) rotate(${r+(i%2?-1:1)*q*7}deg) scale(${v})`
  el.style.opacity=(1-sm(.9-t*.82,1-t*.62,q))
 }
}
function mapChrome(op){
 for(const id of ['points','mapActions','cover','bar'])set(id,op)
}
async function intro(){
 locked=true;abortIntro=false
 root.classList.add('busy')
 $('skip').hidden=reduced()
 set('atlas',1);set('studio',0);set('model',0);set('view',0);set(art(),0)
 setPage('map');mapChrome(0);fly(0)
 await Promise.all([load('map'),load('portrait'),load('cloud')])
 await animate(1950,t=>{
  const q=sm(.02,.96,t)
  fly(t)
  mapChrome(sm(.62,.93,t))
  $('chart').style.opacity=String(.52+q*.48)
  $('points').style.transform=`translateY(${(1-sm(.68,.96,t))*19}px)`
 },()=>abortIntro)
 $('skip').hidden=true
 root.classList.remove('busy');locked=false
}
function startMove(){velocity=0;root.classList.remove('turning');locked=true;$('skip').hidden=true;down=null;$('note').hidden=true;root.classList.add('busy')}
function endMove(){locked=false;needsDraw=true;root.classList.remove('busy')}
function pose(value=0,h=15){
 target=angle=value;tilt=targetTilt=0;hour=aimHour=h
 paintDial()
}
function holdScene(){
 const old=document.createElement('canvas')
 const src=$('gl')
 old.width=useGL?src.width:W
 old.height=useGL?src.height:H
 const ctx=old.getContext('2d')
 if(page==='model'){
   ctx.fillStyle=$('studio').style.backgroundColor
   ctx.fillRect(0,0,old.width,old.height)
 }
 if(page==='view'&&!continuous()){
   const im=$('fallback');old.style.background=im.style.background
 }else if(useGL){
   draw(clock)
   if(page==='view'&&continuous())old.style.background=$('studio').style.background
   ctx.drawImage(src,0,0)
 }else{
   old.style.background=$('fallback').style.background
 }
 Object.assign(old.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'})
 $('studio').before(old)
 set('contact',0);set('gl',0);set('fallback',0);set('studio',0)
 return old
}
async function arriveFromMap(i,instant){
 const [x,y]=places[i].screen
 active=i
 tone(370)
 placeInfo()
 pose(0,15)
 set('model',0)
 set('view',0)
 set('studio',0)
 set(art(),0)
 $(art()).style.visibility='visible'
 draw(clock,{w:frame.w,arrive:0})
 await animate(instant?0:mapDuration,t=>{
  const m=lift(t,x,y,frame)
  if(t<.77){
   drawChart(m.zoom,m.x-chart.ox-m.zoom*(x-chart.ox),m.y-chart.oy-m.zoom*(y-chart.oy))
  }
  if(page==='map'){
   mapChrome(m.labels)
   if(t>=.44)setPage('model')
  }
  draw(clock,{cx:m.x,cy:m.y,w:frame.w*m.scale,yaw:m.yaw,arrive:m.cast})
  set('studio',m.cover)
  set(art(),m.item)
  if(page==='model'){
   set('bar',m.tools)
   set('model',m.info)
   $('info').style.translate='0 '+(1-m.info)*32+'px'
  }
 })
 set('atlas',0)
 endMove()
}
async function gotoModel(i,instant=false){
 const before=page,fromMap=before==='map',same=active===i&&before==='view'
 startMove()
 await prepare(i)
 if(same)return rise(instant)
 if(fromMap)return arriveFromMap(i,instant)
 const hold=holdScene()
 {
  const sign=i===(active+1)%4?1:-1
  await animate(instant?0:340,t=>{
    let q=ease(t)
    set(before,1-q)
    hold.style.transform='scale('+(1+.066*q)+') translateX('+(-1.8*q*sign)+'%)'
    set('bar',1-q)
  })
 }
 active=i
 set('atlas',0);set('view',0);set('studio',0)
 $('fallback').style.zIndex='';$('fallback').style.transform=''
 setPage('model');placeInfo()
 pose(0,15)
 const speed=instant?0:600
 await animate(speed,t=>{
  const q=cubic(t)
  angle=(1-q)*-.435
  const w=frame.w*mix(.88,1,q)
  const cx0=frame.cx+W*.12
  const cy0=H*.55
  draw(clock,{cx:mix(cx0,frame.cx,q),cy:mix(cy0,frame.cy,q),w})
  if(hold)set('studio',sm(0,.80,t))
  set(art(),sm(.05,.76,t));set('bar',sm(.17,.64,t));set('model',sm(.29,.83,t))
  $('info').style.translate=`0 ${(1-q)*60}px`
 })
 hold?.remove();endMove()
}
function flight(k){
 const back=backFromInside,p=current()
 const path=approach(k,back.angle)
 const light=continuous()?path.light:sm(0,.43,k)
 hour=(back.hour+((p.hour-back.hour+36)%24-12)*light+24)%24
 angle=path.yaw
 tilt=back.tilt*path.tilt
 paintDial()
 const dive=continuous()?path.dive:sm(.24,1,k)
 draw(clock,{dive})
 if(useGL){set('gl',1);set('fallback',0)}else set('fallback',1-sm(.41,.89,k))
 set('model',1-sm(.03,.25,k))
 set('bar',1-sm(.02,.2,k))
}
async function enter(instant=false){
 if(page!=='model')return
 startMove()
 backFromInside={angle,hour:Math.abs(aimHour-hour)<.06?aimHour:hour,tilt}
 const p=current()
 if(continuous()&&active===0)released=true
 tone(523)
 await animate(instant?0:continuous()?active===3?diveDuration:active===2?skiDuration:active===1?lakeDuration:duration:1620,flight)
 setPage('view');pose(0,p.hour);set('studio',+continuous());set('gl',+continuous());set('contact',0)
 draw(clock)
 await animate(instant?0:565,t=>{
   if(live())draw(clock)
   set('view',sm(.12,.91,t));set('bar',sm(0,.7,t))
   $('details').style.translate='0 '+(1-cubic(t))*34+'px'
 })
 endMove()
}
async function rise(instant){
 const b=backFromInside
 const startX=angle,startY=tilt
 await animate(instant?0:320,t=>{
  const pan=1-ease(t)
  angle=startX*pan;tilt=startY*pan
  draw(clock)
  set('view',1-t);set('bar',1-t)
 })
 setPage('model');set('studio',1)
 await animate(instant?0:continuous()?active===3?2940:active===2?2720:active===1?2280:1720:1260,t=>flight(1-t))
 if(useGL)set('fallback',0)
 $('fallback').style.zIndex=''
 pose(b.angle,b.hour);tilt=targetTilt=b.tilt
 draw(clock);endMove()
}
async function home(fast=false){
 if(page==='map')return
 startMove()
 drawChart();mapChrome(0);set('bar',1);set('atlas',1)
 await animate(fast?0:530,t=>{
  set('bar',1-t);set(page,1-t);set('gl',1-t);set('studio',1-t)
  if(page==='view'&&!continuous()||!useGL)set('fallback',1-t)
  set('contact',0)
 })
 setPage('map');set('atlas',1);set('gl',0);set('studio',0);set('fallback',0)
 $('fallback').style.zIndex=''
 await animate(fast?0:370,t=>mapChrome(cubic(t)))
 endMove()
}

let audio=null,sound=false
function tone(hz,duration=.55){
 if(!sound||!audio)return
 const ctx=audio,time=ctx.currentTime
 for(const [mul,volume,delay] of [[1,.05,0],[1.5,.018,.08],[2,.011,.014]]){
  const gain=ctx.createGain(),o=ctx.createOscillator(),t=time+delay
  o.frequency.value=hz*mul;o.connect(gain);gain.connect(ctx.destination)
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.014)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.start(t);o.stop(t+duration+.03)
 }
}
function markClock(h){velocity=0;aimHour=h;tone(h>=18?440:550)}

function goBack(){
 if($('drawer').open){$('drawer').close();return}
 if(!$('note').hidden){$('note').hidden=true;return}
 if(page==='view')gotoModel(active)
 else if(page==='model')home()

}
async function act(a){
 if(a==='skip'){abortIntro=true;return}

 if(locked)return

 if(!a)return
 if(a.startsWith('remove')){save(places[+a.slice(-1)].key);drawer('trip');return}
 if(a==='list'||a==='trip'){drawer(a);return}
 if($('drawer').open)$('drawer').close()
 if(a==='note'){note();return}
 $('note').hidden=true
 if(a.startsWith('loc'))return gotoModel(+a.slice(-1))
 if(a.startsWith('visit')){const i=+a.slice(-1);await gotoModel(i,true);return enter()}
 switch(a){
  case 'motion':paused=!paused;setMotion();return
  case 'home':return home()
  case 'back':return goBack()
  case 'prev':return gotoModel((active+3)%4)
  case 'next':return gotoModel((active+1)%4)
  case 'save':return save(current().key)
  case 'enter':return enter()

  case 'pm':return markClock(20)
  case 'am':return markClock(10)
  case 'audio':
   audio??=new AudioContext()
   await audio.resume();sound=!sound;tone(659)
   $('sound').innerHTML=icon(sound?'speaker':'mute')
   $('sound').setAttribute('aria-label',sound?'Turn sound off':'Turn sound on')
   return
  case 'full':
   if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()
   return
 }
}
let suppressSpot=false
addEventListener('pointermove',e=>{
 if(locked||$('drawer').open||page==='map')return
 if(!down){
  if(!reduced()&&e.pointerType==='mouse'&&page==='view'){
   target=(e.clientX/W-.5)*.68;targetTilt=(e.clientY/H-.5)*.24
  }
  return
 }
 if(down.id!==e.pointerId)return
 const dx=e.clientX-down.x,dy=e.clientY-down.y
 if(down.spot&&!suppressSpot){
   if(Math.hypot(dx,dy)<6)return
   suppressSpot=true
   $('object').setPointerCapture(down.id)
 }
 if(page==='view'){
  target=clamp(down.angle+dx/W*.79,-.4,.4);targetTilt=clamp(down.tilt+dy/H*.36,-.15,.15)
 }else if(useGL){
   const rad=dx/Math.max(320,frame.visible)*3.95
   const step=rad-down.last
   if(Math.abs(dx)+Math.abs(dy)>3)root.classList.add('turning')
   const dt=Math.max(.009,(e.timeStamp-down.ms)/1000)
   down.speed=mix(down.speed,clamp(step/dt,-6,6),.58)
   down.last=rad;down.ms=e.timeStamp
   advance(step)
   targetTilt=clamp(down.tilt+dy/H*.52,-.132,.22)
 }else aimHour=clamp(down.hour+dx/W*20,0,23.95)
})
addEventListener('pointerdown',e=>{
 suppressSpot=false
 const spot=page==='model'&&e.target.closest('#spots button')
 if(locked||!spot&&e.target.closest('a,button,input,dialog,#note'))return
 $('note').hidden=true
 if(page==='map'||(page==='model'&&!spot&&!e.target.closest('#object')))return
 if(!spot&&e.target.setPointerCapture)e.target.setPointerCapture(e.pointerId)
 velocity=0;target=angle;aimHour=hour
 down={spot,x:e.clientX,y:e.clientY,id:e.pointerId,last:0,speed:0,ms:e.timeStamp,angle,tilt,hour}
})
for(const event of ['pointerup','pointercancel','blur'])addEventListener(event,e=>{
 if(!down)return
 if(!reduced()&&page==='model'&&e.type==='pointerup'&&e.timeStamp-down.ms<85)velocity=down.speed*.9
 down=null
})
addEventListener('wheel',e=>{
 if(locked||page!=='model'||$('drawer').open||e.ctrlKey)return
 velocity=0;$('note').hidden=true
 advance(clamp((e.deltaX+e.deltaY)*.004,-.54,.54))
},{passive:true})

addEventListener('click',e=>{
 if(suppressSpot&&e.detail>0){suppressSpot=false;return}
 let button=e.target.closest('[data-action]')
 if(button)act(button.dataset.action)
 else if(e.target===$('drawer')){if(e.clientX<$('drawer').getBoundingClientRect().left)$('drawer').close()}
 else if(!e.target.closest('#note'))$('note').hidden=true
})
document.addEventListener('fullscreenchange',()=>{$('full').innerHTML=icon(document.fullscreenElement?'collapse':'expand');$('full').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Enter full screen')})
addEventListener('keydown',e=>{
 if($('drawer').open||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='Escape'){
  if(locked)abortIntro=true
  else goBack()
  return
 }
 if(locked||e.target.matches('input'))return

 const key=e.key.toLowerCase()
 if(key==='f')act('full')

 if(key==='r'){if(page==='map')intro();else home().then(intro)}
 if(key==='m')home()
 if(key==='n'&&page==='model')markClock(aimHour>=18?12:20)
 if(key==='enter'&&!e.target.matches('a,button'))act(page==='map'?'loc0':page==='model'?'enter':'back')
 if(key==='arrowright'||key==='arrowleft'){
  const sign=key==='arrowright'?1:-1
  if(page==='model'&&e.target===$('object')){
    velocity=0;advance(sign*Math.PI/4)
  }else act(sign>0?'next':'prev')
 }
 if(/^[1-4]$/.test(key))gotoModel(Number(key)-1)
})
addEventListener('resize',resize)
$('gl').addEventListener('webglcontextlost',e=>{
 e.preventDefault();useGL=null;$('cityMotion').hidden=true;set('gl',0);set('fallback',page==='map'?0:1);needsDraw=true
})
setup()
requestAnimationFrame(loop)
async function init(){
 document.body.classList.toggle('basic',!useGL)
 $('skip').hidden=true
 const route=places.findIndex(p=>location.hash==='#'+p.key)
 await Promise.all([load('map'),load('portrait'),load('cloud'),document.fonts.ready])
 const first=prepare(Math.max(route,0))
 if(route>=0){await first;await gotoModel(route,true)}
 else if(!params.has('still'))await intro()
 else $('skip').hidden=true
 await first

 root.dataset.ready='yes'
}
init().catch(e=>{console.error(e);$('skip').hidden=true;endMove()})
