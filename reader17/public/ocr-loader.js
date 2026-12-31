// Only static OCR model files are fetched. No document data leaves this worker.
const getAsset=self.fetch.bind(self)
self.fetch=async (url,opts)=>{
 const path=new URL(typeof url==='string'?url:url.url,self.location.href).pathname
 const name=path.endsWith('/tesseract-core-lstm.wasm')?'engine':path.endsWith('/eng.traineddata.gz')?'english':null
 if(!name)return getAsset(url,opts)
 const chunks=await Promise.all([0,1,2,3].map(async i=>{
  const response=await getAsset('/'+name+i+'.bin')
  if(!response.ok)throw Error('OCR asset unavailable')
  return response.arrayBuffer()
 }))
 return new Response(new Blob(chunks),{headers:{'Content-Type':name==='engine'?'application/wasm':'application/octet-stream'}})
}
importScripts('/worker.min.js')
