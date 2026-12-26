import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {ghanta,clapper} from './models.js'

// Keep world units aligned with the original painted stage. The camera looks
// down on the carved peetalu and copper kund so their top surfaces show.
function buildDais(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!gl)throw new Error('WebGL2 unavailable')
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true})
 renderer.setClearColor(0,0)
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-836,836,470.5,-470.5,1,4000)
 const group=new T.Group()
 scene.add(group)
 camera.position.z=2000
 group.position.y=470.5-632
 group.rotation.x=.245
 const light=new T.PointLight(0xff7726,16500,290,1.75)
 light.position.set(0,61,97)
 group.add(light)
 scene.add(new T.HemisphereLight(0xffedce,0xec9879,1.6))
 const sun=new T.DirectionalLight(0xffe4aa,2.7)
 sun.position.set(150,240,85);scene.add(sun)
 const rim=new T.DirectionalLight(0xffc495,1.45)
 rim.position.set(-170,60,140);scene.add(rim)
 const brass=new T.MeshPhongMaterial({color:0xc97d21,specular:0xffeab0,shininess:21})
 const rimGold=new T.MeshPhongMaterial({color:0xedb34a,specular:0xfff8bf,shininess:14})
 const copper=new T.MeshPhongMaterial({color:0x904117,specular:0xe7904a,shininess:24})
 const lacquer=new T.MeshPhongMaterial({color:0x781329,specular:0xd87145,shininess:16})
 const red=new T.MeshLambertMaterial({color:0xae0f32})
 const wood=new T.MeshLambertMaterial({color:0x391d14})
 const coals=new T.MeshBasicMaterial({color:0xff661a})
 const parts=new Map()
 let seat=0
 function add(g,m,x,y,z){
  g.translate(x,y,z)
  if(seat)g.translate(-seat,0,0).scale(.91,1.08,1).rotateY(-.087*Math.sign(seat)).translate(seat,0,0)
  if(!parts.has(m))parts.set(m,[])
  parts.get(m).push(g)
 }
 function slab(m,x,y,z,w,h,d){add(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function bead(m,x,y,z,r){add(new T.SphereGeometry(r,9,6),m,x,y,z)}
 function leg(x,z){
  const profile=[[0,0],[8,0],[8,3],[6,4],[8,7],[8,10],[5,14],[5,17],[8,19],[9,23],[7,26],[0,26]]
  add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16),brass,x,0,z)
  for(const y of [3,10,19])add(new T.TorusGeometry(7.8,1,5,16).rotateX(Math.PI*.5),rimGold,x,y,z)
 }
 for(const side of [-1,1]){
  const x=side*101;seat=x
  for(const dx of [-59,59])for(const dz of [-39,39])leg(x+dx,dz)
  slab(copper,x,25,0,138,6,97)
  slab(rimGold,x,28,0,142,3,101)
  slab(lacquer,x,33,0,139,9,98)
  slab(brass,x,39,0,145,4,103)
  slab(rimGold,x,42,0,146,2,104)
  slab(red,x,44,0,136,3,94)
  for(let j=-6;j<=6;j++){
   const bx=x+j*10.2
   add(new T.BoxGeometry(4.7,4.7,1.9).rotateZ(Math.PI/4),rimGold,bx,33,49.4)
   bead(brass,bx,33,50.5,1.45)
   for(const f of [-1,1])bead(rimGold,bx,45.6,f*42,1.45)
  }
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6
   add(new T.SphereGeometry(1,10,6).scale(4,1,10).translate(0,0,14).rotateY(angle),rimGold,x,45.4,0)
  }
  bead(brass,x,45,0,5)
 }
 seat=0
 // The altar has a hollow mouth, stepped sides, inset brass ornaments and logs.
 const z=116
 for(const [w,y,h,m] of [[119,3,6,copper],[123,7,3,rimGold],[106,12,9,brass],[98,17,4,copper],[88,24,12,brass],[96,31,4,copper],[101,34,3,rimGold]]){
  slab(m,0,y,z,w,h,w*.8)
 }
 for(let i=-4;i<=4;i++){
  bead(rimGold,9.4*i,24,z+35,3.1)
  bead(copper,9.4*i,24,z+37.5,1.7)
 }
 for(let side of [-1,1]){
  slab(brass,0,38,z+side*38,108,6,7)
  slab(brass,side*50,38,z,8,6,76)
 }
 slab(wood,0,36,z,93,2,67)
 for(let i=-2;i<=2;i++){
  add(new T.CylinderGeometry(5,6,62,9).rotateZ(1.36).rotateY(i*.78),wood,i*3,40+i,z+5*i)
  for(let j=-2;j<=2;j++)bead(coals,j*14+2,42+Math.sin(j)*3,z+i*12,2+Math.cos(i))
 }
 for(const [material,items] of parts){
  const mesh=new T.Mesh(mergeGeometries(items),material)
  group.add(mesh)
  for(const item of items)item.dispose()
 }
 parts.clear()
 const quad=new T.PlaneGeometry(1,1)
 function shadow(x,y,width,height,strength){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{strength:{value:strength}},
   vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;uniform float strength;void main(){gl_FragColor=vec4(.25,.026,.008,strength*(1.-smoothstep(.13,.51,length(v))));}`})
  const plane=new T.Mesh(quad,mat);plane.position.set(x,470.5-y,-140);plane.scale.set(width,height,1);plane.renderOrder=-2;scene.add(plane)
 }
 shadow(-101,636,192,46,.72);shadow(101,636,192,46,.72);shadow(0,663,190,47,.82)
 // Light from the step lamps and two standing lamps.
 const aura=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec2 s;void main(){s=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 s;void main(){gl_FragColor=vec4(1.,.53,.13,.69*pow(max(0.,1.-2.*length(s)),2.6));}`})
 const lamps=new T.InstancedMesh(quad,aura,18)
 lamps.frustumCulled=false;scene.add(lamps)
 const points=[[254,689],[272,716],[293,741],[319,762],[354,791],[400,822],[462,859],[192,515],[476,527]]
 const chains=[]
 for(const side of [-1,1]){
  const chain=new T.Group()
  chain.position.set(212*side,470.5-283,22)
  const string=new T.Mesh(new T.CylinderGeometry(1.32,1.32,107,8),brass)
  string.position.y=-53;chain.add(string)
  const collar=new T.Mesh(ghanta(),brass)
  collar.scale.setScalar(30);collar.position.y=-134;collar.rotation.x=.19;chain.add(collar)
  const ball=new T.Mesh(clapper(),rimGold)
  ball.scale.setScalar(30);ball.position.y=-126;chain.add(ball)
  const beads=new T.InstancedMesh(new T.SphereGeometry(3,8,5),rimGold,15)
  for(let i=0;i<15;i++)beads.setMatrixAt(i,new T.Matrix4().makeTranslation(0,-i*7,0))
  chain.add(beads)
  scene.add(chain);chains.push({chain,ball})
 }
 const fire=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{time:{value:0}},vertexShader:`varying vec2 pt;
  void main(){pt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time;varying vec2 pt;
  float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float noise(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
  }
  void main(){
   float x=(pt.x-.5)*2.,y=pt.y;
   float t=time*2.;
   vec2 f=vec2(x*5.,y*3.6-t*1.6);
   float swirl=noise(f*.75+4.)-.5;
   x+=y*(swirl*.44+.085*sin(t*1.7));
   float n=.55*noise(f+swirl)+.29*noise(f*2.1-t*.38)+.16*noise(f*4.2);
   float ribbon=noise(vec2(x*13.+swirl*1.9,y*3.-t*2.8));
   float h=1.03-y*1.27-abs(x)*1.94+(n-.52)*1.24+(ribbon-.5)*.51;
   float flame=smoothstep(.04,.42,h)*smoothstep(.0,.085,y);
   vec3 c=mix(vec3(1.,.245,.014),vec3(1.,.78,.06),smoothstep(.02,.5,h));
   c=mix(c,vec3(1.,1.,.84),smoothstep(.40,.89,h));
   float halo=.57*exp(-4.2*x*x-6.*(y-.21)*(y-.21))*smoothstep(0.,.12,y);
   gl_FragColor=vec4(mix(vec3(1.,.47,.04),c,flame),max(halo,flame)*(1.-smoothstep(.87,1.,y)));
  }`})
 const flame=new T.Mesh(quad,fire)
 flame.position.set(0,470.5-633+65,218);flame.scale.set(158,130,1)
 scene.add(flame)
 const sparks=new T.InstancedMesh(new T.SphereGeometry(1.35,5,4),new T.MeshBasicMaterial({color:0xffe48a}),17)
 sparks.frustumCulled=false;scene.add(sparks)
 const matrix=new T.Matrix4()
 let sized=0
 function draw(t,scroll,low){
  const w=Math.min(low?1050:1880,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,2)))
  if(w!==sized&&w){renderer.setSize(w,Math.round(w*941/1672),false);sized=w}
  group.rotation.x=.245+scroll*.075
  group.rotation.y=.043*scroll
  const flick=.8+.18*Math.sin(13*t)+.1*Math.sin(18.3*t)
  light.intensity=18500*flick
  light.position.x=6*Math.sin(3.5*t)
  fire.uniforms.time.value=t
  flame.scale.y=131+9*Math.sin(t*4.1)
  flame.position.y=470.5-633+flame.scale.y*.5
  for(let [i,{chain,ball}] of chains.entries()){
   chain.rotation.z=.054*Math.sin(1.36*t+i*2.46)+.017*Math.sin(2*t)
   ball.rotation.z=.18*Math.sin(2*t+i)
  }
  for(let side=0;side<2;side++)points.forEach(([x,y],i)=>{
   const j=side*9+i
   const s=85+17*Math.sin(7*t+4*j)+12*Math.sin(11*t+j)
   lamps.setMatrixAt(j,matrix.makeScale(s,s*1.25,1).setPosition((side?1:-1)*x,470.5-y,13))
  })
  lamps.instanceMatrix.needsUpdate=true
  for(let i=0;i<sparks.count;i++){
   const q=(t*(.39+.13*Math.cos(i))+.618*i)%1
   const size=.32+Math.sin(q*Math.PI)*.84
   sparks.setMatrixAt(i,matrix.makeScale(size,size*1.36,size).setPosition(24*Math.cos(78*i)+q*26*Math.sin(t*2+i),470.5-621+q*131,223))
  }
  sparks.instanceMatrix.needsUpdate=true
  renderer.render(scene,camera)
  canvas.classList.add('live')
 }
 return {draw,dispose(){
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
  renderer.dispose()
 }}
}

window.createMandap=function(canvas,still,low){
 let stage=null,shown=false,raf=0,last=-1e4,offset=0,failed=false,travelling=false
 function frame(ms){
  raf=0
  if(document.hidden||!shown||failed)return
  if(ms-last>=(travelling?(low?65:40):low?49:32)||still){
   last=ms
   try{
    if(!stage)stage=buildDais(canvas)
    stage.draw(still?1.75:ms*.001,still?0:offset,low)
   }catch(error){
    failed=true;canvas.classList.remove('live')
    console.warn('Using the still mandap',error.message)
   }
  }
  if(!still&&!failed)raf=requestAnimationFrame(frame)
 }
 function wake(){if(!raf&&shown&&!failed)raf=requestAnimationFrame(frame)}
 const observer=new IntersectionObserver(entries=>{
  shown=entries[0].isIntersecting
  wake()
 },{rootMargin:'240px'})
 observer.observe(canvas)
 function lost(){failed=true;canvas.classList.remove('live')}
 canvas.addEventListener('webglcontextlost',lost)
 document.addEventListener('visibilitychange',wake)
 window.addEventListener('resize',wake)
 return {moving(value){
  travelling=value
  if(!value){
   const r=canvas.getBoundingClientRect()
   offset=Math.max(-.5,Math.min(.5,(r.top+r.height*.5-innerHeight*.5)/(innerHeight+r.height)))
   wake()
  }
 },dispose(){
  observer.disconnect();cancelAnimationFrame(raf)
  document.removeEventListener('visibilitychange',wake)
  window.removeEventListener('resize',wake)
  canvas.removeEventListener('webglcontextlost',lost)
  stage?.dispose()
 }}
}
