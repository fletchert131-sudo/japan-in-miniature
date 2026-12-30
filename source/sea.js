
const TAU = Math.PI * 2
const SIN_VIEW = 0.62
const TRAIL = 30
const TRAIL_SECONDS = 16

const LAYOUTS = {
  wide: {
    ref: 1572,
    erase: [
      [245, 332, 306, 312, 15], [305, 292, 305, 336, 14],
      [1000, 790, 1112, 752, 13], [1121, 722, 1121, 778, 15],
      [1474, 84, 1532, 64, 13]
    ],
    clouds: [
      [[0, 0], [.285, 0], [.29, .08], [.21, .155], [.12, .168], [0, .195]],
      [[.47, 1], [.51, .92], [.6, .85], [.68, .82], [.75, .8], [.77, .755], [.87, .7], [.93, .63], [.95, .6], [1, .58], [1, 1]]
    ],
    boats: [
      { mesh: 0, size: 28, c: [.36, .3], u: [.17, -.012], v: [0, .034], period: 190, phase: 2.75 },
      { mesh: 0, size: 29, c: [.55, .8], u: [.15, -.03], v: [0, .034], period: 170, phase: .75 },
      { mesh: 1, size: 21, c: [.92, .42], u: [.045, 0], v: [0, .1], period: 100, phase: 4.4 }
    ]
  },
  tall: {
    ref: 863,
    erase: [
      [186, 756, 238, 736, 11], [241, 712, 241, 756, 13],
      [580, 1144, 680, 1104, 11], [686, 1074, 686, 1118, 14],
      [764, 350, 815, 324, 11]
    ],
    clouds: [
      [[0, .125], [.05, .13], [.1, .155], [.3, .165], [.44, .19], [.42, .205], [.33, .225], [.28, .26], [.2, .28], [.08, .285], [0, .295]],
      [[.05, 1], [.07, .965], [.17, .935], [.33, .91], [.34, .875], [.47, .845], [.58, .82], [.7, .805], [.63, .8], [.62, .78], [.7, .76], [.78, .755], [.77, .725], [.87, .695], [1, .67], [1, 1]]
    ],
    boats: [
      { mesh: 0, size: 33, c: [.33, .365], u: [.17, -.012], v: [0, .024], period: 125, phase: 2.2 },
      { mesh: 0, size: 34, c: [.66, .655], u: [.2, -.018], v: [0, .024], period: 140, phase: .8 },
      { mesh: 1, size: 24, c: [.66, .125], u: [.22, -.01], v: [0, .028], period: 130, phase: 5.2 }
    ]
  }
}

const WAVES = [
  [118, -.10, .16], [74, .34, .20], [47, -.42, .22], [31, .16, .20],
  [21, -.70, .17], [14.5, .62, .14], [10, -.22, .10]
].map(([length, turn, slope]) => {
  const k = TAU / length, angle = -.55 + turn
  return { x: Math.cos(angle) * k, y: Math.sin(angle) * k, speed: Math.sqrt(10.9 * k), slope }
})

const SCREEN_VS = `#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`

const COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uImage,uLow,uMask,uNoise;
uniform vec2 uSize;
uniform float uTime;
float nz(vec2 p){
  vec2 i=floor(p),f=p-i;
  f=f*f*(3.-2.*f);
  return textureLod(uNoise,(i+f+.5)/256.,0.).r;
}
`

const SEA_FS = COMMON + `
in vec2 uv;
out vec4 o;
uniform vec4 uWave[7];
uniform float uFlow;

vec3 detail(vec2 q,vec2 gx,vec2 gy){
  return (textureGrad(uImage,q,gx,gy).rgb-textureLod(uLow,q,0.).rgb)*textureLod(uMask,q,0.).a;
}

float glints(vec2 q,vec2 cell,vec2 sigma,int seed,float threshold){
  vec2 g=q/cell;
  g.x+=.5*mod(floor(g.y),2.);
  ivec2 c=ivec2(floor(g));
  vec4 r=texelFetch(uNoise,(c+seed)&255,0);
  float u=uTime*(.20+.34*r.x)+r.y*19.;
  float k=floor(u),f=u-k;
  int ki=int(k);
  vec4 z=texelFetch(uNoise,(c*3+ivec2(ki*7+seed,ki*13))&255,0);
  vec2 at=.3+.4*z.xy+(f-.5)*vec2(.14,-.08);
  vec2 d=(fract(g)-at)*cell/(sigma*(.7+.7*z.w));
  return exp(-dot(d,d))*pow(sin(3.14159*f),3.)*smoothstep(threshold,1.,z.z);
}

void main(){
  vec2 gx=dFdx(uv),gy=dFdy(uv);
  vec4 mask=textureLod(uMask,uv,0.);
  float shore=mask.r*32.;
  float alpha=smoothstep(2.5,7.,shore);
  if(alpha<.003){o=vec4(0.);return;}

  vec2 P=uv*uSize;
  vec2 Q=vec2(P.x,P.y*1.6);
  vec2 wind=vec2(.853,-.522);

  vec2 bend=vec2(nz(Q*.011+uTime*vec2(.021,-.013)),nz(Q*.011+vec2(71.,37.)-uTime*vec2(.017,.011)))-.5;
  vec2 W=Q+bend*30.;
  vec2 slope=vec2(0.);
  for(int i=0;i<7;i++){
    vec4 w=uWave[i];
    slope+=normalize(w.xy)*w.w*cos(dot(w.xy,W)+w.z);
  }
  slope*=.55+.9*nz(Q*.017-wind*uTime*.09);

  vec2 s1=vec2(.085,.17),s2=vec2(.19,.34);
  vec2 q1=(W-wind*uTime*7.)*s1,q2=(W-vec2(.97,-.24)*uTime*4.6)*s2+43.;
  float a0=nz(q1),b0=nz(q2);
  vec2 ripple=vec2(nz(q1+vec2(.35,0.))-a0,nz(q1+vec2(0.,.35))-a0)*1.5
             +vec2(nz(q2+vec2(.35,0.))-b0,nz(q2+vec2(0.,.35))-b0)*1.1;
  slope+=ripple;
  float shade=dot(slope,vec2(-.80,-.60));

  vec3 low=textureLod(uLow,uv+slope*2./uSize,0.).rgb;
  float sunny=smoothstep(.07,.32,low.r);

  float offset=nz(P*.012+9.);
  float pa=fract(uFlow+offset),pb=fract(pa+.5);
  float wa=1.-abs(2.*pa-1.),wb=1.-wa;
  vec2 push=wind*vec2(1.,.625)*17.;
  vec2 jitter=slope*1.6;
  vec3 det=detail(uv-(push*(pa-.5)+jitter)/uSize,gx,gy)*wa
          +detail(uv-(push*(pb-.5)+jitter)/uSize,gx,gy)*wb;
  det/=sqrt(wa*wa+wb*wb);
  float shimmer=.45+1.05*smoothstep(.28,.72,nz(Q*.07-wind*uTime*.55));
  det=min(det,0.)+max(det,0.)*shimmer;

  vec3 col=low*(1.+.34*shade)+det;
  col+=vec3(.012,.036,.058)*max(shade,0.);
  col*=1.-.10*smoothstep(.48,.80,nz(P*.0045-vec2(uTime*.018,-uTime*.007)));

  float crest=.40+.85*smoothstep(-.15,.55,shade);
  float threshold=mix(.80,.30,sunny);
  float spark=glints(Q,vec2(19.,13.),vec2(2.5,1.25),11,threshold)
             +glints(Q+vec2(7.,5.),vec2(29.,19.),vec2(4.1,1.55),97,threshold+.05)
             +.8*glints(Q+vec2(3.,11.),vec2(12.,9.),vec2(1.5,1.),173,threshold+.08);
  spark*=crest*mix(.62,1.15,sunny)*smoothstep(6.,14.,shore);
  vec3 glow=mix(vec3(.72,.87,1.),vec3(1.,.84,.64),sunny);
  col=clamp(col,0.,1.);
  col+=glow*min(spark,1.)*(1.-col*.7);

  float lap=smoothstep(.45,1.,sin(shore*.52+uTime*1.05+nz(P*.05)*7.));
  lap*=smoothstep(25.,9.,shore)*smoothstep(.30,.70,nz(P*.085+uTime*.05));
  col+=vec3(.10,.19,.19)*lap;

  o=vec4(clamp(col,0.,1.)*alpha,alpha);
}`

const CLOUD_FS = COMMON + `
in vec2 uv;
out vec4 o;
uniform vec4 uDrift;
uniform float uTall;

float fbm(vec2 p){
  float v=0.,a=.5;
  for(int i=0;i<4;i++){v+=a*nz(p);p=mat2(1.62,1.18,-1.18,1.62)*p+17.3;a*=.5;}
  return v/.9375;
}

void main(){
  vec2 gx=dFdx(uv),gy=dFdy(uv),P=uv*uSize;
  float second=uTall>.5?step(.5,uv.y):step(1.,uv.x+uv.y);
  vec2 drift=mix(uDrift.xy,uDrift.zw,second);

  vec2 roll=(vec2(nz(P*.012+uTime*vec2(.045,.020)),nz(P*.012+vec2(53.,19.)-uTime*vec2(.025,.040)))-.5)*15.
           +(vec2(nz(P*.036-uTime*vec2(.07,.03)),nz(P*.036+vec2(29.,83.)+uTime*vec2(.05,.06)))-.5)*4.5;
  vec2 q=uv-drift+roll/uSize;
  q=1.-abs(1.-abs(q));

  vec4 mask=textureLod(uMask,q,0.);
  vec3 img=textureGrad(uImage,q,gx,gy).rgb;
  vec3 under=textureLod(uLow,q,0.).rgb;
  float a=max(mask.b,mask.g*smoothstep(.12,.36,img.r));
  float tear=.6*nz(P*.045+uTime*.06)+.4*nz(P*.11-uTime*.08);
  float shaped=a*mix(smoothstep(0.,.55,a+tear-.40),1.,mask.b);
  vec3 col=max(img-(1.-a)*under,0.)*(shaped/max(a,.004));
  col*=.97+.06*nz(P*.009+uTime*.035);
  col=min(col,vec3(shaped));

  float near=smoothstep(.03,.55,textureLod(uLow,uv,0.).a);
  if(near>.004){
    vec2 v=P*vec2(.011,.018)-uTime*vec2(.060,-.018);
    float f=fbm(v);
    float lit=clamp(.62+(f-fbm(v+vec2(-.32,-.38)))*2.4,0.,1.);
    float w=smoothstep(.50,.80,f)*near*.40;
    vec3 tone=mix(vec3(.48,.55,.70),vec3(1.,.93,.86),lit);
    col+=tone*w*(1.-shaped);
    shaped+=w*(1.-shaped);
  }
  o=vec4(col,shaped);
}`

const WAKE_VS = `#version 300 es
layout(location=0) in vec4 aPoint;
layout(location=1) in float aPower;
uniform vec2 uSize;
out vec2 vPos,vTrail;
out float vPower;
void main(){
  vPos=aPoint.xy;vTrail=aPoint.zw;vPower=aPower;
  vec2 c=aPoint.xy/uSize*2.-1.;
  gl_Position=vec4(c.x,-c.y,0.,1.);
}`

const WAKE_FS = COMMON + `
in vec2 vPos,vTrail;
in float vPower;
out vec4 o;
void main(){
  float age=vTrail.x,side=abs(vTrail.y);
  vec2 q=vec2(vPos.x,vPos.y*1.6);
  float broken=.55*nz(q*.30+uTime*.12)+.45*nz(q*.72-uTime*.20);
  float arm=exp(-pow((side-.70)/.15,2.))*(1.-.45*age);
  float churn=exp(-pow(side/.40,2.))*exp(-age*3.4);
  float foam=(arm*.80+churn*1.05)*smoothstep(.26,.70,broken+.22*(1.-age));
  float twinkle=pow(nz(q*.95+vec2(uTime*2.1,-uTime*1.7)),5.)*3.2;
  float sheen=(arm+churn*.6)*twinkle;
  float fade=pow(1.-age,1.35)*smoothstep(1.,.86,side)*vPower;
  float a=clamp((foam*.72+sheen*.55)*fade,0.,.92);
  vec3 tone=mix(vec3(.62,.80,.90),vec3(1.,.97,.91),clamp(sheen+churn*.6,0.,1.));
  o=vec4(tone*a,a);
}`

const BOAT_VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec3 aColor;
uniform vec4 uBoat;
uniform vec3 uPose;
uniform vec2 uSize;
uniform float uTime;
out vec3 vColor;
out float vHeight;
vec3 turn(vec3 p){
  float c=cos(uPose.x),s=sin(uPose.x);
  p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);
  c=cos(uBoat.w);s=sin(uBoat.w);
  return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
}
void main(){
  vec3 p=aPos;
  p.z+=p.x*uPose.y;
  p=turn(p);
  vHeight=max(p.z,0.);
  vec3 n=turn(aNormal);
  if(dot(n,vec3(0.,-.78,.62))<0.)n=-n;
  float sun=max(dot(n,normalize(vec3(-.62,.35,.70))),0.);
  vColor=aColor*(vec3(.60,.65,.73)+vec3(.52,.44,.33)*sun);
  if(uPose.z>.5){
    p.z=-p.z;
    p.x+=sin(p.z*11.+uTime*2.7)*.055*vHeight;
  }
  vec2 px=uBoat.xy+vec2(p.x,-(p.y*.62+p.z*.78))*uBoat.z;
  vec2 c=px/uSize*2.-1.;
  gl_Position=vec4(c.x,-c.y,(p.y*.78-p.z*.62)*.2,1.);
}`

const BOAT_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vHeight;
uniform vec3 uPose;
out vec4 o;
void main(){
  float reflected=step(.5,uPose.z);
  float a=mix(1.,.34*smoothstep(1.35,0.,vHeight),reflected);
  vec3 c=mix(vColor,vColor*vec3(.58,.76,.88),reflected);
  o=vec4(min(c,1.)*a,a);
}`

const smooth = (a, b, v) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

function blur(source, w, h, r) {
  const mid = new Float32Array(w * h), out = new Float32Array(w * h), span = 2 * r + 1
  for (let y = 0; y < h; y++) {
    const row = y * w
    let sum = 0
    for (let i = -r; i <= r; i++) sum += source[row + Math.min(w - 1, Math.max(0, i))]
    for (let x = 0; x < w; x++) {
      mid[row + x] = sum / span
      sum += source[row + Math.min(w - 1, x + r + 1)] - source[row + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let i = -r; i <= r; i++) sum += mid[Math.min(h - 1, Math.max(0, i)) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / span
      sum += mid[Math.min(h - 1, y + r + 1) * w + x] - mid[Math.max(0, y - r) * w + x]
    }
  }
  return out
}

function eachRegion(on, w, h, visit) {
  const total = w * h, seen = new Uint8Array(total), queue = new Int32Array(total)
  for (let start = 0; start < total; start++) {
    if (!on[start] || seen[start]) continue
    let head = 0, tail = 0
    queue[tail++] = start
    seen[start] = 1
    while (head < tail) {
      const p = queue[head++], x = p % w
      if (x > 0 && on[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; queue[tail++] = p - 1 }
      if (x < w - 1 && on[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; queue[tail++] = p + 1 }
      if (p >= w && on[p - w] && !seen[p - w]) { seen[p - w] = 1; queue[tail++] = p - w }
      if (p < total - w && on[p + w] && !seen[p + w]) { seen[p + w] = 1; queue[tail++] = p + w }
    }
    visit(queue, tail)
  }
}

function fillHoles(color, weight, w, h) {
  const levels = [{ w, h, c: color, a: weight }]
  while (levels[levels.length - 1].w > 2 || levels[levels.length - 1].h > 2) {
    const from = levels[levels.length - 1]
    const nw = Math.max(1, Math.ceil(from.w / 2)), nh = Math.max(1, Math.ceil(from.h / 2))
    const c = new Float32Array(nw * nh * 3), a = new Float32Array(nw * nh)
    for (let y = 0; y < from.h; y++) for (let x = 0; x < from.w; x++) {
      const i = y * from.w + x, j = (y >> 1) * nw + (x >> 1), v = from.a[i]
      a[j] += v
      for (let k = 0; k < 3; k++) c[j * 3 + k] += from.c[i * 3 + k] * v
    }
    for (let j = 0; j < a.length; j++) {
      if (a[j] > 0) for (let k = 0; k < 3; k++) c[j * 3 + k] /= a[j]
      a[j] = Math.min(1, a[j])
    }
    levels.push({ w: nw, h: nh, c, a })
  }
  for (let n = levels.length - 2; n >= 0; n--) {
    const to = levels[n], from = levels[n + 1]
    for (let y = 0; y < to.h; y++) for (let x = 0; x < to.w; x++) {
      const i = y * to.w + x, keep = to.a[i]
      if (keep >= 1) continue
      const fx = Math.min(from.w - 1, Math.max(0, (x + .5) / 2 - .5))
      const fy = Math.min(from.h - 1, Math.max(0, (y + .5) / 2 - .5))
      const x0 = Math.floor(fx), y0 = Math.floor(fy)
      const x1 = Math.min(from.w - 1, x0 + 1), y1 = Math.min(from.h - 1, y0 + 1)
      const tx = fx - x0, ty = fy - y0
      for (let k = 0; k < 3; k++) {
        const top = from.c[(y0 * from.w + x0) * 3 + k] * (1 - tx) + from.c[(y0 * from.w + x1) * 3 + k] * tx
        const low = from.c[(y1 * from.w + x0) * 3 + k] * (1 - tx) + from.c[(y1 * from.w + x1) * 3 + k] * tx
        to.c[i * 3 + k] = to.c[i * 3 + k] * keep + (top * (1 - ty) + low * ty) * (1 - keep)
      }
    }
  }
}

function analyse(image, layout) {
  const nw = image.naturalWidth, nh = image.naturalHeight
  const fit = Math.min(1, 1250 / Math.max(nw, nh))
  const w = Math.max(8, Math.round(nw * fit)), h = Math.max(8, Math.round(nh * fit)), total = w * h
  const board = document.createElement('canvas')
  board.width = w
  board.height = h
  const ctx = board.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, w, h)
  const px = ctx.getImageData(0, 0, w, h).data

  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#fff'
  for (const shape of layout.clouds) {
    ctx.beginPath()
    shape.forEach(([x, y], i) => i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h))
    ctx.closePath()
    ctx.fill()
  }
  const zone = ctx.getImageData(0, 0, w, h).data

  const sea = new Uint8Array(total), other = new Uint8Array(total), land = new Uint8Array(total)
  for (let i = 0; i < total; i++) {
    const r = px[i * 4], b = px[i * 4 + 2]
    sea[i] = r < 62 && b > r + 22 ? 1 : 0
  }
  eachRegion(sea, w, h, (queue, n) => {
    if (n < total * .0012) for (let i = 0; i < n; i++) sea[queue[i]] = 0
  })
  for (let i = 0; i < total; i++) other[i] = 1 - sea[i]
  eachRegion(other, w, h, (queue, n) => {
    let green = 0
    for (let i = 0; i < n; i++) {
      const p = queue[i] * 4, r = px[p], g = px[p + 1], b = px[p + 2]
      if (g > 40 && b < g * .55 && g > r * .86) green++
    }
    if (green >= 5 && green > n * .03) for (let i = 0; i < n; i++) land[queue[i]] = 1
  })

  const distance = new Float32Array(total)
  for (let i = 0; i < total; i++) distance[i] = land[i] ? 0 : 1e4
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x
    let d = distance[i]
    if (x) d = Math.min(d, distance[i - 1] + 1)
    if (y) {
      d = Math.min(d, distance[i - w] + 1)
      if (x) d = Math.min(d, distance[i - w - 1] + 1.414)
      if (x < w - 1) d = Math.min(d, distance[i - w + 1] + 1.414)
    }
    distance[i] = d
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x
    let d = distance[i]
    if (x < w - 1) d = Math.min(d, distance[i + 1] + 1)
    if (y < h - 1) {
      d = Math.min(d, distance[i + w] + 1)
      if (x) d = Math.min(d, distance[i + w - 1] + 1.414)
      if (x < w - 1) d = Math.min(d, distance[i + w + 1] + 1.414)
    }
    distance[i] = d
  }

  const bright = new Float32Array(total)
  for (let i = 0; i < total; i++) bright[i] = zone[i * 4 + 3] > 127 && px[i * 4] > 56 ? 1 : 0
  const density = blur(blur(bright, w, h, 4), w, h, 4)
  const dense = new Uint8Array(total), bank = new Float32Array(total)
  for (let i = 0; i < total; i++) dense[i] = density[i] > .42 ? 1 : 0
  eachRegion(dense, w, h, (queue, n) => {
    if (n > total * .002) for (let i = 0; i < n; i++) bank[queue[i]] = 1
  })
  const grown = blur(bank, w, h, 7), solid = new Float32Array(total)
  for (let i = 0; i < total; i++) {
    grown[i] = grown[i] > .04 ? 1 : 0
    solid[i] = bank[i] * smooth(.93, .995, density[i])
  }
  const support = blur(grown, w, h, 3), interior = blur(solid, w, h, 2)

  const scale = w / layout.ref, erased = new Uint8Array(total)
  for (const [ax, ay, bx, by, radius] of layout.erase) {
    const x0 = ax * scale, y0 = ay * scale, dx = (bx - ax) * scale, dy = (by - ay) * scale, r = radius * scale
    const length = dx * dx + dy * dy || 1
    const left = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), right = Math.min(w - 1, Math.ceil(Math.max(x0, x0 + dx) + r))
    const top = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), bottom = Math.min(h - 1, Math.ceil(Math.max(y0, y0 + dy) + r))
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      const t = Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / length))
      if (Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r) erased[y * w + x] = 1
    }
  }

  const open = new Float32Array(total)
  for (let i = 0; i < total; i++) {
    open[i] = !land[i] && distance[i] / scale > 5 && support[i] < .02 && !erased[i] ? 1 : 0
  }
  const valid = blur(open, w, h, 1)
  const mask = new Uint8Array(total * 4)
  for (let i = 0; i < total; i++) {
    mask[i * 4] = Math.min(255, distance[i] / scale / 32 * 255)
    mask[i * 4 + 1] = support[i] * 255
    mask[i * 4 + 2] = interior[i] * 255
    mask[i * 4 + 3] = valid[i] * 255
  }

  const cell = 4, cw = Math.ceil(w / cell), ch = Math.ceil(h / cell), cells = cw * ch
  const color = new Float32Array(cells * 3), weight = new Float32Array(cells)
  const vapour = new Float32Array(cells), count = new Float32Array(cells)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, j = Math.floor(y / cell) * cw + Math.floor(x / cell)
    count[j]++
    vapour[j] += support[i]
    if (!open[i]) continue
    weight[j]++
    for (let k = 0; k < 3; k++) color[j * 3 + k] += px[i * 4 + k]
  }
  for (let j = 0; j < cells; j++) {
    if (weight[j]) for (let k = 0; k < 3; k++) color[j * 3 + k] /= weight[j]
    weight[j] = Math.min(1, weight[j] / (count[j] * .5))
    vapour[j] /= count[j]
  }
  fillHoles(color, weight, cw, ch)
  const low = new Uint8Array(cells * 4)
  for (let k = 0; k < 3; k++) {
    const plane = new Float32Array(cells)
    for (let j = 0; j < cells; j++) plane[j] = color[j * 3 + k]
    const soft = blur(plane, cw, ch, 1)
    for (let j = 0; j < cells; j++) low[j * 4 + k] = Math.round(soft[j])
  }
  const haze = blur(blur(vapour, cw, ch, 11), cw, ch, 9)
  for (let j = 0; j < cells; j++) low[j * 4 + 3] = Math.round(Math.min(1, haze[j]) * 255)

  return { mask, w, h, low, cw, ch }
}

function meshBuilder() {
  const data = []
  const tri = (a, b, c, color) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const length = Math.hypot(...n)
    if (length < 1e-9) return
    for (const p of [a, b, c]) data.push(...p, n[0] / length, n[1] / length, n[2] / length, ...color)
  }
  const quad = (a, b, c, d, color) => { tri(a, b, c, color); tri(a, c, d, color) }
  const box = (x0, x1, y, z0, z1, color, rake = 0) => {
    const f = x1 - rake
    quad([x0, -y, z0], [x1, -y, z0], [f, -y, z1], [x0, -y, z1], color)
    quad([x0, y, z0], [x1, y, z0], [f, y, z1], [x0, y, z1], color)
    quad([x0, -y, z0], [x0, y, z0], [x0, y, z1], [x0, -y, z1], color)
    quad([x1, -y, z0], [x1, y, z0], [f, y, z1], [f, -y, z1], color)
    quad([x0, -y, z1], [f, -y, z1], [f, y, z1], [x0, y, z1], color)
  }
  const hull = (beam, freeboard, side, stripe, deck) => {
    const steps = 12, rows = []
    for (let i = 0; i <= steps; i++) {
      const s = i / steps, x = -.5 + 1.06 * s
      const b = beam * (s < .45 ? .72 + .28 * Math.sin(s / .45 * Math.PI / 2) : Math.cos((s - .45) / .55 * Math.PI / 2) ** .72)
      const z = freeboard * (1 + .45 * s * s)
      rows.push({ x, b: Math.max(0, b), z, keel: x - .07 * s * s })
    }
    for (let i = 0; i < steps; i++) {
      const p = rows[i], q = rows[i + 1]
      for (const k of [-1, 1]) {
        const at = (r, t) => [r.keel + (r.x - r.keel) * t, k * r.b * (.70 + .30 * t), -.025 + (r.z + .025) * t]
        quad(at(p, 0), at(q, 0), at(q, .38), at(p, .38), stripe)
        quad(at(p, .38), at(q, .38), at(q, 1), at(p, 1), side)
      }
      quad([p.x, -p.b, p.z], [q.x, -q.b, q.z], [q.x, q.b, q.z], [p.x, p.b, p.z], deck)
    }
    const s = rows[0]
    quad([s.keel, -s.b * .7, -.025], [s.keel, s.b * .7, -.025], [s.x, s.b, s.z], [s.x, -s.b, s.z], side)
  }
  const sail = (luff, leech, camber, color) => {
    const rows = 9, cols = 5
    const at = (i, j) => {
      const v = i / rows, u = j / cols, a = luff(v), b = leech(v)
      const belly = camber * Math.sin(Math.PI * u) * (1 - v * .75)
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + belly, a[2] + (b[2] - a[2]) * u]
    }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const seam = i % 3 === 2 ? .955 : 1
      quad(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), color.map(c => c * seam))
    }
  }
  return { data, box, hull, sail }
}

function sailboat() {
  const m = meshBuilder()
  m.hull(.145, .105, [1.02, 1, .96], [.13, .23, .36], [.79, .62, .43])
  m.box(-.16, .20, .068, .10, .185, [1, .98, .94], .05)
  m.box(-.12, .13, .070, .125, .158, [.16, .24, .32], .03)
  m.box(.075, .097, .011, .10, 1.46, [.90, .88, .84])
  m.box(-.43, .09, .012, .205, .228, [.88, .83, .75])
  m.sail(
    v => [.075, 0, .235 + 1.19 * v],
    v => [-.42 + .475 * v ** 1.25, .10 * (1 - v), .235 + 1.19 * v],
    .085, [1.08, 1.05, 1]
  )
  m.sail(
    v => [.53 - .43 * v, 0, .17 + 1.03 * v],
    v => [.00 + .10 * v, .115 * (1 - v), .21 + .99 * v],
    .075, [1.05, 1.03, 1]
  )
  return new Float32Array(m.data)
}

function launch() {
  const m = meshBuilder()
  m.hull(.135, .125, [1.02, 1.01, 1], [.12, .25, .40], [.84, .78, .69])
  m.box(-.28, .22, .092, .12, .235, [1.03, 1.02, 1], .08)
  m.box(-.24, .19, .094, .165, .208, [.12, .20, .28], .05)
  m.box(-.20, .08, .070, .235, .315, [1.04, 1.03, 1], .06)
  m.box(-.10, -.085, .008, .31, .45, [.88, .88, .87])
  return new Float32Array(m.data)
}

export function createSea(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance'
  })
  if (!gl) return () => {}

  let kit = null, lost = false
  const cache = new Map()

  function program(vertex, fragment) {
    const p = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error('Sea shader: ' + gl.getShaderInfoLog(shader))
      }
      gl.attachShader(p, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error('Sea program: ' + gl.getProgramInfoLog(p))
    }
    const at = {}
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(p, i).name
      at[name.replace('[0]', '')] = gl.getUniformLocation(p, name)
    }
    gl.useProgram(p)
    ;['uImage', 'uLow', 'uMask', 'uNoise'].forEach((name, unit) => { if (at[name]) gl.uniform1i(at[name], unit) })
    return { p, at }
  }

  function texture(wrap, min, upload) {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    upload()
    return t
  }

  const bytes = (w, h, data) => () =>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)

  function build() {
    const noise = new Uint8Array(256 * 256 * 4)
    let seed = 20261229
    for (let i = 0; i < noise.length; i++) {
      seed = seed + 0x6D2B79F5 | 0
      let v = Math.imul(seed ^ seed >>> 15, 1 | seed)
      v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v
      noise[i] = (v ^ v >>> 14) & 255
    }
    const mesh = data => {
      const vao = gl.createVertexArray()
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      for (let i = 0; i < 3; i++) {
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12)
      }
      return { vao, count: data.length / 9 }
    }
    const trail = new Float32Array(TRAIL * 2 * 5)
    const wakeVao = gl.createVertexArray(), wakeBuffer = gl.createBuffer()
    gl.bindVertexArray(wakeVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, wakeBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, trail.byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16)
    const made = {
      sea: program(SCREEN_VS, SEA_FS),
      cloud: program(SCREEN_VS, CLOUD_FS),
      wake: program(WAKE_VS, WAKE_FS),
      boat: program(BOAT_VS, BOAT_FS),
      noise: texture(gl.REPEAT, gl.LINEAR, bytes(256, 256, noise)),
      meshes: [mesh(sailboat()), mesh(launch())],
      screen: gl.createVertexArray(),
      trail, wakeVao, wakeBuffer,
      waves: new Float32Array(WAVES.length * 4)
    }
    gl.bindVertexArray(null)
    return made
  }

  function assets(image) {
    const key = image.naturalWidth + 'x' + image.naturalHeight, known = cache.get(image)
    if (known && known.key === key) return known
    if (known) for (const t of known.textures) gl.deleteTexture(t)
    const tall = image.naturalHeight > image.naturalWidth
    const layout = tall ? LAYOUTS.tall : LAYOUTS.wide
    const plate = analyse(image, layout)
    const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE), longest = Math.max(image.naturalWidth, image.naturalHeight)
    let source = image
    if (longest > limit) {
      source = document.createElement('canvas')
      source.width = Math.floor(image.naturalWidth * limit / longest)
      source.height = Math.floor(image.naturalHeight * limit / longest)
      source.getContext('2d').drawImage(image, 0, 0, source.width, source.height)
    }
    const made = {
      key, tall, layout,
      textures: [
        texture(gl.CLAMP_TO_EDGE, gl.LINEAR_MIPMAP_LINEAR, () => {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source)
          gl.generateMipmap(gl.TEXTURE_2D)
        }),
        texture(gl.CLAMP_TO_EDGE, gl.LINEAR, bytes(plate.cw, plate.ch, plate.low)),
        texture(gl.CLAMP_TO_EDGE, gl.LINEAR, bytes(plate.w, plate.h, plate.mask))
      ]
    }
    cache.set(image, made)
    return made
  }

  function sailing(boat, t, w, h) {
    const rate = -TAU / boat.period, a = boat.phase + rate * (t % boat.period)
    const c = Math.cos(a), s = Math.sin(a)
    return {
      x: (boat.c[0] + boat.u[0] * c + boat.v[0] * s) * w,
      y: (boat.c[1] + boat.u[1] * c + boat.v[1] * s) * h,
      vx: (-boat.u[0] * s + boat.v[0] * c) * rate * w,
      vy: (-boat.u[1] * s + boat.v[1] * c) * rate * h
    }
  }

  function drawWake(boat, t, w, h) {
    const { trail, wakeVao, wakeBuffer } = kit
    const top = Math.max(Math.hypot(boat.u[0] * w, boat.u[1] * h), Math.hypot(boat.v[0] * w, boat.v[1] * h)) * TAU / boat.period
    let n = 0
    for (let i = 0; i < TRAIL; i++) {
      const age = i / (TRAIL - 1), p = sailing(boat, t - age * TRAIL_SECONDS, w, h)
      const gx = p.vx, gy = -p.vy / SIN_VIEW, length = Math.hypot(gx, gy) || 1
      const width = boat.size * (.09 + .34 * age ** .8)
      const ox = -gy / length * width, oy = -(gx / length) * width * SIN_VIEW
      const power = smooth(.08, .75, Math.hypot(p.vx, p.vy) / top)
      for (const side of [-1, 1]) {
        trail[n++] = p.x + ox * side
        trail[n++] = p.y + oy * side
        trail[n++] = age
        trail[n++] = side
        trail[n++] = power
      }
    }
    gl.bindVertexArray(wakeVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, wakeBuffer)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, trail)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, TRAIL * 2)
  }

  function drawBoats(boats, t, w, h, reflected) {
    const { at } = kit.boat
    boats.forEach((boat, i) => {
      const p = sailing(boat, t, w, h), mesh = kit.meshes[boat.mesh]
      const yaw = Math.atan2(-p.vy / SIN_VIEW, p.vx)
      const bob = Math.sin(t * 1.15 + i * 2.1) * .45 + Math.sin(t * .73 + i) * .3
      const heel = (boat.mesh ? 0 : -.13) + Math.sin(t * .83 + i * 1.7) * .035 + Math.sin(t * 1.37 + i) * .018
      const pitch = Math.sin(t * 1.21 + i * 2.6) * .032
      gl.uniform4f(at.uBoat, p.x, p.y + (reflected ? 0 : bob), boat.size, yaw)
      gl.uniform3f(at.uPose, heel, pitch, reflected ? 1 : 0)
      gl.bindVertexArray(mesh.vao)
      gl.drawArrays(gl.TRIANGLES, 0, mesh.count)
    })
  }

  function use(pass, w, h, t) {
    gl.useProgram(pass.p)
    if (pass.at.uSize) gl.uniform2f(pass.at.uSize, w, h)
    if (pass.at.uTime) gl.uniform1f(pass.at.uTime, t)
    return pass.at
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    lost = true
    kit = null
    cache.clear()
  })
  canvas.addEventListener('webglcontextrestored', () => { lost = false })

  return function draw(image, t) {
    if (lost || gl.isContextLost() || !image || !image.naturalWidth) return
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight
    if (!cssW || !cssH) return
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (cssW * cssH)))
    const pw = Math.max(1, Math.round(cssW * density)), ph = Math.max(1, Math.round(cssH * density))
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw
      canvas.height = ph
    }

    if (!kit) kit = build()
    const art = assets(image)
    const w = art.layout.ref, h = w * cssH / cssW, boats = art.layout.boats

    ;[...art.textures, kit.noise].forEach((item, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, item)
    })
    gl.viewport(0, 0, pw, ph)
    gl.disable(gl.CULL_FACE)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    WAVES.forEach((wave, i) => {
      kit.waves.set([wave.x, wave.y, -((wave.speed * t) % TAU), wave.slope], i * 4)
    })
    let at = use(kit.sea, w, h, t)
    gl.uniform4fv(at.uWave, kit.waves)
    gl.uniform1f(at.uFlow, (t / 7.5) % 1)
    gl.bindVertexArray(kit.screen)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    use(kit.wake, w, h, t)
    for (const boat of boats) drawWake(boat, t, w, h)

    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    use(kit.boat, w, h, t)
    drawBoats(boats, t, w, h, true)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    drawBoats(boats, t, w, h, false)
    gl.disable(gl.DEPTH_TEST)

    at = use(kit.cloud, w, h, t)
    gl.uniform1f(at.uTall, art.tall ? 1 : 0)
    const reach = art.tall ? 1.35 : 1, rise = art.tall ? .5 : 1
    gl.uniform4f(at.uDrift,
      (.024 * Math.sin(t * TAU / 88) + .007 * Math.sin(t * .131 + 1)) * reach,
      (.008 * Math.sin(t * TAU / 113 + .7) + .003 * Math.sin(t * .097)) * rise,
      (.022 * Math.sin(t * TAU / 97 + 2.4) + .006 * Math.sin(t * .117 + .4)) * reach,
      (.010 * Math.sin(t * TAU / 121 + 1.9) + .003 * Math.sin(t * .089 + 2)) * rise)
    gl.bindVertexArray(kit.screen)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindVertexArray(null)
  }
}