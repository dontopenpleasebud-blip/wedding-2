// Short, independent voices. Read the audio bytes before a tap, but only
// open the device audio context in response to a guest gesture.
const tapSounds=(()=>{
 const urls={bell:'assets/bell.mp3',drop:'assets/drop.mp3'}
 const AudioEngine=window.AudioContext||window.webkitAudioContext
 let enabled=readSetting('taps')!=='off',context=null
 const bytes={},samples={},voices=new Set()
 function prepare(){
  if(!AudioEngine)return
  for(const [name,url] of Object.entries(urls)){
   if(!bytes[name])bytes[name]=fetch(url).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
  }
 }
 function track(node){
  if(voices.size>=8)stop(voices.values().next().value)
  voices.add(node)
  node.onended=()=>{voices.delete(node);node.disconnect?.()}
 }
 function stop(node){
  voices.delete(node)
  if(node.stop)node.stop()
  else node.pause()
 }
 function basic(name){
  const sound=new Audio(urls[name])
  track(sound)
  sound.play().catch(()=>voices.delete(sound))
 }
 async function play(name){
  if(!enabled||!urls[name]||document.hidden)return
  if(!AudioEngine){basic(name);return}
  try{
   if(!context)context=new AudioEngine({latencyHint:'interactive'})
   if(context.state!=='running')await context.resume()
   prepare()
   if(!samples[name])samples[name]=bytes[name].then(data=>data?context.decodeAudioData(data):null)
   const clip=await samples[name]
   if(!enabled||document.hidden)return
   if(!clip){basic(name);return}
   const source=context.createBufferSource()
   source.buffer=clip
   source.playbackRate.value=name==='bell'?.94+Math.random()*.07:.92+Math.random()*.17
   source.connect(context.destination)
   track(source)
   source.start()
  }catch{if(enabled)basic(name)}
 }
 function labelSwitch(button){
  button.setAttribute('aria-checked',String(enabled))
  button.querySelector('strong').textContent=enabled?t('ఆన్','On'):t('ఆఫ్','Off')
 }
 function bind(button){
  labelSwitch(button)
  button.onclick=()=>{
   enabled=!enabled
   save('taps',enabled?'on':'off')
   if(!enabled)voices.forEach(stop)
   else play('bell')
   labelSwitch(button)
  }
 }
 if(enabled)prepare()
 document.addEventListener('visibilitychange',()=>{if(document.hidden)voices.forEach(stop)})
 return {play,bind}
})()
