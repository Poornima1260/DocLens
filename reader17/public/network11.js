'use strict'
// This worker only receives an explicitly selected URL, never PDF bytes or chat.
self.onmessage=async({data})=>{
 try{
  const runtime=data.kind==='runtime'
  const url=new URL(runtime?'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/wasm/wllama.wasm':data.url)
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.href.length>2048||
     !/^[a-z0-9.-]+\.[a-z]{2,63}$/i.test(url.hostname)||/\.(local|localhost|internal|home|lan|test|invalid|example|arpa)$/i.test(url.hostname))
    throw Error('Use a public HTTPS address without credentials or a custom port.')
  url.hash=''
  const response=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',
    referrerPolicy:'no-referrer',signal:AbortSignal.timeout(runtime?90000:25000)})
  if(!response.ok)throw Error('Site returned HTTP '+response.status+'.')
  const mime=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase()
  const ext=runtime?'wasm':({'application/pdf':'pdf','image/png':'png','image/jpeg':'jpg','image/webp':'webp',
      'text/html':'html','text/plain':'txt','text/markdown':'txt','application/xhtml+xml':'html'})[mime]
  if(!ext)throw Error('Unsupported response type. Choose a public text page, PDF or image.')
  const max=runtime?10126184:['html','txt'].includes(ext)?1500000:25000000
  if(Number(response.headers.get('content-length'))>max)throw Error('This resource exceeds the import limit.')
  const reader=response.body.getReader(),chunks=[]
  let size=0
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.byteLength
   if(size>max){await reader.cancel();throw Error('This resource exceeds the import limit.')}
   chunks.push(value)
  }
  if(!size)throw Error('Empty response.')
  const blob=new Blob(chunks,{type:runtime?'application/wasm':mime})
  if(runtime){
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')
   if(digest!=='4479bbad00e1d88b434c846313ceac3e47b4fb96107e691546e78ea3d99f62f5')throw Error('Runtime integrity check failed.')
  }
  postMessage({blob,ext,host:url.hostname})
 }catch(e){postMessage({error:e.name==='TypeError'?'The browser could not read this address. It may block cross-site access or redirect. Download a trusted copy instead.':e.message})}
}
