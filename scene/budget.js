// Full cinematic mode keeps the display resolution independent of cadence.
// Data Saver and motion=light use a separate renderer (dist/motion.js).
const MEBI = 1024 * 1024
export function entranceSize(width,height,pixelRatio,limit,still=false,constrained=false){
 // The opaque invitation starts at 1.705/1.8 screens. Allow for rounding
 // where the two silk layers overlap without drawing behind the text.
 const extent=still?1:width/height<=.8?1.72:1.82
 const totalHeight=height*extent
 // Supersample thin chains on 1x screens. Retain up to 3x on phones and
 // 2x on HiDPI desktops. Keep within the texture, renderbuffer and area
 // limits, including the part of the aisle below the first screen.
 const preferred=Math.max(1.4,Math.min(pixelRatio||1,3))
 const cap=(constrained?8:15)*MEBI
 const scale=Math.min(preferred,Math.sqrt(cap/(width*totalHeight)),limit/Math.max(width,totalHeight))
 const w=Math.max(1,Math.floor(width*scale+1e-6))
 const h=Math.max(1,Math.floor(totalHeight*scale+1e-6))
 return {width:w,height:h,extent}
}

export function frameBudget({software=false,economy=false}={}){
 let tier=software?3:economy?1:0
 let late=0
 const idle=[15,31,46,90]
 const swiping=[31,39,49,90]
 return {
  get tier(){return tier},
  interval(moving){return (moving?swiping:idle)[tier]},
  // Slow frames can space out animation updates. They never resize the
  // drawing buffer or swap a detailed model while the guest watches.
  sample(elapsed,moving=false){
   if(tier>=2||elapsed>350)return false
   const threshold=moving?swiping[tier]+19:(tier===0?29:46)
   late=Math.max(0,late+(elapsed>threshold?1:-.5))
   if(late<9)return false
   tier++
   late=0
   return true
  }
 }
}
