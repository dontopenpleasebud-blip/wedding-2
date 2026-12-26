import test from 'node:test'
import assert from 'node:assert/strict'
import {lakeBanks,roadAt} from './surfaces.js'
import {entranceSize,frameBudget} from './budget.js'
import {lanternFrame,lanternGlass,lanternHook} from './models.js'

test('a single slow frame and a background tab do not lower quality',()=>{
 const budget=frameBudget()
 for(const ms of [16,90,16,17,16,1600,16])assert.equal(budget.sample(ms),false)
 assert.equal(budget.tier,0)
})
test('missed deadlines change frame cadence without scaling down the entrance',()=>{
 const budget=frameBudget()
 const phone=entranceSize(390,844,3,8192)
 const desktop=entranceSize(1920,1080,1,8192)
 for(let tier=1;tier<=2;tier++){
  const delay=budget.interval(false)
  for(let i=0;i<8;i++)assert.equal(budget.sample(68),false)
  assert.equal(budget.sample(68),true)
  assert.equal(budget.tier,tier)
  assert.deepEqual(entranceSize(390,844,3,8192),phone)
  assert.deepEqual(entranceSize(1920,1080,1,8192),desktop)
  assert.ok(budget.interval(false)>delay)
 }
 assert.equal(budget.sample(68),false)
})
test('the entrance fills the physical screen on phones and HiDPI desktops',()=>{
 for(const [w,h,dpr] of [[390,844,3],[428,926,3],[360,780,2],[768,1024,2],[1440,900,2],[1920,1080,2],[3840,2160,1]]){
  const view=entranceSize(w,h,dpr,8192)
  assert.ok(view.width>=w*dpr)
  assert.ok(view.height/view.extent>=h*dpr-1)
  assert.ok(view.extent>=(w/h<=.8?1.705:1.80))
 }
 assert.equal(entranceSize(1920,1080,1,8192).width,2688)
 assert.equal(entranceSize(390,844,3,8192,true).extent,1)
})
test('texture size, renderbuffer, viewport and memory limits are respected',()=>{
 for(const lowMemory of [false,true]){
  for(const [w,h,dpr,max] of [[2560,1440,3,4096],[390,844,3,2048],[5120,2880,2,8192],[1440,3020,3,4096]]){
   const view=entranceSize(w,h,dpr,max,false,lowMemory)
   assert.ok(Math.max(view.width,view.height)<=max)
   assert.ok(view.width*view.height<=(lowMemory?8:15)*1024*1024)
   assert.ok(Math.abs(view.width/w-view.height/h/view.extent)<.004)
  }
 }
})
test('lake banks cover all exposed water and omit hidden wave calculations',()=>{
 for(const width of [45,80,86,178,231]){
  const banks=lakeBanks(width)
  const uv=banks.getAttribute('uv')
  let area=0
  for(let i=0;i<banks.index.count;i+=3){
   const ids=[i,i+1,i+2].map(n=>banks.index.getX(n))
   const [a,b,c]=ids.map(n=>[uv.getX(n),1-uv.getY(n)])
   area+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))*.5
  }
  assert.ok(area>.16&&area<.50)
  const rows=new Map()
  for(let i=0;i<uv.count;i++){
   const y=1-uv.getY(i)
   rows.set(y,Math.min(rows.get(y)??1,Math.abs(uv.getX(i)-.5)))
  }
  for(const [y,gap] of rows)assert.ok(gap<=.665*roadAt(y*100,width).span/width+1e-5)
  banks.dispose()
 }
})


test('continuous swipes keep a positive update rate at every quality level',()=>{
 for(const options of [{},{economy:true},{software:true}]){
  const budget=frameBudget(options)
  let draws=0,previous=0
  for(let ms=0;ms<1800;ms+=1000/60){
   if(ms-previous<budget.interval(true))continue
   assert.ok(ms-previous<110)
   budget.sample(ms-previous,true)
   previous=ms
   draws++
  }
  assert.ok(draws>=17)
  assert.equal(budget.tier,options.software?3:options.economy?1:0)
 }
})

test('the eight lantern panes fit the shared frame and hang below the chain pivot',()=>{
 const frame=lanternFrame(), glass=lanternGlass()
 for(const mesh of [frame,glass]){
  mesh.computeBoundingBox()
  assert.ok(mesh.attributes.position.array.every(Number.isFinite))
  assert.ok(mesh.attributes.normal.array.every(Number.isFinite))
 }
 const bounds=frame.boundingBox
 assert.ok(bounds.containsBox(glass.boundingBox))
 assert.ok(lanternHook<bounds.max.y && lanternHook>glass.boundingBox.max.y)
 assert.equal(glass.index.count,8*2*3)
 // Six lights share one brass batch and one glass batch.
 assert.ok((frame.index.count+glass.index.count)*6/3 < 50000)
 frame.dispose()
 glass.dispose()
})
