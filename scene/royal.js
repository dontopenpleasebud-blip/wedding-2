import './closing.js'
import {entranceSize,frameBudget} from './budget.js'
import './mandap.js'
import * as T from 'three'
import {makeRipples,lakeDepth} from './ripples.js'
import * as M from './models.js'
import {water,facade,foot,road,roadAt,wisps} from './surfaces.js'
const {sin,cos,PI,exp,min,max}=Math
function smooth(a,b,v){const x=max(0,min(1,(v-a)/(b-a)));return x*x*(3-2*x)}
const colors={
 night:[.82,.78,.91],dawn:[1,.92,.91],day:[1,.99,.97],dusk:[1,.76,.63]
}
// Coordinates use one hundred units per viewport height. Model dimensions
// are compensated for distance, leaving the z extent free for perspective.
async function build({canvas,still,economy,onFail}){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'default',premultipliedAlpha:true})
 if(!gl)throw new Error('WebGL2 unavailable')
 // Avoid a long GPU queue on devices with a software rasterizer.
 const dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const software=!!(dbg&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)))
 economy=economy||software
 // A single document-anchored surface extends just past the parchment.
 // Native scroll moves it even between draws or when the GPU is asleep.
 canvas.classList.remove('painted')
 canvas.parentElement.classList.remove('rendered')
 let extent=1
 const budget=frameBudget({economy,software})
 let pending=null,first=true,moving=false,firstPaint
 const ready=new Promise(done=>{firstPaint=done})
 const targetLimit=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),...gl.getParameter(gl.MAX_VIEWPORT_DIMS))
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true})
 renderer.setClearColor(0,0)
 const root=new T.Scene()
 const cam=new T.PerspectiveCamera(2*Math.atan(.5)*180/PI,1,.1,400)
 cam.position.z=100
 let W=0,height=0,narrow,anim=0,lastTime=0,disposed=false,running=true
 let bloom=0
 let lastImage,skyTexture,previousTexture,changed=-10000,mode='night'
 let shade=new T.Vector3(...colors.night)
 const loader=new T.TextureLoader()
 const [skin,silk]=await Promise.all(['assets/mahal.webp','assets/silk.webp'].map(s=>loader.loadAsync(s)))
 silk.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy())
 const flat=new T.PlaneGeometry(1,1)
 const gold=M.metal()
 const bouquet=M.petalLight()
 const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const natural=new T.MeshLambertMaterial({side:T.DoubleSide})
 const luminous=new T.MeshBasicMaterial({color:0xfff4bf})
 const sun=new T.DirectionalLight(0xfff2ca,2.25);sun.position.set(-4,6,5)
 root.add(new T.HemisphereLight(0xfff4fc,0xffb997,1.95),sun)
 const add=(obj,order=0)=>{obj.renderOrder=order;root.add(obj);return obj}
 const mesh=(g,m,order=0)=>add(new T.Mesh(g,m),order)
 const bank=[]
 function instances(g,m,n,order=0){
  let batch=add(new T.InstancedMesh(g,m,n),order)
  batch.frustumCulled=false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  bank.push(batch)
  return batch
 }
 const bronze=M.metal(true)
 const frameMetal=instances(M.lanternFrame(),bronze,6)
 const glass=instances(M.lanternGlass(),M.amber(),6)
 const firelight=new T.Color()
 const lanterns=Array.from({length:6},()=>({x:0,y:0,scale:0,start:-80,direction:1}))
 const lamp=instances(M.lamp(),gold,18)
 const flame=instances(M.flame(),luminous,54)
 const glow=instances(flat,M.halo(),146,5)
 const beads=instances(new T.SphereGeometry(1,7,5),gold,360)
 const cord=instances(new T.CylinderGeometry(1,1,1,7),gold,10)
 const shadow=instances(flat,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 pt;void main(){pt=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 pt;void main(){gl_FragColor=vec4(.18,.04,.009,.61*(1.-smoothstep(0.,.5,length(pt))));}'
 }),44,4)
 const stem=instances(new T.CylinderGeometry(1,1,1,8),natural,70)
 const roses=instances(M.rose(true),bouquet,374)
 const greens=instances(M.leaf(),foliage,390)
 const jasmine=instances(M.jasmine(),foliage,290)
 const loose=instances(M.petal(),natural,34)
 const birds=add(M.flock(),3)
 birds.frustumCulled=false
 const sea=add(water())
 const palace=add(facade(skin))
 const waterInfo=sea.material.uniforms
 const ripples=makeRipples()
 waterInfo.rippleMap.value=ripples.texture
 waterInfo.rippleDepth.value=lakeDepth
 waterInfo.palace.value=skin
 const rug=add(road(silk,false))
 const marble=add(road(silk,true))
 // Never let the displaced silk and marble compete for the same depth.
 // The backplate fills only the walkway and writes no depth.
 marble.renderOrder=1
 marble.material.depthWrite=false
 rug.renderOrder=2
 const cloudMaterial=wisps()
 const clouds=[0,1,2,3].map(()=>mesh(flat,cloudMaterial,1))
 const inside=mesh(flat,new T.ShaderMaterial({
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;void main(){
   vec2 p=v-.5;float x=abs(p.x);
   float sheen=pow(abs(sin(54.*v.x)),2.);
   vec2 inset=abs(fract(v*vec2(8.,12.))-.5);
   float studs=1.-smoothstep(.04,.17,length(inset));
   float border=smoothstep(.38,.46,max(inset.x,inset.y));
   vec3 c=mix(vec3(.39,.065,.025),vec3(1.,.6,.11),sheen*.3+.36);
   c+=vec3(1.,.8,.48)*(1.-smoothstep(.03,.38,x+.1*p.y))*.85;
   c+=vec3(.3,.24,.2)*(1.-smoothstep(.03,.1,length(p)));
   vec3 doors=vec3(.32,.095,.031)+sheen*.06+border*vec3(.19,.11,.07)+studs*vec3(.69,.55,.21);
   c=mix(c,doors,smoothstep(.072,.101,x));
   c+=vec3(.76,.48,.14)*(1.-smoothstep(0.,.022,abs(x-.101)));
   gl_FragColor=vec4(c,1.);
  }`}))
 const temp=new T.Object3D(),color=new T.Color()
 function place(o,x,y,d,sx,sy=sx,sz=sx){
  const k=d/100
  o.position.set(x*k,(50-y)*k,100-d)
  o.scale.set(sx*k,sy*k,sz*k)
 }
 function put(b,x,y,d,size,rz=0,rx=0,ry=0,tint=null,sy=size,sz=size){
  if(b.count>=b.instanceMatrix.count)return
  const i=b.count++
  place(temp,x,y,d,size,sy,sz)
  temp.rotation.set(rx,ry,rz,'ZXY')
  temp.updateMatrix();b.setMatrixAt(i,temp.matrix)
  if(tint!==null)b.setColorAt(i,color.set(tint))
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.parentElement.clientHeight
  if(!w||!h)return
  const size=entranceSize(w,h,devicePixelRatio,targetLimit,still,navigator.deviceMemory<=2)
  extent=size.extent
  const rw=size.width,rh=size.height
  canvas.style.height=(100*extent)+'%'
  if(canvas.width!==rw||canvas.height!==rh)renderer.setSize(rw,rh,false)
  canvas.dataset.cadence=String(budget.tier)
  height=h;W=w/h*100;narrow=W<=80
  cam.aspect=w/h;cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[5]/=extent
  // Match the CSS weave to the exact UV row where the invitation begins.
  sea.fit(W)
  marble.fit(W)
  const story=document.getElementById('story')
  const seam=(story.offsetTop/h)*100-foot
  const phase=rug.fit(W,seam)
  story.style.setProperty('--weave',(-w*phase)+'px')
  const pw=narrow?min(45,W*.87):min(56,W*.435)
  const ph=pw*.497
  place(palace,0,foot-ph/2,118,pw,ph,ph*.9)
  place(inside,0,foot-ph*.19,121,pw*.11,ph*.29)
  place(sea,0,foot+49.94,161,W,100)
  // The ripple map stores only the displacement field. Its resolution
  // is independent of fine texture detail in the lake itself.
  const fieldScale=min(rw/w,2,Math.sqrt(2400000/(w*h)))
  ripples.resize(w*fieldScale,h*fieldScale,W/100)
  waterInfo.aspect.value=W/100
  waterInfo.gateSize.value.set(pw/W,ph/100)
  waterInfo.shore.value=narrow?.724:.694
  layoutCanopy()
  request(true)
 }
 const gateLights=[[-.419,.55],[-.31,.525],[-.225,.53],[-.147,.61],[-.094,.566],[0,.347],[.094,.566],[.147,.61],[.225,.53],[.31,.525],[.419,.55]]
 const palette=[0xfb3963,0xc70632,0xff988e,0xffedb9,0xef486f,0xf48420,0xffc160]
 let seed=13017
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const canopy=[]
 function layoutCanopy(){
  seed=13017
  canopy.length=0
  // Layer individual leaves and roses along the curved corner garlands.
  for(let side of [-1,1]){
   for(let j=0;j<76;j++){
    let f=rand(),dx=f*(narrow?.34:.27)
    const x=side*W*(.502-dx)
    const y=(1-f)**2*(narrow?17:19)*(.14+rand()*.8)-.17
    const size=(.84+rand()*.86)*(narrow?1.43:2.36)*(1-f*.43)
    const z=56+rand()*5
    const leaf=j%5<3
    canopy.push({side,x,y,size,z,leaf,angle:rand()*3.4-1.7,tint:leaf?[0x275431,0x426a22,0x7f993b,0x487859][j%4]:palette[Math.floor(rand()*5)]})
   }
  }
 }
 function ornaments(t,off){
  if(off>46&&extent===1)return
  const wind=.033*sin(t*1.18)+.014*sin(t*2.07+.91)
  const opening=still?0:exp(-1.55*t)*.095*sin(3.1*t)
  const size=narrow?1:1.76
  // The stems follow the same wind field as their blooms and leaves.
  for(let side of [-1,1]){
   const run=W*(narrow?.34:.27)
   for(let j=0;j<18;j++){
    const f=j/17, x=side*(.501*W-run*f)
    const y=(1-f)**2*(narrow?13:14)-.75+.16*sin(t*1.65+x*.2)
    const r=(1-f*.42)*size
    const a=side*Math.atan2(run,Math.max(.001,26*(1-f)))
    put(stem,x,y,61,.19*r,-a,0,0,0x435222,Math.hypot(run,26*(1-f))/12)
    put(greens,x,y,59,3.2*r,-side*1.07+wind,.26,0,0x486627)
    put(roses,x,y,56,r*1.15,wind+.3*j,.12*sin(t*.7+j),.18*cos(j),[0xcd0036,0xff4275,0xff7b72,0xc6053a,0xffe5ba][j%5])
   }
  }
  // Two interleaved rows continue the garland all the way into the
  // corners, including the portions clipped by a device's safe area.
  for(const side of [-1,1]){
   const run=W*(narrow?.39:.294)
   const count=min(30,Math.ceil(run/(1.26*size))+1)
   for(let j=0;j<count;j++){
    const f=j/(count-1),u=1-.4*f,phase=t*1.2+side*j
    const x=side*(W*.5-run*f)
    const y=size*(.55+.39*sin(2.3*j)+.09*sin(phase)-f*.52)
    put(greens,x,y,53,2.31*size*u,side*.84+sin(phase)*.1,.23,.15,0x526f26)
    put(roses,x,y,46,size*u*(1.43+.26*sin(j*3.76)),j*2.4+wind,.29*sin(j),.38*cos(j),palette[(j+3)%5])
   }
   for(let j=0;j<8;j++){
    const x=side*(W*.5-size*(.29+.26*sin(j*1.9)+wind))
    const y=size*(1.56+j*1.42)
    put(stem,x,y,54,size*.145,side*.16*cos(j*1.9),0,0,0x415523,2.14*size)
    put(greens,x,y-size*.64,52,2.6*size,-side*(.39+.27*sin(j*2.6))+wind,.11,.16,0x49702f)
    put(roses,x,y,47,size*(1.51-.078*j),j*1.9+wind,.21,.39*side,palette[j%5])
   }
  }
  for(let o of canopy){
   const phase=t*1.4+o.x*.15
   const delta=sin(phase)*.04+wind
   const sz=o.size
   put(o.leaf?greens:roses,o.x+delta*sz*1.8,o.y+sin(phase)*.13, o.z-(o.leaf?0:5),sz*(o.leaf?1.85:1),o.angle+delta*1.25,.33*sin(o.x),.41*cos(o.x),o.tint)
  }
  for(const s of [-1,1]){
   const heights=narrow?[28.6,19.8,14.75]:[24.8,32,16.8]
   heights.forEach((len,i)=>{
    let x0=s*W*(.5-(narrow?[.092,.051,.17]:[.057,.111,.158])[i])
    const state=lanterns[(s===1?3:0)+i]
    const age=max(0,t-state.start)
    const impulse=state.direction*exp(-1.02*age)
    const jump=impulse*sin(age*(5.5+i*.54))*(narrow?.084:.12)
    const scale=narrow?min([4.26,2.37,2.11][i],W*[.096,.054,.05][i]):[4.72,5.95,3.58][i]
    const hook=scale*M.lanternHook,chain=len-hook
    const gust=wind*.59+.022*sin(t*(1.7+.19*i)+i+s)+opening*s+jump
    // Limit outward travel near the edge on very tall screens.
    const limit=max(.005,(W/2-Math.abs(x0)-.63*scale)/len)
    const theta=s*min(limit,s*gust)
    const tilt=theta+.031*sin(t*2+i)+impulse*.097*sin(age*8.4)
    const cx=x0+sin(theta)*chain,cy=chain*cos(theta)
    const x=cx+sin(tilt)*hook,y=cy+cos(tilt)*hook
    state.x=x;state.y=y;state.scale=scale
    put(cord,(x0+cx)/2,cy/2,50,.062*size,theta,0,0,null,chain)
    for(let b=0;b<chain;b+=.76*size){
     let node=b/(.76*size)
     let r=(Math.round(node)%4===0?.245:.135)*size
     put(beads,x0+b*sin(theta),b*cos(theta),50,r)
    }
    const yaw=.21*sin(t*.83+i+s)
    const pulse=.91+.063*sin(t*4.2+i*2+s)+.033*sin(7.9*t+s*i)+.86*exp(-2.45*age)
    put(frameMetal,x,y,49,scale,tilt,0,yaw)
    put(glass,x,y,49,scale,tilt,0,yaw,firelight.setScalar(pulse))
    put(glow,x,y,46,scale*(1.67+.82*pulse))
    if(i===1||i===0){
     // Align every jasmine flower with the cord, including mid-swing.
     for(let k=0;k<14;k++){
      const pct=.35+k*.026
      const px=x0+(cx-x0)*pct,py=cy*pct
      if(k%5===2)put(roses,px,py,49,.36*size,theta+k*.7,.14,0,0xffa122)
      else put(jasmine,px,py,49,(.315+.042*sin(k))*size,theta+k*.7,.27*sin(k))
     }
     for(let h of [.28,.75]){
      put(roses,x0+(cx-x0)*h,cy*h,48,scale*.19,theta,.12,.1,h<.5?0xd82045:0xffad30)
     }
    }
   })
  }
 }
 function procession(t,off){
  // Luminous flames, their cast pools of light, and independent garlands.
  const placements=narrow?[2.5,6.9,14,25,43,62]:[2,5,10,17,26,39,56,76]
  for(let j=0;j<placements.length;j++){
   const v=placements[j]
   const {span,y,distance:d}=roadAt(v,W)
   if(extent===1&&(y-off>126||y-off< -4))continue
   const r=min(9,span*(narrow?.125:.067))
   for(const side of [-1,1]){
    const x=side*span*.576
    const f=sin(4.3*t+v+side)*.09+cos(7.2*t+side)*.06
    put(shadow,x,y+.05*r,d-1.35,r*1.45,0,0,0,null,r*.37)
    put(lamp,x,y,d-1,r,0,.13)
    for(let layer of [-1,0,1]){
     const fy=y-r*(layer===0?1.74:1.69)
     put(flame,x+r*.373*layer,fy,d-1.7,r*(layer===0?1:.69),f*.48,0,0,null,r*(1+f+layer*.14))
     put(glow,x+r*.373*layer,fy-r*.19,d-3,r*(1.66+f))
    }
    const bx=x+side*r*.73
    put(shadow,bx,y+.15*r,d-2.8,r*2.2,0,0,0,null,r*.54)
    for(let n=0;n<8;n++){
     const a=n*2.4+j
     const ox=cos(a)*r*.57,oy=sin(a)*r*.38+.035*r*sin(t*1.8+n+j)
     put(greens,bx+ox,y-.37*r+oy,d-.6,.82*r,PI+a*.82,0,.36*sin(n),0x637526)
     put(roses,bx+ox,y-.33*r+oy,d-2.1,r*(.33+.068*sin(n)),a,.38*sin(n),.37*cos(n),palette[(n+j)%palette.length])
    }
    put(jasmine,bx,y-.29*r,d-3.7,.15*r,j)
    for(let b=0;b<5;b++){
     put(jasmine,bx+r*.5*cos(b*1.256),y-.37*r+r*.54*sin(b*1.256),d-3.2,.113*r,b+j,.22*sin(b+j))
    }
   }
  }
  if(off<83||extent>1){
   for(let [i,[x,y]] of gateLights.entries()){
    const size=palace.scale.y/1.18
    put(glow,x*palace.scale.x/1.18,foot-y*size,108,(.17+.04*sin(i+2.3*t))*size)
   }
  }
 }
 function air(t,off){
  let night=mode==='night'
  const u=cloudMaterial.uniforms
  u.time.value=t
  u.tint.value.set(...(night?[.78,.79,1]:mode==='dusk'?[1,.7,.61]:[1,.97,1]))
  for(let i=0;i<clouds.length;i++){
   const x=[-.37,.38,-.30,.26][i]
   const y=[20,31,49,9][i]
   place(clouds[i],(x+.114*sin(t*.08+i*2.5))*W,y+sin(t*.14+i)*1.12+off*.29,172,W*(i<2?.41:.53),i<2?10:8)
  }
  birds.count=0
  birds.material.uniforms.time.value=t
  birds.material.uniforms.ink.value.set(night?0xffd4a1:0x44304c)
  const period=(t*.030+.16)%1
  for(let i=0;i<8;i++){
   const x=(period*1.43-.72)-Math.abs(i-3)*.032
   let y=(narrow?45:48)-9*sin(period*3)+i*.92+sin(t*.58+i*.3)*.93
   if(!narrow)y-=8*sin(period*5)
   const size=(narrow?.92:1.32)*(.73+.28*cos(i*1.9))
   put(birds,x*W,y+off*.28,146,size,.07+.12*sin(t*.42+i),.5,-.15)
  }
  birds.instanceMatrix.needsUpdate=true
  const ball=26
  for(let i=0;i<(economy?12:ball);i++){
   const spin=t*.62+i*13
   const p=(i*.39+.062*t*(1+.23*cos(i*5)))%1
   const x=W*((i%2?1:-1)*(.22+.26*cos(i*3.74))+.049*sin(t*.93+i))
   put(loose,x,p*118-8+off*.84,27+i%7,(narrow?.81:1.27)*(.72+.4*sin(i)),spin*1.8,spin*1.45,spin*.76,palette[i%5])
  }
 }
 function draw(ms,elapsed){
  if(!lastImage||!height||disposed)return
  const off=0
  const delta=first?0:max(0,min(.33,elapsed*.001))
  anim=still?12:anim+delta
  const sceneTime=anim
  cam.projectionMatrix.elements[9]=1/extent-1
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  bloom+=delta
  bouquet.uniforms.bloomTime.value=still?10:bloom
  const target=colors[mode]
  if(still)shade.set(...target)
  else shade.lerp(colorVector.set(...target),.09)
  palace.material.uniforms.shade.value.copy(shade)
  palace.material.uniforms.time.value=sceneTime
  waterInfo.shade.value.copy(shade)
  waterInfo.clock.value=sceneTime
  waterInfo.mixSky.value=still?1:smooth(0,970,ms-changed)
  if(waterInfo.mixSky.value===1&&previousTexture){
   previousTexture.dispose();previousTexture=null
   waterInfo.previous.value=skyTexture
  }
  bronze.uniforms.sun.value=gold.uniforms.sun.value=mode==='day'?1:0
  for(const batch of bank)batch.count=0
  ornaments(sceneTime,off)
  air(sceneTime,off)
  procession(sceneTime,off)
  for(const batch of bank){
   if(!batch.count)continue
   for(const attribute of [batch.instanceMatrix,batch.instanceColor]){
    if(!attribute)continue
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0,batch.count*attribute.itemSize)
    attribute.needsUpdate=true
   }
  }
  waterInfo.hasWaves.value=ripples.render(renderer,ms*.001)
  renderer.render(root,cam)
  pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  if(first){
   canvas.classList.add('painted')
   canvas.parentElement.classList.add('rendered')
  }
 }
 const colorVector=new T.Vector3()
 let raf=0,dirty=false
 function request(force){
  dirty=dirty||force
  if(!raf&&running&&!disposed&&!document.hidden)raf=requestAnimationFrame(frame)
 }
 function frame(ms){
  raf=0
  if(!running||disposed||document.hidden||!lastImage||!height)return
  // One in-flight frame at most. The compositor can move the completed
  // panorama without waiting on GL or rebuilding the model matrices.
  if(pending){
   if(gl.clientWaitSync(pending,0,0)===gl.TIMEOUT_EXPIRED){
    request(false)
    return
   }
   gl.deleteSync(pending);pending=null
  }
  if(first&&canvas.classList.contains('painted')){
   first=false
   firstPaint()
  }
  if(!first&&(document.documentElement.classList.contains('opening')||document.querySelector('dialog[open]')))return
  const elapsed=ms-lastTime
  if(dirty||elapsed>=budget.interval(moving)){
   if(!first&&!dirty&&budget.sample(elapsed,moving))canvas.dataset.cadence=String(budget.tier)
   lastTime=ms;dirty=false
   draw(ms,elapsed)
  }
  if(first||(!still&&running))request(false)
 }
 function theme(img,key){
  if(img===lastImage&&mode===key)return
  lastImage=img;mode=key
  previousTexture?.dispose()
  previousTexture=skyTexture;changed=skyTexture?performance.now():-10000
  skyTexture=new T.Texture(img);skyTexture.needsUpdate=true
  waterInfo.skyMap.value=skyTexture
  waterInfo.previous.value=previousTexture||skyTexture
  request(true)
 }
 function touch(x,y){
  if(still||disposed)return
  const worldY=y
  const shoreY=(foot-.06)/100
  if(worldY<.41){
   let nearest=null,best=Infinity
   for(const light of lanterns){
    const d=Math.hypot((x-.5)*W-light.x,worldY*100-light.y)
    if(d<best&&d<max(2100/height,2.55,light.scale*1.08)){best=d;nearest=light}
   }
   if(nearest){
    nearest.start=anim
    nearest.direction=nearest.x<0?1:-1
    request(true)
    return 'bell'
   }
  }
  if(worldY>=shoreY&&worldY<=shoreY+lakeDepth){
   ripples.add(x,worldY-shoreY,performance.now()*.001)
   request(true)
   return 'drop'
  }
 }
 function scroll(amount,inMotion=false){
  const wasRunning=running
  moving=inMotion
  running=first||amount<(still?1:1.52)
  if(running&&(!still||!wasRunning||first))request(false)
 }
 function resume(){
  lastTime=performance.now()
  request(true)
 }
 window.addEventListener('invitationready',resume)
 function stop(){
  disposed=true
  window.removeEventListener('invitationready',resume)
  firstPaint()
  if(pending)gl.deleteSync(pending)
  cancelAnimationFrame(raf)
  for(let obj of root.children){
   obj.geometry?.dispose();obj.material?.dispose()
   if(obj.isInstancedMesh)obj.dispose()
  }
  cloudMaterial.uniforms.noiseTex.value.dispose()
  silk.dispose();skin.dispose();skyTexture?.dispose();previousTexture?.dispose()
  ripples.dispose()
  renderer.dispose()
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();onFail()},{once:true})
 resize()
 return {theme,scroll,resize,touch,stop,ready}
}
window.createRoyalScene=build
