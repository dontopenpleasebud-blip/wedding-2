import * as T from 'three'

// Time is per impact, independent of the cadence of the render loop.
export const lifetime=3.1
export const lakeDepth=.68
export class Wavefronts{
 constructor(){ this.active=[] }
 add(x,y,now){
  this.active.push({x,y,born:now})
 }
 expire(now){
  let n=0
  for(const tap of this.active){
   if(now-tap.born<lifetime)this.active[n++]=tap
  }
  this.active.length=n
 }
}

// Draw a small quad around each moving wave. This keeps the cost local to
// each drop. The lake shader takes one sample even where many ripples cross.
export function makeRipples(maxDepth=lakeDepth){
 const waves=new Wavefronts()
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false})
 const layer=new T.Scene(),camera=new T.Camera()
 const material=new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,
  blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,
  uniforms:{aspect:{value:1},depth:{value:maxDepth}},
  vertexShader:`
   attribute vec3 impact;
   uniform float aspect,depth;
   varying vec2 delta;
   varying float age;
   varying float radius;
   void main(){
    age=impact.z;
    // The apparent vertical radius grows toward the near bank.
    float perspective=.235+.32*min(impact.y,.44);
    radius=.009+.123*age/(1.+.30*age);
    delta=position.xy*(radius+.029);
    vec2 p=impact.xy+delta*vec2(1./aspect,perspective);
    gl_Position=vec4(p.x*2.-1.,1.-p.y*2./depth,0.,1.);
   }`,
  fragmentShader:`
   varying vec2 delta;
   varying float age;
   varying float radius;
   void main(){
    float r=length(delta);
    float spread=.0068+.0038*age;
    float q=(r-radius)/spread;
    // A sharp leading crest followed by two progressively weaker troughs.
    float packet=exp(-.23*q*q)*cos(3.55*q);
    packet+=.38*exp(-.23*(q+3.55)*(q+3.55))*cos(3.55*q);
    float fade=(1.-smoothstep(.5,3.1,age))/(1.+.44*age);
    vec2 slope=delta/max(r,.003)*packet*fade;
    // Signed slopes in pairs of positive and negative channels. This works
    // on WebGL2 devices without floating-point blending support.
    gl_FragColor=.30*vec4(max(slope,vec2(0.)),max(-slope,vec2(0.)));
   }`
 })
 let field,capacity=0
 function allocate(n){
  if(field){layer.remove(field);field.geometry.dispose()}
  capacity=n
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 1,-1,0, -1,1,0, 1,1,0],3))
  // The projection reverses Y, so the projected front face uses reversed indices.
  g.setIndex([0,2,1,2,3,1])
  g.setAttribute('impact',new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage))
  field=new T.Mesh(g,material);field.frustumCulled=false;layer.add(field)
 }
 return {
  texture:target.texture,
  add(x,y,now){if(y>=0&&y<=maxDepth)waves.add(x,y,now)},
  resize(w,h,aspect){
   material.uniforms.aspect.value=aspect
   target.setSize(Math.ceil(w*.86),Math.ceil(h*maxDepth*.86))
  },
  render(renderer,now){
   waves.expire(now)
   const count=waves.active.length
   if(!count)return false
   if(count>capacity)allocate(Math.max(16,2**Math.ceil(Math.log2(count))))
   const attr=field.geometry.attributes.impact
   field.geometry.instanceCount=count
   for(let i=0;i<count;i++){
    const tap=waves.active[i]
    attr.setXYZ(i,tap.x,tap.y,Math.max(0,now-tap.born))
   }
   attr.needsUpdate=true
   renderer.setRenderTarget(target)
   renderer.render(layer,camera)
   renderer.setRenderTarget(null)
   return true
  },
  dispose(){field?.geometry.dispose();target.dispose();material.dispose()}
 }
}
