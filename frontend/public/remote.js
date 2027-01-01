'use strict'
const Remote=(()=>{
 const $=id=>document.getElementById(id)
 let active
 function fetchFile(data){
  return new Promise((resolve,reject)=>{
   const w=new Worker('/network11.js')
   const finish=(error,result)=>{w.terminate();if(active===cancel)active=null;error?reject(Error(error)):resolve(result)}
   const cancel=()=>finish('Cancelled.')
   if(data.kind!=='runtime')active=cancel
   w.onerror=()=>finish('Could not start the private reader.')
   w.onmessage=({data})=>finish(data.error,data)
   w.postMessage(data)
  })
 }
 function plain(html,children){
  // Template content is inert and never mounted. Keep only readable text nodes.
  const t=document.createElement('template')
  t.innerHTML=html
  const root=t.content
  root.querySelectorAll('script,style,svg,math,template,noscript,link,iframe,object,form,nav,footer,header,aside,canvas,[hidden]').forEach(n=>n.remove())
  const main=root.querySelector('article,main')||root
  main.querySelectorAll('img[alt]').forEach(img=>img.replaceWith(' [Image description: '+img.alt.slice(0,400)+'] '))
  main.querySelectorAll('td,th').forEach(cell=>cell.after(' | '))
  main.querySelectorAll('p,h1,h2,h3,h4,li,tr,section,div,br').forEach(n=>n.after('\n'))
  if(children)for(const a of main.querySelectorAll('a[href]'))children.push(a.getAttribute('href'))
  return main.textContent
 }
 function textPage(source){
  const lines=[]
  for(const paragraph of source.split(/\r?\n/)){
   let line=''
   for(const token of paragraph.trim().split(/\s+/)){
    if(!token)continue
    if(line.length+token.length>74&&line){lines.push(line);line=''}
    for(let i=0;i<token.length;i+=74){
     const part=token.slice(i,i+74)
     if(i&&line){lines.push(line);line=''}
     line+=(line?' ':'')+part
    }
   }
   if(line)lines.push(line)
  }
  if(!lines.length)throw Error('No article text found.')
  const pages=Math.ceil(lines.length/34)
  return {numPages:pages,getMetadata:async()=>null,getPage:async n=>{
   const texts=lines.slice((n-1)*34,n*34)
   return {getViewport:({scale})=>({width:680*scale,height:880*scale,transform:[1,0,0,-1,0,880]}),
    getTextContent:async()=>({items:texts.map((str,i)=>({str,width:Math.min(610,str.length*8.1),transform:[14,0,0,14,34,830-23*i]}))}),
    getAnnotations:async()=>[],render:({canvasContext:c,viewport})=>{
     c.fillStyle='white';c.fillRect(0,0,viewport.width,viewport.height)
     c.scale(viewport.width/680,viewport.height/880);c.font='14px monospace';c.fillStyle='#163f40'
     texts.forEach((line,i)=>c.fillText(line,34,50+23*i,610))
     return {promise:Promise.resolve()}
    }}
  }}
 }
 function promptURL(url=''){
  $('urlInput').value=url;$('urlStatus').textContent=''
  $('urlDialog').showModal()
 }
 $('byURL').onclick=()=>promptURL()
 $('urlDialog').onclose=()=>{active?.();$('urlInput').value=''}
 $('urlClose').onclick=()=>$('urlDialog').close()
 $('importURL').onclick=async()=>{
  const url=$('urlInput').value.trim()
  if(!url)return
  $('urlStatus').textContent='Reading the public resource…'
  $('importURL').disabled=true
  try{
   const {blob,host,ext}=await fetchFile({kind:'link',url})
   let file
   if(ext==='html'||ext==='txt'){
    const contents=await blob.text()
    const text=ext==='html'?plain(contents):contents
    if(!text.trim())throw Error('No accessible article text. Try a PDF or text file.')
    file=new File([text],host+' · web text.txt',{type:'text/plain'})
   }else file=new File([blob],host+'.'+ext,{type:blob.type})
   if(!$('urlDialog').open)return
   $('urlDialog').close()
   await Reader.append(file)
  }catch(e){$('urlStatus').textContent=e.message}
  finally{$('importURL').disabled=false}
 }
 return {promptURL,textPage,fetchFile,plain}
})()
