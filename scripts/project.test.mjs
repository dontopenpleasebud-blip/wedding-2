import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
import {handle} from './serve.mjs'

async function request(url,method='GET',headers={}){
 const res={
  writeHead(status,headers){this.status=status;this.headers=headers;return this},
  end(body){this.body=body}
 }
 await handle({url,method,headers},res)
 return res
}
const config=await readFile(new URL('../dist/wedding.js',import.meta.url),'utf8')
const data=vm.runInNewContext(config+'\nwedding',{}, {timeout:500})
test('wedding details, event times and unique calendar IDs',()=>{
 const ids=data.events.map(e=>e.id)
 assert.equal(ids.length,new Set(ids).size)
 assert.ok(ids.includes('wedding'))
 for(const e of data.events){
  assert.ok(Number.isFinite(Date.parse(e.start)) && e.minutes>0,e.id)
 }
 for(const person of [data.bride,data.groom]){
  assert.ok(person.name.length===2&&person.name.every(s=>s.length))
  if(!data.demoContacts)assert.match(person.phone,/^\+\d{8,15}$/)
 }
})
test('the local handler returns the page, models, fonts and changeable pictures',async()=>{
 const index=await request('/')
 assert.equal(index.status,200)
 assert.match(index.headers['Content-Type'],/^text\/html/)
 const files=[data.bride.portrait,data.groom.portrait,data.couplePhoto,data.music,...data.events.map(e=>e.photo).filter(Boolean)]
 const code=['index.html','style.css','main.js','effects.js','motion.js','royal.min.js','wedding.js']
 for(const file of code){
  const res=await request('/'+file)
  assert.equal(res.status,200,file)
  const contents=res.body.toString()
  if(file.endsWith('.js'))new vm.Script(contents)
  if(file!=='wedding.js')files.push(...contents.match(/assets\/[\w-]+\.(?:webp|svg|mp3|woff2|jpg)\b/g)||[])
 }
 for(const name of ['day','night','dusk','dawn'])files.push('assets/'+name+'.webp','assets/'+name+'-m.webp')
 for(const file of new Set(files)){
  const result=await request('/'+encodeURI(file)+'?v=1')
  assert.equal(result.status,200,file)
  assert.ok(result.body.length>0,file)
 }
})
test('audio ranges, missing files and non-site paths',async()=>{
 const media=await request('/'+data.music,'GET',{range:'bytes=0-15'})
 assert.equal(media.status,206)
 assert.equal(media.body.length,16)
 assert.equal((await request('/wedding.js','HEAD')).body,undefined)
 assert.equal((await request('/missing.webp')).status,404)
 assert.equal((await request('/%2e%2e%2fpackage.json')).status,404)
 assert.equal((await request('/','POST')).status,405)
})
