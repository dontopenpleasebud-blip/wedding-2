// Local development only. Serve only the site's dist folder on loopback.
import {createServer} from 'node:http'
import {readFile,realpath} from 'node:fs/promises'
import {extname,join,relative,isAbsolute,sep,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=await realpath(fileURLToPath(new URL('../dist/',import.meta.url)))
const types={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8',
 '.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp',
 '.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.gif':'image/gif',
 '.avif':'image/avif','.mp3':'audio/mpeg','.m4a':'audio/mp4','.wav':'audio/wav','.ogg':'audio/ogg'
}
export async function handle(req,res){
 if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end()
 try{
  const url=new URL(req.url,'http://localhost')
  const pathname=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1))
  const path=await realpath(join(root,pathname))
  const local=relative(root,path)
  const mime=types[extname(path).toLowerCase()]
  if(!mime||isAbsolute(local)||local.split(sep)[0]==='..')return res.writeHead(404).end()
  const data=await readFile(path)
  const headers={'Content-Type':mime,'Cache-Control':'no-store','Accept-Ranges':'bytes'}
  let first=0,last=data.length-1,status=200
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  if(range){
   first=Number(range[1])
   if(range[2])last=Math.min(last,Number(range[2]))
   if(first>last)return res.writeHead(416,{'Content-Range':'bytes */'+data.length}).end()
   headers['Content-Range']=`bytes ${first}-${last}/${data.length}`
   status=206
  }
  res.writeHead(status,{...headers,'Content-Length':last-first+1})
  res.end(req.method==='GET'?data.subarray(first,last+1):undefined)
 }catch{res.writeHead(404).end('File not found')}
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.argv[2]||process.env.PORT||3000)
 const server=createServer(handle)
 server.on('error',err=>{
  console.error(err.code==='EADDRINUSE'?'That port is in use. Try npm start -- 3030':err.message)
  process.exitCode=1
 })
 server.listen(port,'127.0.0.1',()=>console.log(`Open http://127.0.0.1:${server.address().port}/ in your browser. Press Ctrl+C to stop.`))
}
