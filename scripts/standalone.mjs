// Produce a portable invitation with all runtime resources embedded.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,relative,sep} from 'node:path'
const root=fileURLToPath(new URL('../dist/',import.meta.url))
const types={webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',avif:'image/avif',gif:'image/gif',ogg:'audio/ogg',m4a:'audio/mp4',wav:'audio/wav'}
const read=name=>readFileSync(resolve(root,name),'utf8')
const data=new Map()
function resource(name){
 const path=resolve(root,name)
 if(relative(root,path).split(sep)[0]==='..')throw Error('Asset outside dist')
 if(!data.has(name)){
  const mime=types[name.split('.').pop().toLowerCase()]
  if(!mime)throw Error('Unknown media type for '+name)
  data.set(name,`data:${mime};base64,${readFileSync(path).toString('base64')}`)
 }
 return data.get(name)
}
let page=read('index.html').replace(/<meta property="og:image"[^>]*>/,'')
page=page.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
page=page.replace(/<script src="([\w.-]+)"><\/script>/g,(_,file)=>{
 // Comment examples may contain paths to optional photos.
 const text=read(file).replace(/^\s*\/\/[^\n]*/gm,'')
 return '<script>'+text.replace(/<\/script/gi,'<\\/script')+'</script>'
})
page=page.replace(/(?:assets|photos)\/[\p{L}\p{M}\w .-]+\.(webp|png|jpe?g|svg|woff2|mp3|avif|gif|ogg|m4a|wav)\b/giu,name=>resource(name))
const skies={}
for(const period of ['night','dawn','day','dusk']){
 for(const size of ['','-m'])skies[period+size]=resource('assets/'+period+size+'.webp')
}
page=page.replace('</head>',()=>'<script>window.vennelaSkies='+JSON.stringify(skies)+'</script></head>')
const notices=readdirSync(resolve(root,'assets')).filter(n=>n.endsWith('.txt')).map(n=>read('assets/'+n)).join('\n')
page=page.replace('</body>',()=>'\n<!--\n'+notices.replaceAll('--','–')+'\n-->\n</body>')
const target=process.argv[2]||'Vennela.html'
writeFileSync(target,page)
console.log(`Created ${target} with ${data.size} embedded assets.`)
