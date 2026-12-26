import * as T from 'three'
const {PI,sin,cos}=Math
const baseVert=`varying vec2 st;
void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
// The marble and brocade are opaque. Build just the two visible banks so
// the lake shader doesn't evaluate waves under a full screen of carpet.
// Vertices extend under the walkway a little to allow for wave displacement.
export function lakeBanks(width){
 const g=new T.BufferGeometry(),position=[],uv=[],index=[]
 const columns=36,rows=80,stride=columns+1
 for(let side=0;side<2;side++){
  for(let j=0;j<=rows;j++){
   const y=j/rows
   const distance=Math.max(0,y*100-1)
   const edge=Math.min(.5,.63*roadAt(distance,width).span/width)
   for(let i=0;i<=columns;i++){
    const x=(side?.5+edge:0)+(.5-edge)*i/columns
    const k=position.length/3
    position.push(x-.5,.5-y,0)
    uv.push(x,1-y)
    if(i<columns&&j<rows&&edge<.5){
     index.push(k,k+stride,k+1,k+stride,k+stride+1,k+1)
    }
   }
  }
 }
 g.setIndex(index)
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g
}


export function water(closing=false){
 const uniforms={portion:{value:1},clock:{value:0},aspect:{value:1},mixSky:{value:1},previous:{value:null},skyMap:{value:null},palace:{value:null},
  shade:{value:new T.Vector3(1,1,1)},gateSize:{value:new T.Vector2(1,1)},shore:{value:.69},
  rippleMap:{value:null},rippleDepth:{value:1},hasWaves:{value:false}}
 const mat=new T.ShaderMaterial({uniforms,defines:closing?{CLOSING_LAKE:1}:{},
 vertexShader:closing?baseVert:`varying vec2 st;uniform float clock;
 void main(){
   st=uv;
   vec3 p=position;
   float z=1.-uv.y;
   p.y+=min(z,.25)*.002*(cos(62.*uv.x+clock+z*14.)+sin(z*96.+clock*1.5));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec2 st;
 uniform float clock,aspect,shore,portion;
 uniform sampler2D skyMap,palace,previous; uniform float mixSky;
 uniform vec2 gateSize;
 uniform vec3 shade;
 uniform sampler2D rippleMap;
 uniform float rippleDepth;
 uniform bool hasWaves;
 void main(){
  vec2 p=vec2(st.x,1.-st.y);
  float z=p.y;
  #ifdef CLOSING_LAKE
   z*=1.-shore;
  #endif
  float t=clock;
  float d=sqrt(z+.002);
  float x=p.x*aspect;
  // Wind-driven swell, oblique capillary waves and shorter broken crests.
  // The wavelength compresses in perspective toward the far bank.
  float swell=sin(92.*d-8.*x+.94*t+1.8*sin(17.*x-.49*t));
  float w=sin(201.*d+9.*x+1.76*t+sin(66.*x+1.27*t)+swell);
  float s=sin(355.*d+29.*x-1.97*t+sin(35.*x+.74*t)+.7*w);
  float f=cos(146.*d-25.*x+1.12*t+.8*s);
  float cap=sin(534.*d-28.*x+2.17*t+2.*f+sin(95.*x-t));
  vec2 slope=vec2(0.);
  if(hasWaves&&z<rippleDepth){
   vec2 chop=vec2(.0015*(w+swell)/aspect,.0011*(s+.6*f))*smoothstep(.0,.24,z);
   vec4 field=texture2D(rippleMap,vec2(p.x+chop.x,1.-(z+chop.y)/rippleDepth));
   slope=clamp((field.rg-field.ba)/.30,vec2(-1.55),vec2(1.55));
  }
  vec2 warp=vec2(.0029*(w+.55*s+.68*f+swell)/max(aspect,.65),
                 .0045*(s+1.36*f+.78*swell+.35*cap))*d;
  warp+=vec2(.006/aspect,.011)*slope;
  // Compress the last few rows of the artwork below the initial viewport.
  #ifdef CLOSING_LAKE
   vec2 base=vec2(.5+(p.x-.5)*portion,1.-shore-z);
   warp.x*=portion;
  #else
  float edge=1.-shore-.054;
  float sampleY=min(z,edge)+.048*(1.-exp(-max(0.,z-edge)*20.83));
  vec2 base=vec2(p.x,1.-shore-sampleY);
  #endif
  vec2 uv=clamp(base+warp,vec2(.001,.004),vec2(.999,1.-shore));
  vec3 lake=texture2D(skyMap,uv).rgb;
  if(mixSky<1.)lake=mix(texture2D(previous,uv).rgb,lake,mixSky);
  float depth=smoothstep(.17,.53,z);
  vec3 color=mix(lake,vec3(.024,.062,.14)*shade,depth*.96);
  #ifndef CLOSING_LAKE
  vec2 ref=vec2(.5+(p.x-.5+warp.x*1.78)/gateSize.x,(z+warp.y*2.2)/gateSize.y);
  vec4 reflected=texture2D(palace,ref,-.4);
  float valid=step(0.,ref.x)*step(ref.x,1.)*step(0.,ref.y)*step(ref.y,1.);
  float fresnel=1.-smoothstep(.013,.265,z);
  color=mix(color,reflected.rgb*shade*.81,reflected.a*valid*fresnel*.83);
  #endif
  float luminance=dot(color,vec3(.30,.59,.11));
  float glitter=smoothstep(1.82,3.30,w+s+cap+.37*f);
  color*=1.+.042*(swell-w)+.033*cap;
  color+=mix(vec3(.61,.75,1.),vec3(1.,.80,.49),smoothstep(.0,.36,color.r-color.b))
          *glitter*(.045+.33*luminance);
  // Illuminate opposing faces of each wave with moonlight and reflected gold.
  float rim=dot(slope,vec2(-.39,.92));
  color*=1.-.42*max(-rim,0.);
  vec3 light=mix(vec3(.69,.83,1.),vec3(1.,.81,.51),smoothstep(.0,.32,color.r-color.b));
  color+=light*(.49*max(0.,rim)+.108*length(slope));
  gl_FragColor=vec4(color,1.);
 }`})
 const lake=new T.Mesh(closing?new T.PlaneGeometry(1,1):new T.BufferGeometry(),mat)
 if(!closing)lake.fit=width=>{
  lake.geometry.dispose()
  lake.geometry=lakeBanks(width)
 }
 return lake
}
// A continuous tessellated facade with the front pavilion and the outer
// octagonal towers projecting from the arcade, backed by a separate lit hall.
export function facade(texture){
 const g=new T.PlaneGeometry(1,1,168,62), a=g.attributes.position
 function tower(x,c,r){return Math.sqrt(Math.max(0,1-((x-c)/r)**2))}
 for(let i=0;i<a.count;i++){
  let x=Math.abs(a.getX(i)),y=a.getY(i)
  let z=.026*tower(x,.416,.064)+.021*tower(x,.145,.046)+.019*tower(x,0,.111)
  z+=.034*Math.min(1,Math.max(0,(.12-x)*200))
  z+=.01*Math.pow(Math.max(0,cos((y+.193)*31.41)),18)
  a.setZ(i,z)
 }
 g.computeVertexNormals()
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:false,
  uniforms:{surface:{value:texture},time:{value:0},shade:{value:new T.Vector3()}},
  vertexShader:`varying vec2 st;varying vec3 n;
  void main(){st=uv;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D surface;uniform vec3 shade;uniform float time;
   varying vec2 st;varying vec3 n;
   void main(){
    vec4 tile=texture2D(surface,st,-.72);
    if(tile.a<.44)discard;
    float light=smoothstep(.25,.65,tile.r-tile.b)*smoothstep(.66,.92,tile.r);
    vec3 color=tile.rgb*mix(shade,vec3(1.05,.99,.98),light);
    color*=.98+.036*n.x-.022*n.y;
    color+=light*(.068*sin(time*2.4+floor(st.x*30.)+floor(st.y*14.))+.048*sin(time*4.+st.x*72.));
    gl_FragColor=vec4(color,1.);
   }`})
 return new T.Mesh(g,m)
}
export const foot=73.7
// The camera moves from a low angle at the far steps to an overhead view
// of the runner. Integrating the reciprocal width keeps the weaving in scale.
export function roadAt(v,W){
 const mobile=W<86
 const gate=mobile?.115:.062
 const length=mobile?74:95
 const u=Math.min(1,v/length)
 let k=1-(1-u)**(mobile?1.29:1.25)
 return {span:W*(gate+(1-gate)*k),distance:116/(1+v/(mobile?19:15)),y:foot+v}
}
export function road(tex,trim){
 tex.wrapT=T.RepeatWrapping
 const uniforms={cloth:{value:tex},time:{value:0},warm:{value:0}}
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:baseVert,
  fragmentShader:trim?`varying vec2 st;
  void main(){
   float x=abs(st.x-.5)*2.;
   float m=.019*sin(st.y*84.+cos(x*34.))+.036*sin(x*23.+st.y*8.);
   vec3 c=vec3(.84,.66,.55)+m;
   if(x>.78&&x<.81)c=mix(vec3(.48,.22,.081),vec3(1.,.81,.43),.5+.5*cos(x*326.));
   if(x>.94)c=mix(vec3(.48,.22,.081),vec3(1.,.81,.43),.5+.5*cos(x*341.));
   if(x>.998)c*=.61;
   gl_FragColor=vec4(c,1.);
  }`:`varying vec2 st;uniform float warm;uniform sampler2D cloth;
  void main(){
   vec3 c=texture2D(cloth,st).rgb;
   float edge=abs(st.x-.5)*2.;
   float gleam=sin(st.x*59.+sin(st.y*9.))*cos(st.y*18.)*.038;
   float shadow=smoothstep(.73,.98,edge);
   c*=.99+gleam-.039*shadow+.05*warm;
   gl_FragColor=vec4(c,1.);
  }`})
 const g=new T.PlaneGeometry(1,1,30,190)
 if(trim){
  // The brocade covers the centre of the stone plane. Leave a small
  // overlap under both edges, skipping hidden pixels along the whole aisle.
  const rims=[]
  for(let i=0;i<190;i++){
   const start=i*30*6,end=start+30*6
   rims.push(...g.index.array.subarray(start,start+24),...g.index.array.subarray(end-24,end))
  }
  g.setIndex(rims)
 }
 const mesh=new T.Mesh(g,material)
 mesh.frustumCulled=false
 mesh.fit=(W,seam)=>{
  const pos=g.attributes.position,uv=g.attributes.uv
  let len=0,phase=0
  for(let i=0;i<=190;i++){
   const {distance,span,y}=roadAt(i,W)
   const step=1/Math.max(9,span)
   len+=step
   if(i===Math.ceil(seam))phase=len-(i-seam)*step
   let width=span*(trim?1.33:1)
   for(let j=0;j<=30;j++){
    const r=i*31+j,x=j/30
    let fold=trim?0:.001*sin(x*PI*8)*sin(i*.2)
    pos.setXYZ(r,(x-.5)*width*distance/100,(50-y)*distance/100,100-distance+(trim?-.025:.02+fold))
    uv.setXY(r,x,1-len)
   }
  }
  pos.needsUpdate=uv.needsUpdate=true
  return phase%1
 }
 return mesh
}
// Generate a tileable, multi-octave density field once. Only the light and
// cloud coordinates move each frame.
export function wisps(){
 const size=256,d=new Uint8Array(size*size)
 for(let pitch=4;pitch<=128;pitch*=2){
  const v=Float32Array.from({length:pitch*pitch},()=>Math.random())
  const read=(x,y)=>v[(x%pitch)+(y%pitch)*pitch]
  for(let i=0;i<d.length;i++){
   let x=i%size*pitch/size,y=Math.floor(i/size)*pitch/size
   let a=Math.floor(x),b=Math.floor(y)
   x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y)
   d[i]+=((1-y)*((1-x)*read(a,b)+x*read(a+1,b))+y*((1-x)*read(a,b+1)+x*read(a+1,b+1)))*(.52*255*4/pitch)
  }
 }
 const texture=new T.DataTexture(d,size,size,T.RedFormat)
 texture.minFilter=texture.magFilter=T.LinearFilter
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true
 const m=new T.ShaderMaterial({depthWrite:false,transparent:true,
 uniforms:{noiseTex:{value:texture},time:{value:0},tint:{value:new T.Vector3(1,.79,.68)}},
 vertexShader:baseVert,
 fragmentShader:`varying vec2 st;uniform float time;uniform vec3 tint;uniform sampler2D noiseTex;
 void main(){
   vec2 v=st-.5; float a=1.-length(v*vec2(1.97,2.3));
   float d=texture2D(noiseTex,st*vec2(1.4,.78)+vec2(time*.006,0.)).r;
   float d2=texture2D(noiseTex,st*vec2(1.02,.47)+vec2(time*.003,.4)).r;
   float cloud=smoothstep(.32,.64,d*.5+d2*.5+a*.38-.18)*smoothstep(.03,.42,a);
   gl_FragColor=vec4(tint*(.64+.48*d+.29*v.y),cloud*.43);
 }`})
 return m
}
