'use strict'
const Guide=(()=>{
 const $=id=>document.getElementById(id),local=location.origin==='http://127.0.0.1:8744'
 const policy='publicGemini17'
 const overview='Give a concise overview of the evidence. Identify the document type, central purpose, key findings and significant visual details. For books explain how events or ideas develop from the opening to the conclusion. Use specific original quotes and physical page numbers.'
 const eligible=f=>f.size<=8000000&&['application/pdf','image/png','image/jpeg','image/webp'].includes(f.type)
 if(!local)$('public17').textContent='Gemini on this PC ↗'
 function clear(){
  document.querySelector('.pill').textContent='Private browser session'
  for(const id of ['turns','answer17','refs17'])$(id).replaceChildren()
  $('publicPicker').value=''
 }
 function archive(question){
  if(!question)return
  const details=add($('turns'),'details','')
  add(details,'summary',question)
  for(const id of ['answer17','result']){
   const old=$(id)
   if(old.innerText.trim())add(details,'p',old.innerText.slice(0,3500))
  }
  while($('turns').children.length>10)$('turns').firstChild.remove()
  $('answer17').replaceChildren()
 }
 function stop(){
  localStorage.removeItem(policy)
  $('revoke').hidden=true
  Reader.close()
 }
 $('revoke').onclick=stop
 if(local)$('revoke').hidden=!localStorage.getItem(policy)
 $('public17').onclick=()=>{
  if(!local){
   $('progress').textContent='Start the Windows reader with Start-Reader17.ps1. Choose Public file + Gemini in the local tab. No files are transferred between tabs.'
   window.open('http://127.0.0.1:8744/','_blank','noopener,noreferrer');return
  }
  if(!localStorage.getItem(policy)){
   if(!confirm('Public files only. Google will receive the entire selected file (including hidden content), your questions and up to two prior questions. Free-tier data may be used to improve products. Confirm billing is disabled and you agree for future Public file uploads in this browser. Open privately and drag-and-drop stay local. Use Turn off Gemini to revoke.'))return
   localStorage.setItem(policy,'yes')
  }
  $('revoke').hidden=false
  $('publicPicker').click()
 }
 $('publicPicker').onchange=e=>{
  const file=e.target.files[0]
  if(!file)return
  if(!eligible(file)){$('progress').textContent='Public analysis supports one PDF, PNG, JPEG or WebP up to 8 MB. Use Open privately for larger files.';return}
  Reader.publicFile(file)
 }
 async function analyze(s,q,live,view){
  if(!s.publicFile||!local||!localStorage.getItem(policy))return
  const file=s.files[0],panel=$('answer17')
  const question=q||overview
  const prompt=(s.prior?.length?'Prior questions for context only: '+JSON.stringify(s.prior).slice(0,580)+'\n':'')+question
  const controller=s.cloud=new AbortController()
  const valid=()=>live()&&s.cloud===controller&&!controller.signal.aborted
  panel.textContent='Reading your public file with Gemini…'
  add(panel,'button','Stop waiting',()=>{controller.abort();panel.textContent='Stopped. An already sent request may still count.'})
  try{
   let data=s.cache?.q===question?s.cache.data:null
   if(!data){
    const encoded=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file)})
    if(!valid())return
    const response=await fetch('/analyze',{method:'POST',headers:{'Content-Type':'application/json','X-DocLens':'reader'},signal:controller.signal,body:JSON.stringify({type:file.type,file:encoded,question:prompt,consent:true})})
    data=await response.json()
    if(!valid())return
    if(!response.ok)throw Error(data.error||'No response')
    s.cache={q:question,data}
   }
   if(!valid())return
   panel.replaceChildren()
   const onlyExcerpts=data.claims.length&&data.claims.every(c=>c.excerpt)
   if(data.textPages)add(panel,'small','Text review · '+data.textPages+' pages · illustrations excluded')
   add(panel,'b',onlyExcerpts?'Source excerpts only · no supported summary':data.claims.length?'Gemini draft · check the sources':'No supported answer returned. Check the local evidence.')
   if(q&&data.claims.length)s.prior=[...(s.prior||[]),q].slice(-2)
   if(!onlyExcerpts&&data.missing?.length)add(panel,'p','Partial summary. No supported summary sentence for '+data.missing.join(', ')+'.')
   let stage=''
   for(const c of data.claims){
    if(c.stage&&stage!==c.stage){stage=c.stage;add(panel,'b',stage)}
    if(c.excerpt){
     add(panel,'blockquote',c.quote)
     add(panel,'button','Original excerpt · page '+c.page+(c.endPage?'–'+c.endPage:''),()=>{view(c.page);$('source').scrollIntoView({block:'center'})})
     continue
    }
    add(panel,'p',c.text)
    const d=add(panel,'details','')
    add(d,'summary',(c.visual?'Visual estimate · verify':'Matching quotation')+' · page '+c.page)
    if(c.quote)add(d,'blockquote',c.quote)
    add(d,'button','Show page '+c.page,()=>{view(c.page);$('source').scrollIntoView({block:'center'})})
   }
   if(data.rejected)add(panel,'small',data.rejected+' unsupported claims withheld')
  }catch(e){if(valid())panel.textContent=(e.message||'Unavailable')+'. Local evidence remains available.'}
 }
 function discover(s,live){
  const panel=$('refs17')
  if(s.report)add(panel,'p',s.report)
  for(const [i,d] of s.docs.entries()){
   if(s.files[i].sourceURL){add(panel,'small',d.name+' · '+s.files[i].sourceURL);continue}
   const urls=[...(d.links||[])]
   if(!urls.length||s.reviewed?.has(s.files[i]))continue
   const box=add(panel,'details','')
   add(box,'summary',d.name+' · '+urls.length+' links found · Review')
   add(box,'p','No links opened yet. Allow up to 4 public resources including one more level on the same origin. Sites see your IP and requested URL. No cookies or redirects. Links with query strings are skipped. Adding sources restarts local reading and stops automatic Gemini sharing.')
   const checks=[]
   for(const u of urls){
    const label=add(box,'label',u)
    const c=document.createElement('input');c.type='checkbox';c.disabled=!!new URL(u).search;label.prepend(c);checks.push([c,u])
   }
   add(box,'button','Keep offline',()=>{s.reviewed.add(s.files[i]);box.remove()})
   const run=add(box,'button','Read selected links',async()=>{
    const queue=checks.filter(([c])=>c.checked).map(([,u])=>[u,1])
    const denied=new Set(checks.filter(([c])=>!c.checked).map(([,u])=>new URL(u).href.split('#')[0]))
    if(!queue.length){note.textContent='Choose a public address first.';return}
    const files=[],seen=new Set()
    let budget=80000000-s.files.reduce((a,f)=>a+f.size,0),pages=600-s.pdf.numPages,failed=0
    run.disabled=true;s.reviewed.add(s.files[i]);document.querySelector('.pill').textContent='Private browser session'
    s.cloud?.abort();s.publicFile=false
    while(queue.length&&seen.size<4&&s.files.length+files.length<5&&live()&&box.isConnected){
     const [url,level]=queue.shift()
     if(seen.has(url))continue
     seen.add(url);note.textContent='Checking '+url
     try{
      const {blob,ext,host}=await Remote.fetchFile({kind:'link',url})
      if(!live()||!box.isConnected)return
      let body=blob,children=[],count=1
      if(ext==='html'||ext==='txt'){
       let text=await blob.text()
       if(ext==='html')text=Remote.plain(text,children)
       children.push(...text.match(/https:\/\/[^\s<>"']+/g)||[])
       if(!text.trim())throw Error()
       count=Remote.textPage(text).numPages
       body=new Blob([text],{type:'text/plain'})
      }else if(ext==='pdf'){
       const lib=await import('/pdf.min.mjs')
       const task=lib.getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false})
       try{
        const pdf=await task.promise;count=pdf.numPages
        if(level===1)for(let n=1;n<=Math.min(count,10);n++)for(const a of await (await pdf.getPage(n)).getAnnotations())if(a.url)children.push(a.url)
       }finally{await task.destroy()}
      }else{const bmp=await createImageBitmap(blob);const size=bmp.width*bmp.height;bmp.close();if(size>25000000)throw Error()}
      if(body.size>budget||count>pages)throw Error()
      budget-=body.size;pages-=count
      const f=new File([body],host+' '+(s.files.length+files.length)+'.'+(['html','txt'].includes(ext)?'txt':ext),{type:body.type})
      f.sourceURL=url
      files.push(f)
      if(level===1)for(const href of children.slice(0,30)){
       try{
        const u=new URL(href,url)
        if(!denied.has(u.href.split('#')[0])&&!u.search&&!u.username&&!u.password&&u.origin===new URL(url).origin){u.hash='';queue.push([u.href,2])}
       }catch{}
      }
     }catch{failed++}
    }
    if(!live()||!box.isConnected)return
    const report=files.length+' linked sources added · '+failed+' failed or blocked · '+queue.length+' queued links skipped'
    if(files.length)Reader.reopen([...s.files,...files],s.reviewed,report)
    else note.textContent=report
   })
   const note=add(box,'small','')
  }
 }
 return {clear,archive,analyze,discover}
})()
