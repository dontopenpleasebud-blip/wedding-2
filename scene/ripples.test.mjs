import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeRipples,lifetime,Wavefronts} from './ripples.js'

test('a later impact never restarts an earlier wave, even at the same point',()=>{
 const waves=new Wavefronts()
 waves.add(.4,.12,0)
 waves.add(.4,.12,1)
 waves.add(.8,.05,2)
 waves.expire(lifetime-.01)
 assert.deepEqual(waves.active.map(t=>t.born),[0,1,2])
 waves.expire(lifetime+.1)
 assert.deepEqual(waves.active.map(t=>t.born),[1,2])
 waves.expire(lifetime+1.1)
 assert.deepEqual(waves.active.map(t=>t.born),[2])
 waves.expire(lifetime+2.1)
 assert.equal(waves.active.length,0)
})

test('the instance buffer can grow mid-animation and empty frames do no extra drawing',()=>{
 const water=makeRipples()
 let active=null,draws=0,instanceCount,ages
 const renderer={
  setRenderTarget(target){active=target},
  render(scene){
   assert.ok(active)
   draws++
   const geometry=scene.children[0].geometry
   instanceCount=geometry.instanceCount
   const attr=geometry.getAttribute('impact')
   ages=Array.from({length:instanceCount},(_,i)=>attr.getZ(i))
   // The lake projection flips Y. Check front-face winding after projection.
   const pts=geometry.getAttribute('position')
   const [a,b,c]=geometry.index.array
   const area=(pts.getX(b)-pts.getX(a))*(pts.getY(c)-pts.getY(a))
             -(pts.getY(b)-pts.getY(a))*(pts.getX(c)-pts.getX(a))
   assert.ok(area<0)
  }
 }
 water.resize(390,844,390/844)
 water.add(.7,-.1,0)
 assert.equal(water.render(renderer,0),false)
 water.add(.62,.18,0)
 assert.equal(water.render(renderer,.25),true)
 assert.equal(instanceCount,1)
 for(let i=0;i<64;i++)water.add(i/64,.11,1)
 assert.equal(water.render(renderer,1.5),true)
 assert.equal(instanceCount,65)
 assert.equal(ages[0],1.5)
 assert.ok(ages.slice(1).every(age=>age===.5))
 assert.equal(active,null)
 water.resize(844,390,844/390)
 water.render(renderer,lifetime+.05)
 assert.equal(instanceCount,64)
 assert.equal(water.render(renderer,lifetime+1.1),false)
 assert.equal(draws,3)
 water.dispose()
})
