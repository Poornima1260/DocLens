'use strict'
// Only an explicit click opens the user's local reader. No key or public API relay.
const GeminiReview=(()=>{
 const local='http://127.0.0.1:8744',site='https://doclens-lab-50757b.pages.dev'
 function render(panel,claims,hits,view,page){
  panel.textContent=claims.length?(claims.every(c=>c.excerpt)?'Only original excerpts available. No summary passed citation checks.':claims.some(c=>c.partial)?'Partial digest · Gaps filled with original passages':'Gemini draft · Check each source'):'No supported answer returned.'
  const sections=[...new Set(hits.map(h=>h.section).filter(Boolean))]
  if(sections.length){
   const generated=claims.filter(c=>!c.excerpt&&hits[c.id-1]?.section)
   const cited=new Set(generated.map(c=>hits[c.id-1].section))
   add(panel,'small',generated.length+' draft statements cite '+cited.size+' of '+sections.length+' supplied sections. Original excerpts are excluded.')
   if(!cited.has(sections.at(-1)))add(panel,'p','No draft statement cites the final supplied section. Check the ending in the chapter digest.')
  }
  let stage=''
  for(const c of claims){
   if(c.stage&&stage!==c.stage){stage=c.stage;add(panel,'b',stage)}
   if(c.section)add(panel,'small',c.section)
   add(panel,'p',c.excerpt?'Original excerpt':c.text)
   if(c.id)add(panel,'small','“'+c.quote+'”')
   add(panel,'button',c.id?'View source ['+c.id+'] · '+(hits[c.id-1].sourceLabel||'page '+hits[c.id-1].page):'Image observation · verify on page '+page,()=>{
    const hit=hits[c.id-1]
    if(hit)view(hit.page,hit.origin==='Sentence'?undefined:hit)
    else view(page)
    document.getElementById('source').scrollIntoView({block:'center'})
   })
  }
 }
 function prepare(question,hits,vision){
  const image=vision?document.getElementById('canvas').toDataURL('image/jpeg',.85).split(',')[1]:''
  if(image.length>3000000)throw Error('Image exceeds the local send limit.')
  return {question,sources:hits.slice(0,160).map(h=>(h.section?'Section '+h.section+' — ':h.sourceLabel?h.sourceLabel+': ':'')+h.text.slice(0,380)),image}
 }
 function offer(s,question,hits,vision,live,view){
  if(location.origin!==site)return
  const page=s.page,panel=add(document.getElementById('result'),'div','')
  const button=add(panel,'button','Review with Gemini on this PC ↗')
  const note=add(panel,'small','Requires the DocLens Windows reader. Only approved evidence goes to Google.')
  button.onclick=()=>{
   if(!live()||vision&&(s.page!==page||s.drawn!==page)){note.textContent='Inspect this page again.';return}
   let payload
   try{payload=prepare(question,hits,vision)}catch(e){note.textContent=e.message;return}
   const key=JSON.stringify(payload)
   if(s.savedDraft?.key===key){render(panel,s.savedDraft.claims,hits,view,page);return}
   const win=window.open(local+'/#review','_blank','popup,width=600,height=760')
   if(!win){note.textContent='Allow a popup to review the evidence on this PC.';return}
   button.disabled=true
   note.textContent='Connecting to the Windows reader…'
   let ready=false
   function finish(message){
    clearInterval(timer)
    window.removeEventListener('message',receive)
    button.disabled=false
    note.textContent=message
    if(!win.closed)win.close()
   }
   const start=Date.now()
   const timer=setInterval(()=>{
    if(!live()||!panel.isConnected||win.closed||Date.now()-start>(ready?300000:12000))
     finish(ready?'Review closed.':'Start the Windows reader with Start-Reader17.ps1, then try again.')
   },400)
   function receive(e){
    if(e.origin!==local||e.source!==win||!live()||!panel.isConnected)return
    if(e.data?.kind==='ready'&&!ready){
     ready=true
     note.textContent='Check the question and sources in the Windows review window.'
     win.postMessage({kind:'review',payload},local)
    }else if(e.data?.kind==='answer'&&ready&&Array.isArray(e.data.claims)){
     finish('')
     s.savedDraft={key,claims:e.data.claims}
     render(panel,e.data.claims,hits,view,page)
    }else if(e.data?.kind==='notice')finish(e.data.message)
   }
   window.addEventListener('message',receive)
  }
 }
 return {render,prepare,offer,site}
})()
