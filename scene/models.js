import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const TAU = 2*Math.PI
const {sin,cos}=Math
// Surfaces of revolution for cast brass. Points run from the bottom rim up.
const turn=(profile,n=28)=>new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),n)
const pearl=(r,w=8)=>new T.SphereGeometry(r,w,5)
const band=(r,w,y,n=28)=>new T.TorusGeometry(r,w,5,n).rotateX(Math.PI/2).translate(0,y,0)
function join(parts){
 const combined=mergeGeometries(parts)
 for(const p of parts)p.dispose()
 return combined
}
export function ghanta(compact=false){
 // The turned inner wall and recessed lip remain visible as the bell swings.
 const shell=turn([[0,.43],[.21,.39],[.293,.28],[.342,.117],[.417,-.047],
  [.438,-.095],[.495,-.099],[.53,-.065],[.526,-.02],[.5,.018],
  [.473,.027],[.445,.088],[.407,.147],[.378,.222],[.357,.305],
  [.343,.401],[.323,.486],[.303,.55],[.264,.608],[.21,.654],[.13,.692],
  [.112,.733],[.135,.764],[.143,.797],[.093,.864],[.071,.947],[.033,.967],[0,.967]],compact?20:48)
 if(compact)return join([shell,band(.511,.022,-.049,16),band(.361,.019,.294,16),
   new T.TorusGeometry(.091,.029,4,12).translate(0,1,0)])
 const parts=[shell,band(.515,.022,-.049,48),band(.479,.017,.025,44),
  band(.439,.012,.098,40),band(.363,.015,.294,40),band(.352,.009,.335,40),
  band(.331,.014,.465),band(.278,.012,.596),band(.153,.022,.699),band(.124,.018,.829),
  new T.TorusGeometry(.091,.029,8,20).translate(0,1,0)]
 // An embossed lotus collar with smaller drops between the leaves.
 for(let i=0;i<16;i++){
  const a=i*TAU/16
  parts.push(pearl(.032,7).scale(1.41,2.28,.72).rotateX(-.37).translate(0,.192,.394).rotateY(a))
  parts.push(pearl(.02,6).translate(0,.149,.409).rotateY(a+TAU/32))
 }
 return join(parts)
}
export function clapper(){
 return join([turn([[0,-.61],[.05,-.583],[.045,-.543],[.033,-.421],[.025,0],[0,0]],12),
  pearl(.102,14).scale(.94,1.16,.94).translate(0,-.478,0),band(.089,.012,-.5,12)])
}
// An eight-sided palace lantern. All of the metalwork is one mesh, shared
// by six pendants. The second mesh is the faceted, backlit glass.
export const lanternHook=1.085
export function lanternFrame(){
 const dome=turn([[0,.48],[.36,.48],[.378,.51],[.376,.548],[.346,.616],
  [.3,.672],[.244,.717],[.17,.76],[.103,.821],[.075,.867],[0,.867]],64)
 const v=dome.attributes.position
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i),a=Math.atan2(x,z)
  const flute=1+.043*cos(16*a)
  v.setXYZ(i,x*flute,v.getY(i),z*flute)
 }
 dome.computeVertexNormals()
 const parts=[dome,
  turn([[0,.388],[.409,.388],[.442,.404],[.438,.431],[.475,.465],[.476,.497],[.385,.51],[0,.51]],32),
  band(.461,.02,.49,32),band(.429,.014,.401,32),band(.373,.013,.554,32),
  turn([[0,.815],[.119,.828],[.126,.863],[.073,.89],[.055,.928],[.087,.953],[.058,1.005],[0,1.018]],20),
  new T.TorusGeometry(.089,.022,6,20).translate(0,1.066,0),
  turn([[0,-.748],[.068,-.726],[.085,-.68],[.142,-.659],[.153,-.621],[.266,-.575],
   [.345,-.521],[.371,-.474],[.442,-.458],[.455,-.426],[.413,-.389],[0,-.389]],32),
  band(.435,.021,-.435,32),band(.406,.011,-.392,32),band(.331,.019,-.515),band(.127,.014,-.647),
  turn([[0,-1.039],[.046,-.997],[.082,-.936],[.085,-.88],[.029,-.78],[.028,-.705],[0,-.705]],12),
  band(.063,.012,-.723,14)]
 const post=[[0,-.425],[.057,-.414],[.055,-.34],[.032,-.31],[.023,-.24],
  [.023,.23],[.032,.31],[.061,.35],[.052,.419],[0,.425]]
 for(let i=0;i<8;i++){
  const a=(i+.5)*TAU/8
  parts.push(turn(post,8).translate(0,0,.387).rotateY(a))
  for(const y of [-.29,.29])parts.push(pearl(.039,6).translate(0,y,.387).rotateY(a))
  parts.push(pearl(.034,6).scale(1,1.46,1).translate(0,-.49,.39).rotateY(a))
 }
 return join(parts)
}
export function lanternGlass(){
 return new T.CylinderGeometry(.385,.385,.794,8,1,true,-Math.PI/8)
}
export function amber(){
 return new T.ShaderMaterial({
  vertexShader:`varying vec2 pane;
  varying float light;
  void main(){
   pane=vec2(uv.x*8.,uv.y);
   light=instanceColor.r;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 pane;
  varying float light;
  void main(){
   // Scalloped brass arch over each pane. Soften the cutwork when
   // the pane is only a few screen pixels wide.
   float x=abs(fract(pane.x)-.5)*2.,y=pane.y;
   float roof=.958-.105*x-.165*pow(x,5.)+.023*cos(x*8.);
   float rim=min(roof-y,y-.056-x*x*.095);
   float w=max(.011,fwidth(rim)*.58);
   float glass=smoothstep(-w,w,rim);
   float gilt=1.-smoothstep(.007,.018+w,abs(rim+.029));
   float flame=exp(-10.*(y-.39)*(y-.39)-1.6*x*x)*light;
   float heat=sin(3.14159*y)*(.88-.26*x*x)*light;
   vec3 amber=vec3(1.,.32,.045)+vec3(.19,.57,.18)*heat+vec3(.1,.38,.69)*flame;
   vec3 trim=mix(vec3(.44,.183,.032),vec3(1.,.79,.36),gilt);
   gl_FragColor=vec4(mix(trim,amber,glass),1.);
  }`
 })
}

export function lamp(compact=false){
 if(compact)return turn([[0,0],[.46,0],[.46,.08],[.16,.23],[.104,.35],[.18,.4],[.085,.53],[.1,1.1],[.19,1.19],[.11,1.32],[.2,1.49],[.51,1.61],[.57,1.73],[.45,1.72],[0,1.65]],14)
 return join([turn([[0,0],[.45,0],[.46,.07],[.39,.1],[.38,.14],[.32,.17],[.28,.21],[.15,.25],[.12,.33],[.19,.39],[.11,.46],[.082,.7],[.104,1.1],[.17,1.14],[.19,1.23],[.115,1.32],[.22,1.47],[.38,1.56],[.51,1.61],[.57,1.72],[.545,1.75],[.38,1.68],[.12,1.66],[.048,1.79],[0,1.81]]),
 band(.46,.026,.06),band(.545,.023,1.72),band(.167,.023,1.34),band(.21,.028,.32),band(.137,.045,.98)])
}
export function flame(){
 let g=turn([[0,0],[.077,.012],[.114,.098],[.091,.23],[.046,.31],[.01,.49],[0,.54]],10)
 const a=g.attributes.position
 for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)+Math.pow(a.getY(i),3)*.4)
 return g
}
export function leaf(compact=false){
 const g=new T.PlaneGeometry(1,1,compact?2:6,compact?4:7)
 const attr=g.attributes.position,colors=[]
 for(let i=0;i<attr.count;i++){
  const t=attr.getY(i)+.5,u=attr.getX(i)*2
  const width=sin(Math.PI*t)**.89
  const fold=Math.abs(u)
  const vein=fold<.01
  attr.setXYZ(i,u*.245*width*(1.24-.52*t)+t*t*.082,-t,
   .155*width-.137*fold*width+(vein?.017:0)+t*t*.085*u)
  const light=(vein?1.46:.88-.39*fold+.15*u)*(.58+.67*t)
  colors.push(light*(vein?1.32:.96),light,light*.86)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
// A rose opens from a tight spiral to broad guard petals. Each petal has
// its own curvature, rolled outer edge, warm inner shadows and translucent rim.
export function rose(detail,compact=false){
 const pts=[],idx=[],rgb=[],bud=[]
 for(let row=0;row<4;row++){
  const count=(compact?[6,5,3,2]:detail?[8,7,5,4]:[7,5,4,3])[row]
  const cols=compact?3:detail?6:4,rows=compact?2:detail?4:3
  const size=[1,.755,.505,.265][row]
  for(let p=0;p<count;p++){
   const a=p*TAU/count+row*2.4+.072*sin(p+row)
   const open=.93+.085*sin(p*12.15+row*2.49)
   const reach=(TAU/count)*.84
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i*2/cols-1,v=j/rows
    const angle=a+u*reach*(.32+.68*v)+(.31+row*.142)*v
    const edge=v**5, curl=.05*sin(5.8*u+4*p+row)
    const round=1-.32*u*u-.056*u**4+.07*u
    const r=size*(.078+.88*v+.15*edge)*round*open
    const cup=.26+.135*row
    const z=cup*(1-(1-v)**2)+(.21-.037*row)*v+
     v*(.07*u+.078*u*u+.053*cos(p*3.7+row))+
     edge*(curl-.105+.048*row+.042*sin(u*8+p))
    pts.push(r*cos(angle),r*sin(angle),z)
    bud.push(v,row/3,(p*.618)%1)
    const light=(.135+.66*v*v+.33*edge)*(1-.29*u*u+.062*cos(p*4.5+row))
    rgb.push(light*1.12,light*(.46+.51*v),light*(.67+.42*v))
    if(i&&j){
     let k=pts.length/3-1
     idx.push(k-cols-2,k,k-cols-1,k-cols-2,k-1,k)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('petal',new T.Float32BufferAttribute(bud,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function petalLight(){
 return new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
 uniforms:{bloomTime:{value:10}},
 vertexShader:`attribute vec3 petal;
 uniform float bloomTime;
 varying vec3 pigment,normalView;varying float openness;
 void main(){
   mat4 local=modelViewMatrix*instanceMatrix;
   // Unroll guard petals first, then open the inner spiral.
   float stagger=fract(float(gl_InstanceID)*.618)*.72;
   float begin=.32+stagger+.42*petal.y+.19*petal.z;
   float closed=1.-smoothstep(begin,begin+2.14,bloomTime);
   vec3 pos=position;
   float lengthwise=petal.x;
   float fold=closed*(.45+.55*lengthwise);
   pos.xy*=1.-fold*(.82-.18*petal.y);
   pos.z+=closed*lengthwise*(.64-.55*petal.y);
   float twist=.34*fold;
   pos.xy=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*pos.xy;
   normalView=normalize(mat3(local)*(normal+vec3(position.xy*fold,0.)));
   pigment=instanceColor*color;
   openness=color.r;
   gl_Position=projectionMatrix*local*vec4(pos,1.);
 }`,
 fragmentShader:`varying vec3 pigment,normalView;varying float openness;
 void main(){
   vec3 n=normalize(normalView)*(gl_FrontFacing?1.:-1.);
   float diffuse=dot(n,normalize(vec3(-.51,.68,.56)));
   float rim=smoothstep(.49,1.14,openness);
   vec3 color= pigment*(.64+.52*diffuse);
   color+=vec3(1.,.62,.45)*(.044+.086*max(0.,-diffuse))*rim;
   color+=vec3(1.,.83,.72)*rim*.075*pow(1.-abs(n.z),2.);
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
 }`})
}
// Tiny five-lobed jasmine blossoms for the garlands and aisle bouquets.
export function jasmine(compact=false){
 // A jasmine flower on the chain is only a few pixels wide. Keep its
 // lobed outline and saffron eye without six separate spheres.
 if(compact){
  const g=new T.CircleGeometry(.93,20),p=g.attributes.position,c=[]
  for(let i=0;i<p.count;i++){
   const r=i%4===1?.57:i%2?.99:.88
   p.setXYZ(i,p.getX(i)*r,p.getY(i)*r,i===0?.36:.15)
   c.push(...(i?[1.2,1.08,.93]:[.95,.31,.035]))
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals()
  return g
 }
 const parts=[]
 for(let i=0;i<5;i++){
  const petal=new T.SphereGeometry(1,5,3).scale(.35,.566,.237)
  petal.rotateX(.31).translate(0,.52,.13).rotateZ(i*TAU/5)
  parts.push(petal)
 }
 parts.push(new T.SphereGeometry(.25,6,4).translate(0,0,.27))
 const flower=join(parts)
 const colors=[],a=flower.attributes.position
 for(let i=0;i<a.count;i++){
  const r=Math.hypot(a.getX(i),a.getY(i))
  const ivory=.6+.55*r
  colors.push(...(r<.29?[1.08,.51,.068]:[ivory,ivory*.95,ivory*.82]))
 }
 flower.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return flower
}
export function petal(){
 const g=new T.PlaneGeometry(1,1,5,5),a=g.attributes.position
 for(let i=0;i<a.count;i++){
  const u=a.getX(i),v=a.getY(i)
  a.setXYZ(i,u*(.86-v*.48)*Math.sqrt(1-3*v*v),v,.85*u*u+.25*v)
 }
 g.computeVertexNormals();return g
}
// Two wing joints on each side allow a delayed upstroke at the tips.
export function flock(){
 const verts=[],tri=[]
 for(let s of [1,-1]){
  const offset=verts.length/3
  for(let [x,y,w] of [[0,0,.13],[.26,.22,.22],[.62,.18,.19],[.86,.055,.12],[1,-.07,0]]){
   verts.push(s*x,y,w,s*x,y,-w)
   const n=verts.length/3-2
   if(n>offset)tri.push(n-2,n-1,n,n,n-1,n+1)
  }
 }
 verts.push(0,.05,.5,-.09,.05,0,.09,.04,0,0,-.065,-.4)
 tri.push(20,21,22,21,22,23)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(tri)
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0},ink:{value:new T.Color()}},
 vertexShader:`uniform float time;
 void main(){
   vec3 v=position;
   float span=abs(v.x);
   float i=float(gl_InstanceID);
   float phase=time*(4.0+.22*i)+i*7.8;
   float beat=sin(phase-.72*span);
   float amplitude=.21+.25*smoothstep(-.4,.6,cos(.7*time+i*.8));
   v.y+=amplitude*beat*span;
   v.x*=1.-abs(beat)*.08*span;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(v,1.);
 }`,
 fragmentShader:`uniform vec3 ink;void main(){gl_FragColor=vec4(ink,1.);
 #include <colorspace_fragment>
 }`})
 return new T.InstancedMesh(g,m,8)
}
// A single warm reflection field lights every metal surface without an HDR download.
export function metal(engraved=false){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{sun:{value:0}},defines:engraved?{LANTERN:1}:{},
 vertexShader:`varying vec3 norm,view,localPoint;
 void main(){
   mat4 local=modelViewMatrix*instanceMatrix;
   norm=normalize(mat3(local)*normal);
   localPoint=position;
   vec4 v=local*vec4(position,1.);
   view=-v.xyz;
   gl_Position=projectionMatrix*v;
 }`,fragmentShader:`varying vec3 norm,view,localPoint;uniform float sun;
 void main(){
   vec3 n=normalize(norm)*(gl_FrontFacing?1.:-1.);
   vec3 eye=normalize(view);
   vec3 r=reflect(-eye,n);
   // Broad sky and floor reflections, with a narrower glint from each side.
   float sky=smoothstep(-.13,.82,r.y);
   float edge=pow(1.-clamp(dot(n,eye),0.,1.),3.);
   float key=pow(max(0.,dot(r,normalize(vec3(-.57,.38,.73)))),7.);
   float fill=pow(max(0.,dot(r,normalize(vec3(.66,.22,.65)))),13.);
   float strip=exp(-52.*(r.x+.31)*(r.x+.31))*(.61+.39*r.z);
   float horizon=exp(-20.*(r.y+.34)*(r.y+.34));
   float floorLight=max(0.,-r.y-.29);
   vec3 brass=mix(vec3(.32,.129,.041),vec3(.78,.49,.19),sky);
   brass+=vec3(.54,.297,.053)*floorLight;
   brass+=vec3(1.,.64,.22)*(.42*horizon+.31*fill+.45*key);
   brass+=vec3(1.,.87,.56)*(.62*strip+.73*key*key+.68*fill*fill);
   brass+=vec3(.58,.49,.37)*(.47*edge+.13*sun);
   #ifdef LANTERN
   float h=localPoint.y;
   float az=atan(localPoint.x,localPoint.z+.0001);
   float petals=cos(16.*az);
   float scallops=abs(h-(.618+.044*petals));
   float line=1.-smoothstep(.004,.011+fwidth(h),scallops);
   float etched=1.-smoothstep(.004,.009+fwidth(h),abs(abs(h)-.46));
   brass*=1.-.45*line-.38*etched;
   // The light inside reflects off the collars and column edges.
   brass+=vec3(.31,.127,.012)*(1.-smoothstep(.4,.55,abs(h)))*(.5+.5*n.z);
   brass+=vec3(.16,.085,.024)*petals*smoothstep(.57,.75,h)*(1.-smoothstep(.76,.83,h));
   #endif
   gl_FragColor=vec4(brass,1.);
 }`})
}
export function halo(){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;void main(){float r=length(v)*2.;gl_FragColor=vec4(1.,.54,.14,pow(max(0.,1.-r),3.)*.75);}`})
}
