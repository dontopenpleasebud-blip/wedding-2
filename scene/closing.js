import * as T from 'three'
import {water} from './surfaces.js'
import {makeRipples} from './ripples.js'

// The painted skyline already has a reflection. Reuse the moving lake and
// impact pass without drawing the central entrance or the ceremonial aisle.
window.createClosingLake=function(canvas,lowPower){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)return null
 const renderer=new T.WebGLRenderer({canvas,context:gl})
 renderer.setClearColor(0,0)
 const camera=new T.OrthographicCamera(-.5,.5,.5,-.5,.1,3)
 camera.position.z=1
 const scene=new T.Scene(),surface=water(true)
 scene.add(surface)
 const u=surface.material.uniforms
 const waves=makeRipples(.32)
 u.rippleMap.value=waves.texture
 u.rippleDepth.value=.32
 let texture=null,origin=0
 return {
  resize(width,height,shore,portion){
   const dpr=Math.min(devicePixelRatio,lowPower?1:1.65,Math.sqrt(820000/(width*height*(1-shore))))
   renderer.setSize(Math.ceil(width*dpr),Math.ceil(height*dpr*(1-shore)),false)
   u.aspect.value=width/height
   u.shore.value=shore
   u.portion.value=portion
   waves.resize(width*dpr,height*dpr,width/height)
  },
  theme(image){
   if(texture?.image===image)return
   texture?.dispose()
   texture=new T.Texture(image)
   texture.needsUpdate=true
   u.skyMap.value=u.previous.value=texture
  },
  impact(x,z){waves.add(x,z,performance.now()*.001)},
  draw(ms){
   if(!texture)return
   if(!origin)origin=ms
   u.clock.value=(ms-origin)*.001
   u.hasWaves.value=waves.render(renderer,ms*.001)
   renderer.render(scene,camera)
  },
  dispose(){
   texture?.dispose()
   waves.dispose()
   surface.geometry.dispose()
   surface.material.dispose()
   renderer.dispose()
  }
 }
}
