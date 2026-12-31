'use strict'
// Served only on 127.0.0.1. No credential or automatic document submission.
globalThis.offerGemini=async function(s,question,hits,vision,live,view,bridge=null){
 const result=document.getElementById('result'),page=s.page
 const panel=add(result,'div','')
 const button=add(panel,'button','Checking Gemini availability…')
 button.disabled=true
 async function request(payload,signal){
  const response=await fetch('/gemini',{method:'POST',headers:{'Content-Type':'application/json','X-DocLens':'reader'},body:JSON.stringify(payload),signal})
  const data=await response.json()
  if(!response.ok)throw Error(data.error||'Gemini unavailable')
  return data
 }
 const notice=msg=>{panel.textContent=msg;if(bridge)bridge.send({kind:'notice',message:msg})}
 const active=()=>live()&&panel.isConnected&&(!vision||(s.page===page&&s.drawn===page))
 try{
  const {remaining}=await request({status:true})
  if(!remaining){notice('Gemini daily cap reached · Local results below');return}
  button.disabled=false;button.textContent='Review for Gemini · '+remaining+' local requests left'
 }catch{notice('Gemini unavailable · Local results below');return}
 button.onclick=()=>{
  if(!active()){panel.textContent='Inspect the page again to update the image.';return}
  let packet
  try{packet=bridge?.payload||GeminiReview.prepare(question,hits,vision)}catch(e){notice(e.message);return}
  const {sources,image}=packet
  const dialog=add(panel,'dialog','')
  add(dialog,'h2','Send to Gemini?')
  add(dialog,'p','Google receives the question, excerpts below and any previewed image. Free-tier data may be used to improve products. Use only public or synthetic material.')
  add(dialog,'b',question)
  if(image)add(dialog,'img','').src='data:image/jpeg;base64,'+image
  const details=add(dialog,'details','')
  add(details,'summary','Review '+sources.length+' excerpts')
  sources.forEach((t,i)=>add(details,'p','['+(i+1)+'] '+t))
  const label=add(dialog,'label','I confirm this material is public and billing is disabled for my Gemini project.')
  const check=document.createElement('input');check.type='checkbox';label.prepend(check)
  const actions=add(dialog,'div','');actions.className='bar'
  const send=add(actions,'button','Send once')
  send.disabled=true;check.onchange=()=>send.disabled=!check.checked
  add(actions,'button','Cancel',()=>dialog.close())
  let submitted=false
  dialog.onclose=()=>{dialog.remove();if(!submitted&&bridge)notice('Cancelled. Nothing sent to Google.')}
  dialog.showModal()
  send.onclick=async()=>{
   if(!check.checked||send.disabled||!active())return
   submitted=true;send.disabled=true;dialog.close()
   panel.textContent='Reading the selected evidence with Gemini…'
   s.controller?.abort()
   const controller=s.controller=new AbortController()
   add(panel,'button','Stop waiting',()=>controller.abort())
   try{
    const {claims}=await request({question,sources,image,consent:true},controller.signal)
    if(!active()){panel.textContent='Page changed. Inspect again.';return}
    if(bridge)bridge.send({kind:'answer',claims})
    else GeminiReview.render(panel,claims,hits,view,page)
   }catch(e){notice(controller.signal.aborted?'Stopped waiting. The request may still count.':e.message)}
  }
 }
 if(bridge)button.click()
}
if(location.hash==='#review'&&window.opener){
 const host=window.opener,origin=GeminiReview.site
 const send=packet=>host.postMessage(packet,origin)
 const result=document.createElement('main')
 result.id='result';result.textContent='Review evidence from DocLens'
 document.body.replaceChildren(result)
 let opened=false
 window.addEventListener('message',e=>{
  if(opened||e.source!==host||e.origin!==origin||e.data?.kind!=='review')return
  opened=true
  const payload=e.data.payload
  globalThis.offerGemini({},payload.question,[],false,()=>!host.closed,null,{payload,send})
 })
 send({kind:'ready'})
}
