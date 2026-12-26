const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const phone=matchMedia('(max-aspect-ratio: 4/5)')
const stage=$('.stage'), canvas=$('#water'), lake=$('#lake')
const ctx=canvas.getContext('2d',{alpha:true})
const lightIcon=$('#lighting use')
const liteMode=param.get('motion')==='light'||!!navigator.connection?.saveData||navigator.deviceMemory<=1
const lowPower=liteMode||navigator.deviceMemory<=3||navigator.hardwareConcurrency<=4
const random=(lo,hi)=> lo+Math.random()*(hi-lo)
let scene,loading=0,lightName='',horizon=.69,visible=true
let accents, royal, generation=0
let height=0,renderId=0,last=0
const clamp=x=>Math.max(0,Math.min(1,x))
let observer,ritual,closing,venueWatcher
const nativeBirds=CSS.supports('view-timeline-name:--peacocks')&&CSS.supports('animation-timeline:--peacocks')
let birdFrames=[]
function trackBirds(){
 if(!birdFrames.length)return
 const viewport=document.documentElement.clientHeight
 // Read both stationary boxes before writing to either. No layout changes
 // and no second scroll loop on WebViews without view timelines.
 const boxes=birdFrames.map(pair=>pair.getBoundingClientRect())
 boxes.forEach(({top,height},i)=>{
  const seek=-clamp((viewport-top)/(viewport+height))
  birdFrames[i].style.setProperty('--bird-seek',seek.toFixed(4)+'s')
 })
}
function observeStory(){
 birdFrames=nativeBirds||reduced.matches?[]:$$('.bird-pair')
 requestAnimationFrame(fitLettering)
 venueWatcher?.disconnect()
 if('IntersectionObserver' in window&&!reduced.matches){
  venueWatcher=new IntersectionObserver(([entry])=>entry.target.classList.toggle('in-view',entry.isIntersecting),{rootMargin:'120px'})
  venueWatcher.observe($('#venue'))
 }
 closing?.dispose()
 closing=watchClosingLake()
 if(lake.lastElementChild)closing.theme(lake.lastElementChild)
 ritual?.dispose()
 ritual=liteMode?null:window.createMandap?.($('.ritual'),reduced.matches,lowPower)
 accents?.disconnect()
 if(!lowPower && !reduced.matches && 'IntersectionObserver' in window){
  accents=new IntersectionObserver(entries=>{
   for(const item of entries)item.target.classList.toggle('paused',!item.isIntersecting)
  })
  for(const section of $$('.temple,footer')){
   const lights=$('.world .glints').cloneNode(true)
   lights.setAttribute('aria-hidden','true')
   lights.querySelectorAll('i:nth-child(odd)').forEach(node=>node.remove())
   section.querySelector('.glints')?.remove()
   section.append(lights)
   accents.observe(lights)
  }
 }
 observer?.disconnect()
 if(!('IntersectionObserver' in window)||reduced.matches){
  for(const node of $$('.reveal.waiting'))node.classList.remove('waiting')
  return
 }
 observer=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
   entry.target.classList.remove('waiting')
   observer.unobserve(entry.target)
  }
 },{rootMargin:'0px 0px 5% 0px',threshold:0})
 for(const node of $$('.reveal')){
  if(node.getBoundingClientRect().top>=innerHeight)node.classList.add('waiting')
  observer.observe(node)
 }
}
function drawParticles(){
 const mobile=phone.matches
 function particles(container,num,size,duration,place){
  const group=document.createDocumentFragment()
  for(let i=0;i<num;i++){
   let [x,y,s]=place(i)
   let p=document.createElement('i')
   p.style.cssText=`left:${x}%;top:${y}%;--s:${s||random(...size)}px;--d:${random(...duration)}s;--delay:${-random(1,25)}s;`
   group.append(p)
  }
  $(container).replaceChildren(group)
 }
 const lights=mobile?[[83,46,9],[74,52,5],[20,54,4],[12,40,5],[72,17,4]]:[[77.5,24,15],[73,40,8],[21,44,11],[25,36,5],[29,52,6],[68,48,4],[80,32,5],[33,49,4],[70,15,5]]
 particles('#lanterns',lights.length,[],[9,16],i=>lights[i])
 particles('#breeze',lowPower?7:mobile?13:24,mobile?[5,11]:[6,15],[10,21],i=>[i%2===0?random(1,29):random(66,99),0])
 particles('.glints',lowPower?14:mobile?31:61,[1,3.6],[1.2,4.7],i=>[random(4,96),i%3?random(55,mobile?72:68):random(0,38)])
}
// Keep the previous scene visible until the chosen source has decoded.
async function changeLight(){
 const name=sky(), key=name+(phone.matches?'-m':''), src=window.vennelaSkies?.[key]||'assets/'+key+'.webp'
 lightIcon.setAttribute('href','#'+light)
 if(src===lightName)return
 const seq=++loading
 const img=new Image()
 img.className='scene wait'
 img.alt=''
 img.fetchPriority='high'
 img.src=src
 try{await img.decode()}catch{
  if(seq===loading)notifyText(t('చిత్రం లోడ్ కాలేదు','Scene unavailable. Check your connection.'))
  return
 }
 if(seq!==loading)return
 const old=scene
 if(old)canvas.style.opacity=0
 lake.append(img)
 html.dataset.sky=name
 lightName=src
 closing?.theme(img)
 royal?.theme(img,name)
 html.style.setProperty('--scene','url("'+src+'")')
 img.getBoundingClientRect()
 img.classList.remove('wait')
 function complete(){
  if(seq!==loading)return
  for(const other of [...lake.children])if(other!==img)other.remove()
  scene=img
  royal?.theme(img,name)
  resizeWater()
  canvas.style.opacity=1
  animate()
 }
 if(!old||reduced.matches)complete()
 else setTimeout(complete,1030)
}
function resizeWater(){
 horizon=phone.matches ? .724 : .694
 canvas.width=Math.round(Math.min(lowPower?620:1360,stage.clientWidth*Math.min(1.7,devicePixelRatio)))
 canvas.height=Math.round(Math.min(lowPower?112:240,stage.clientHeight*(1-horizon)))
}
// Only the lake is redrawn. Rows sample the actual reflection in the current
// painting, moving farther and slower in the foreground than at the far shore.
function reflection(ms,canvas,ctx,scene,horizon,portion,extended=false){
 const w=canvas.width,h=canvas.height,t=ms*.001
 const iw=scene.naturalWidth,ih=scene.naturalHeight
 const pixels=(1-horizon)*ih/h
 const step=lowPower?3:2
 for(let y=0;y<h;y+=step){
  const z=y/h, depth=Math.sqrt(z)
  const phase=depth*115
  const long=Math.sin(phase*.8-t*1.55)
  const small=Math.sin(phase*2.7+1.8*t+y*.11)
  const dx=(.28+depth)*(long*.0025+small*.0015+Math.sin(phase*5.5-t*2.3)*.0013)*w
  const dy=depth*(.92*Math.sin(phase*.46-t*1.12)+.52*small)
  // The entrance extends below the first screen. Keep the distant
  // shoreline at its original scale and stretch only the near ripples.
  const row=extended?h*(1-(1-z)**3.35):y
  const top=Math.min(ih-step*pixels,ih*horizon+(row+dy)*pixels)
  ctx.drawImage(scene,iw*(1-portion)*.5,top,iw*portion,step*pixels,dx-5,y,w+10,step)
 }
}
function loop(ms){
 renderId=0
 if(royal)return
 if(!visible||document.hidden||reduced.matches||!scene||html.classList.contains('opening'))return
 if(ms-last>=(lowPower?65:scrolling?48:32)){
  last=ms
  reflection(ms,canvas,ctx,scene,horizon,1,true)
 }
 renderId=requestAnimationFrame(loop)
}
function animate(){if(!renderId&&visible&&!document.hidden&&!reduced.matches)renderId=requestAnimationFrame(loop)}
const scrollTimeline=CSS.supports('animation-timeline:scroll()')&&CSS.supports('animation-range:0px 1px')
const controlBar=$('#controls')
const world=$('.world'),heading=$('.headline'),hint=$('.scroll'),couple=$('.newlyweds')
let frame=0,scrolling=false,scrollTimer=0
function paintScroll(){
 frame=0
 const ratio=Math.max(0,scrollY/height)
 trackBirds()
 const active=ratio<(reduced.matches?1:1.55)
 controlBar.classList.toggle('reading',ratio>=(reduced.matches?.86:1.8))
 if(active!==visible){
  visible=active
  stage.classList.toggle('paused',!active)
  animate()
 }
 royal?.scroll(ratio,scrolling)
 if(scrollTimeline||reduced.matches)return
 // Older browsers need only local style writes. The
 // geometry and aisle themselves never use JS positioning.
 const progress=clamp(ratio)
 heading.parentElement.style.clipPath='inset(0 0 '+Math.min(100,38+100*progress)+'%)'
 world.style.transform='translate3d(0,'+(-63*progress)+'%,0)'
 const fade=clamp(progress/(phone.matches?.58:.49))
 heading.style.transform='perspective(900px) translate3d(0,'+(-fade*5)+'%,0) rotateX('+(fade*14)+'deg) scale('+(1-.1*fade)+')'
 heading.style.opacity=clamp((1-fade)*2.35)
 hint.style.opacity=clamp(1-ratio*9)
 const step=clamp(progress/.72),pace=step*6*Math.PI
 couple.style.transform='translate3d(-53%,'+(-height*.108*step)+'px,0) scale('+(1-.39*step)+')'
 couple.firstElementChild.style.transform='translate3d('+(Math.sin(pace)*1.3)+'%,'+(-(Math.sin(pace)**2)*.86)+'%,0) rotate('+(Math.sin(pace)*.9)+'deg)'
}
function onScroll(){if(!frame)frame=requestAnimationFrame(paintScroll)}
function setMoving(value){
 if(scrolling===value)return
 scrolling=value
 ritual?.moving(value)
 closing?.moving(value)
 if(!value){animate();onScroll()}
}
function handleScroll(){
 setMoving(true)
 onScroll()
 clearTimeout(scrollTimer)
 scrollTimer=setTimeout(()=>setMoving(false),130)
}

// Reserve the side garlands and roofline even when the demo names change.
const measure=document.createElement('canvas').getContext('2d')
function fitLettering(){
 const header=$('.headline'),title=header.querySelector('h1'),signature=$('.signature')
 function fit(node,lines,limit,minSize){
  node.style.removeProperty('font-size')
  const style=getComputedStyle(node)
  measure.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
  const width=Math.max(...lines.map(line=>measure.measureText(line).width))
  const factor=limit/width,initial=parseFloat(style.fontSize)
  if(factor<1)node.style.fontSize=Math.max(Math.min(minSize,initial),initial*factor)+'px'
 }
 const namesInTitle=[...title.querySelectorAll('span')].map(n=>n.textContent)
 fit(title,phone.matches?namesInTitle:[namesInTitle.join(' & ')],stage.clientWidth*(phone.matches?.70:.672),14)
 fit(signature,[signature.textContent],signature.clientWidth*.98,Math.min(35,signature.clientWidth*.1))
 const portraits=$('.portraits')
 portraits.classList.remove('single-column')
 const captions=$$('figcaption h3')
 for(const label of captions)fit(label,[label.textContent],label.clientWidth*.975,16)
 const smaller=Math.min(...captions.map(label=>parseFloat(getComputedStyle(label).fontSize)))
 for(const label of captions)label.style.fontSize=smaller+'px'
 if(captions.some(label=>label.offsetHeight>smaller*1.7)&&innerWidth<560){
  portraits.classList.add('single-column')
  for(const label of captions)label.style.removeProperty('font-size')
 }
 for(const label of $$('.contacts h3'))fit(label,[label.textContent],label.parentElement.clientWidth*.91,16)
 const roof=stage.clientHeight*(.737-.497*Math.min(phone.matches?.45:.56,stage.clientWidth/stage.clientHeight*(phone.matches?.87:.435)))
 const overflow=header.offsetTop+header.offsetHeight-roof+10
 if(overflow>0){
  const font=parseFloat(getComputedStyle(title).fontSize)
  title.style.fontSize=Math.max(14,font*(1-overflow/title.offsetHeight))+'px'
 }
}
let width=0,density=0
function layout(force=false){
 const h=stage.clientHeight||innerHeight,w=stage.clientWidth
 if(!force&&height===h&&width===w&&density===devicePixelRatio)return
 height=h;width=w;density=devicePixelRatio
 fitLettering();resizeWater();royal?.resize();onScroll()
}
// The closing landscape is cropped horizontally only. Its painted waterline,
// animation and the finger coordinates all use the same height and crop.
function watchClosingLake(){
 const shore=$('.closing-landscape'),strip=shore.querySelector('.closing-water')
 let surface=strip.querySelector('canvas'),image,view,flat,top=.724,portion=1
 let raf=0,previous=-100,shown=false,failed=false,travelling=false
 const active=()=>shown&&!reduced.matches&&!document.hidden&&image&&!panel.open
 function wake(){if(!raf&&active())raf=requestAnimationFrame(frame)}
 function resize(){
  if(!image)return
  const width=shore.clientWidth,height=shore.clientHeight
  if(!width||!height)return
  top=image.naturalWidth<image.naturalHeight?.724:.694
  portion=Math.min(1,(width/height)/(image.naturalWidth/image.naturalHeight))
  shore.style.backgroundSize=(100/portion)+'% 100%'
  strip.style.top=(100*top)+'%'
  if(view)view.resize(width,height,top,portion)
  if(flat){
   surface.width=Math.min(1320,width)
   surface.height=Math.min(300,Math.ceil(height*(1-top)))
  }
  wake()
 }
 function fallback(){
  view?.dispose();view=null
  failed=true
  const next=document.createElement('canvas')
  surface.replaceWith(next);surface=next
  flat=surface.getContext('2d')
  resize()
 }
 function start(){
  try{
   view=liteMode?null:window.createClosingLake?.(surface,lowPower)
   if(!view){fallback();return}
   surface.addEventListener('webglcontextlost',fallback,{once:true})
   view.theme(image)
   resize()
  }catch{fallback()}
 }
 function frame(ms){
  raf=0
  if(!active())return
  if(!view&&!failed)start()
  if(ms-previous>=(travelling?(lowPower?65:40):lowPower?49:30)){
   previous=ms
   if(view)view.draw(ms)
   if(flat)reflection(ms,surface,flat,image,top,portion)
   surface.classList.add('running')
  }
  wake()
 }
 const sight=new IntersectionObserver(entries=>{
  shown=entries[0].isIntersecting;wake()
 },{rootMargin:'160px 0px'})
 sight.observe(strip)
 const sizing=new ResizeObserver(resize)
 sizing.observe(shore)
 document.addEventListener('visibilitychange',wake)
 panel.addEventListener('close',wake)
 return {
  moving(value){travelling=value;wake()},
  theme(img){
   if(image===img)return
   image=img
   view?.theme(img)
   resize()
  },
  touch(x,y){
   if(reduced.matches||!image)return
   if(!view&&!failed)start()
   if(view)view.impact(x,y*(1-top))
   else addRing(strip,x,y)
   wake()
  },
  dispose(){
   cancelAnimationFrame(raf)
   sight.disconnect();sizing.disconnect()
   document.removeEventListener('visibilitychange',wake)
   panel.removeEventListener('close',wake)
   surface.removeEventListener('webglcontextlost',fallback)
   view?.dispose()
   surface.classList.remove('running')
  }
 }
}

function addRing(layer,x,y){
 const wave=document.createElement('span')
 wave.className='tap-wave'
 wave.style.left=x*100+'%'
 wave.style.top=y*100+'%'
 layer.prepend(wave)
 setTimeout(()=>wave.remove(),3200)
}
function tapScene(event,area){
 if(event.target.closest('a,button'))return
 const rect=area.getBoundingClientRect()
 const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height
 if(area!==stage){closing?.touch(x,y);tapSounds.play('drop');return}
 const bounds=$('#set').getBoundingClientRect()
 const localY=(event.clientY-bounds.top)/bounds.height
 // The runner covers the middle of the lake. Ignore touches on the cloth.
 if(localY>=.736){
  const mobile=bounds.width/bounds.height<.86
  const distance=clamp((localY-.736)/(mobile?.74:.95))
  const span=1-(mobile?.885:.938)*(1-distance)**(mobile?1.29:1.25)
  if(Math.abs(x-.5)<=span*.665)return
 }
 if(royal&&!reduced.matches){
  const sound=royal.touch(x,localY)
  if(sound)tapSounds.play(sound)
  return
 }
 if(localY>=.736&&localY<=1.416){
  tapSounds.play('drop')
  if(!reduced.matches)addRing($('.still-city'),x,localY)
 }else if(localY<.41){
  const lamps=phone.matches?[[.092,.286],[.051,.198],[.17,.1475]]:[[.057,.248],[.111,.32],[.158,.168]]
  const hit=lamps.some(([bx,by])=>Math.hypot((Math.min(x,1-x)-bx)*bounds.width,(localY-by)*bounds.height)<Math.max(23,.036*bounds.height))
  if(hit)tapSounds.play('bell')
 }
}
// Track fingers separately and leave scrolling and pinching to the browser.
const tapArea=event=>event.target.closest('.stage,.closing-water')
if('PointerEvent' in window){
 const starts=new Map()
 document.addEventListener('pointerdown',event=>{
  const area=tapArea(event)
  if(!area||event.button!==0||event.target.closest('a,button'))return
  starts.set(event.pointerId,{x:event.clientX,y:event.clientY,area})
 },{passive:true})
 window.addEventListener('pointercancel',event=>starts.delete(event.pointerId),{passive:true})
 window.addEventListener('pointerup',event=>{
  const start=starts.get(event.pointerId)
  starts.delete(event.pointerId)
  if(!start||!start.area.contains(event.target))return
  if(Math.hypot(event.clientX-start.x,event.clientY-start.y)<=12)tapScene(event,start.area)
 },{passive:true})
 window.addEventListener('blur',()=>starts.clear())
}else document.addEventListener('click',event=>{
 const area=tapArea(event)
 if(area)tapScene(event,area)
})
window.addEventListener('scroll',handleScroll,{passive:true})
let sizeTimer
function scheduleLayout(){
 clearTimeout(sizeTimer)
 sizeTimer=setTimeout(layout,130)
}
window.addEventListener('resize',scheduleLayout)
// A browser can move between two monitors with the same CSS size but
// different pixel densities. Re-arm for the current density on each change.
function watchDensity(){
 const display=matchMedia('(resolution: '+devicePixelRatio+'dppx)')
 display.addEventListener('change',()=>{scheduleLayout();watchDensity()},{once:true})
}
watchDensity()
phone.addEventListener('change',()=>{changeLight();drawParticles()})
reduced.addEventListener('change',()=>{observeStory();layout(true);initScene();animate()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){changeLight();animate();onScroll()}})
setInterval(()=>{if(!document.hidden&&light==='auto')changeLight()},60000)
const skyReady=changeLight()
layout()
drawParticles()
observeStory()
document.fonts.ready.then(fitLettering)

async function initScene(){
 const version=++generation
 if(royal)royal.stop()
 royal=null
 function fallback(){
  if(version!==generation)return
  royal=null
  stage.classList.remove('webgl')
  stage.classList.add('lightweight')
  animate();onScroll()
 }
 try{
  if(liteMode){fallback();return}
  const app=await window.createRoyalScene({canvas:$('#royal'),still:reduced.matches,economy:lowPower,onFail:fallback})
  if(version!==generation){app.stop();return}
  royal=app
  if(scene)app.theme(scene,sky())
  stage.classList.remove('lightweight')
  stage.classList.add('webgl')
  onScroll()
  await skyReady
  if(scene)await app.ready
  else{app.stop();fallback()}
 }catch(error){console.warn('Using the lightweight scene',error.message);fallback()}
}
// Decode every image on this invitation, including initially offscreen event
// art. Alternate times of day are requested only when the guest selects them.
async function welcomeGuests(skyReady,firstFrame){
 const overlay=$('#welcome')
 if(!overlay)return
 const meter=overlay.querySelector('.welcome-progress'),bar=meter.querySelector('i')
 const delay=ms=>new Promise(done=>setTimeout(done,ms))
 const minimum=reduced.matches?0:Math.max(0,1620-(performance.now()-welcomeStarted))
 const tasks=[skyReady,firstFrame]
 const seen=new Set()
 function decode(img){
  if(!img.src||seen.has(img.src))return
  seen.add(img.src)
  img.loading='eager'
  const done=img.decode?img.decode():img.complete?Promise.resolve():new Promise((ok,no)=>{
   img.addEventListener('load',ok,{once:true})
   img.addEventListener('error',no,{once:true})
  })
  tasks.push(done.catch(()=>{
   if(img.isConnected&&img.complete&&!img.naturalWidth){
    img.style.visibility='hidden'
    const portrait=img.closest('.portrait>div')
    if(portrait)portrait.dataset.initial=Array.from(img.alt)[0]||'✦'
   }
  }))
 }
 for(const img of document.querySelectorAll('main img'))decode(img)
 // Read the responsive CSS selection itself, including offline data URLs.
 for(const [selector,pseudo] of [['#story','::before'],['.brocade'],['.still-city','::before'],['.ritual'],['.event-art:not(img)']]){
  const el=$(selector)
  if(!el)continue
  const raw=getComputedStyle(el,pseudo).backgroundImage
  const url=raw.match(/url\("([^"]+)"\)/)?.[1]
  if(url){const img=new Image();img.src=url;decode(img)}
 }
 const runner=getComputedStyle(stage).getPropertyValue('--runner-image').match(/url\("?(.*?)"?\)/)?.[1]
 if(runner){const img=new Image();img.src=runner;decode(img)}
 if(document.fonts){
  for(const family of ['NTR','Tiro','Vibes','Gar'])tasks.push(document.fonts.load('20px '+family))
 }
 let settled=0
 function report(){
  const value=Math.round(++settled*100/tasks.length)
  bar.style.transform='scaleX('+value/100+')'
  meter.setAttribute('aria-valuenow',String(value))
 }
 const ready=Promise.allSettled(tasks.map(task=>Promise.resolve(task).finally(report)))
 await Promise.all([ready,delay(minimum)])
 if(!html.classList.contains('opening'))return
 fitLettering()
 if(!royal&&scene&&!reduced.matches)reflection(0,canvas,ctx,scene,horizon,1,true)
 if(!reduced.matches)await delay(230)
 revealInvitation()
}

window.addEventListener('invitationready',()=>{animate();onScroll()},{once:true})
welcomeGuests(skyReady,initScene()).catch(revealInvitation)

// Tapping the chevrons offers a paced view of the approach. Direct input
// always takes priority, including a new navigation choice.
let passage=0
function cancelPassage(){cancelAnimationFrame(passage);passage=0}
for(const type of ['wheel','touchstart','keydown','pointerdown','resize']){
 window.addEventListener(type,cancelPassage,{passive:true,capture:true})
}
function enterPalace(target){
 cancelPassage()
 const from=scrollY, margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0
 const distance=target.getBoundingClientRect().top-margin
 const time=performance.now(),duration=4200
 function step(t){
  const u=clamp((t-time)/duration)
  // A short acceleration and deceleration, with a long constant-speed span.
  const k=.19
  const y=u<k?u*u/(2*k):u>1-k?1-k-(1-u)**2/(2*k):u-k*.5
  window.scrollTo(0,from+distance*y/(1-k))
  if(u<1)passage=requestAnimationFrame(step)
  else{passage=0;target.focus({preventScroll:true})}
 }
 passage=requestAnimationFrame(step)
}

panel.addEventListener('close',onScroll)
