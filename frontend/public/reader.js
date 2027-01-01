'use strict'
const Reader=(()=>{
 const $=id=>document.getElementById(id)
 let state=null,ocr=null, rendering=0
 function remember(s,focus){
  s.focus=focus
  $('memory').hidden=!focus
  $('context').textContent=focus?'Follow-up context · '+(focus.name||[...focus.labels,...focus.groups,...focus.columns].join(' / ')):''
 }
 $('reset').onclick=()=>{if(state){state.controller?.abort();state.cloud?.abort();state.cache=null;state.prior=[];state.chat=[];state.savedDraft=null;state.chapter=false;remember(state,null)}}
 const message=s=>$('progress').textContent=s
 function close(){
  Guide.clear();state?.cloud?.abort()
  rendering++
  $('memory').hidden=true;$('context').textContent='';$('aiStatus').textContent=''
  if(state){LocalEngine.release();state.controller?.abort();for(const dispose of state.disposers)dispose();state=null}
  $('jump').replaceChildren();$('tools').hidden=true;$('localAI').checked=false
  $('stopAI').hidden=true
  $('scanAll').textContent='Scan missing pages';$('scanAll').disabled=false
  if(ocr){ocr.then(w=>w.terminate()).catch(()=>{});ocr=null}
  $('canvas').width=0;$('canvas').hidden=$('pager').hidden=$('mark').hidden=true
  document.body.classList.remove('reading');$('title').textContent='';$('suggest').replaceChildren();$('models').hidden=true;$('settings').setAttribute('aria-expanded','false');$('q').value='';$('stats').textContent='No searches yet'
  $('result').replaceChildren();$('file').value='';$('scan').disabled=false;message('')
 }
 function row(page,text,x,y,w,h,origin='Page text'){
  return {page,text:text.trim().slice(0,2000),x,y,w,h,origin}
 }
 function lines(page,items,v,lib){
  const words=[]
  for(const i of items){
   if(!i.str?.trim())continue
   const [a,b,c,d,x,y]=lib.Util.transform(v.transform,i.transform)
   const h=Math.max(2,Math.hypot(c,d))
   words.push({x,y,h,w:i.width,text:i.str})
  }
  words.sort((a,b)=>a.y-b.y||a.x-b.x)
  const groups=[]
  for(const w of words){
   const g=groups.at(-1)
   if(g&&Math.abs(g[0].y-w.y)<Math.max(2,w.h*.4))g.push(w)
   else groups.push([w])
  }
  return groups.map(g=>{
   g.sort((a,b)=>a.x-b.x)
   const l=g[0].x,t=Math.min(...g.map(w=>w.y-w.h)),r=Math.max(...g.map(w=>w.x+w.w)),bottom=Math.max(...g.map(w=>w.y+w.h*.25))
   const hit=row(page,g.map(w=>w.text).join(' '),l/v.width,t/v.height,(r-l)/v.width,(bottom-t)/v.height)
   hit.cells=Evidence.cells(page,g.map(a=>({text:a.text.trim(),x:a.x/v.width,y:(a.y-a.h)/v.height,w:a.w/v.width,h:1.25*a.h/v.height})),hit.origin)
   return hit
  })
 }
 async function draw(page,hit){
  const s=state, id=++rendering
  if(!s?.pdf||page<1||page>s.pdf.numPages)return
  s.page=page;$('mark').hidden=true
  $('num').textContent=page+' / '+s.pdf.numPages
  $('jump').value=page
  $('title').textContent=Study.fileAt(s,page).name
  $('prev').disabled=page<=1;$('next').disabled=page>=s.pdf.numPages
  const p=await s.pdf.getPage(page)
  if(id!==rendering)return
  const view=p.getViewport({scale:1})
  const viewport=p.getViewport({scale:Math.min(1750/Math.max(view.width,view.height),4)})
  const temp=document.createElement('canvas')
  temp.width=viewport.width;temp.height=viewport.height
  await p.render({canvasContext:temp.getContext('2d'),viewport}).promise
  if(id!==rendering)return
  const c=$('canvas')
  c.width=temp.width;c.height=temp.height;c.getContext('2d').drawImage(temp,0,0)
  s.drawn=page;s.sizes[page]=[c.width,c.height];c.hidden=false
  const desk=$('paper').parentElement
  desk.scrollTop=hit?(hit.y+hit.h/2)*c.clientHeight-desk.clientHeight/2:0
  if(hit){
   const clamp=x=>Math.max(0,Math.min(1,x))*100+'%'
   Object.assign($('mark').style,{left:clamp(hit.x),top:clamp(hit.y),width:clamp(hit.w),height:clamp(hit.h)})
   $('mark').hidden=false
  }
 }
 function view(page,hit){draw(page,hit).catch(()=>message('Page could not be rendered. Try another page.'))}
 async function scan(batch=false){
  const s=state,n=s?.page
  if(!s||s.drawn!==n||$('scan').disabled)return
  $('scan').disabled=true;message('Reading page '+n+' on this device. First use downloads English recognition files…')
  try{
   const grid=prepareGrid($('canvas'))
   const image=(grid?.canvas||$('canvas')).toDataURL()
   if(!window.Tesseract)await new Promise((resolve,reject)=>{
    const tag=document.createElement('script');tag.src='/tesseract.min.js';tag.onload=resolve;tag.onerror=reject;document.head.append(tag)
   })
   if(s!==state)return
   ocr??=Tesseract.createWorker('eng',1,{workerPath:'/ocr-loader.js',corePath:'/tesseract-core-lstm.js',langPath:location.origin,cacheMethod:'none',workerBlobURL:false})
   const worker=await ocr
   if(s!==state)return
   await worker.setParameters({tessedit_pageseg_mode:grid?'6':'3'})
   const out=await worker.recognize(image,{},{blocks:true,text:true})
   if(s!==state)return
   const found=[]
   for(const b of out.data.blocks||[])for(const p of b.paragraphs)for(const l of p.lines){
    const {x0,y0,x1,y1}=l.bbox,[w,h]=s.sizes[n]
    const hit=row(n,l.text,x0/w,y0/h,(x1-x0)/w,(y1-y0)/h,'OCR · verify text')
    hit.cells=Evidence.cells(n,(l.words||[]).map(a=>({text:a.text,x:a.bbox.x0/w,y:a.bbox.y0/h,w:(a.bbox.x1-a.bbox.x0)/w,h:(a.bbox.y1-a.bbox.y0)/h})),hit.origin)
    found.push(hit)
   }
   if(grid){
    const grouped=gridRows(grid,out.data.blocks||[],n)
    if(grouped.length>=3){
     const outside=found.filter(h=>h.y<grid.ys[0]/grid.canvas.height||h.y>grid.ys.at(-1)/grid.canvas.height)
     found.splice(0,found.length,...outside,...grouped)
    }
   }
   s.table=null;s.rows=s.rows.filter(x=>!(x.page===n&&x.origin.startsWith('OCR'))).concat(found)
   message(found.length?'Recognized '+found.length+' lines on page '+n+'. Check OCR against the page.':'No readable English text detected.')
   if(!batch&&$('q').value)ask()
  }catch{if(s===state){message('Scan recognition unavailable. Try a text PDF.');ocr=null}}
  finally{if(s===state)$('scan').disabled=false}
 }
 async function open(selected,reviewed=new Set(),report='',publicFile=false){
  const files=Array.from(selected)
  if(!files.length)return
  if(files.length>5||files.reduce((a,f)=>a+f.size,0)>80000000||files.some(f=>!/\.(pdf|jpg|jpeg|png|webp|txt)$/i.test(f.name)))return message('Choose up to five PDFs, PNGs, JPEGs or WebP files totaling at most 80 MB.')
  close()
  const s=state={files,reviewed,report,publicFile,docs:[],disposers:[],links:new Map(),chat:[],search:0,ink:new Map(),rows:[],sizes:{},page:1,meta:{},count:0}
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed','false'))
  document.body.classList.add('reading');$('pager').hidden=false
  $('title').textContent=files[0].name;$('suggest').replaceChildren()
  $('result').textContent='Reading your file…';$('q').placeholder='What would you like to find?'
  try{
   const lib=await import('/pdf.min.mjs')
   lib.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs'
   const pdf=s.pdf=await Study.load(s,files,lib,()=>s===state)
   if(!pdf||state!==s)return
   for(let n=1;n<=pdf.numPages;n++)add($('jump'),'option',Study.ref(s,n)).value=n
   await draw(1)
   for(let n=1;n<=pdf.numPages;n++){
    if(s!==state)return
    message('Reading page '+n+' of '+pdf.numPages+'…')
    const p=await pdf.getPage(n),v=p.getViewport({scale:1})
    const items=(await p.getTextContent()).items
    if(items.length>18000||s.rows.length>75000)throw Error('limit')
    const pageRows=lines(n,items,v,lib)
    s.rows.push(...pageRows)
    for(const h of pageRows)for(const u of h.text.match(/https:\/\/[^\s<>"]+/gi)||[])Study.link(s,u.replace(/[.,;)]+$/,''),n)
    for(const a of await p.getAnnotations().catch(()=>[])){
     if(a.subtype==='Link'&&a.url)Study.link(s,a.url,n)
     if(a.subtype!=='Widget'||!a.rect)continue
     const [x,y,r,b]=v.convertToViewportRectangle(a.rect)
     const label=a.fieldType==='Sig'?'Signature field · status unverified':a.alternativeText||a.fieldName||'Form field'
     s.rows.push(row(n,label+' '+(typeof a.fieldValue==='string'?a.fieldValue:''),Math.min(x,r)/v.width,Math.min(y,b)/v.height,Math.abs(x-r)/v.width,Math.abs(y-b)/v.height,'Form field'))
    }
   }
   if(s!==state)return
   s.ready=true
   $('tools').hidden=false;$('compare').hidden=s.docs.length===1
   $('aiStatus').textContent='Checking compatibility…'
   Promise.resolve().then(()=>globalThis.LanguageModel?.availability(Study.options(false))).catch(()=>null).then(status=>{
    if(state!==s)return
    $('localAI').disabled=!['available','downloadable','downloading'].includes(status)
    $('aiStatus').textContent=status==='available'?'Ready · optional':$('localAI').disabled?'Unavailable here · local search active':'Requires a browser model download'
   })
   const suggested=[]
   const bookLike=s.rows.filter(r=>/^chapter\s+(\d+|[ivxlcdm]+|one|two|three)\b/i.test(r.text)).length>=2
   const imageOnly=files.every(f=>/\.(png|jpe?g|webp)$/i.test(f.name))
   if(bookLike)suggested.push('Summarize this book','What happens in chapter 1?')
   if(imageOnly)suggested.push('Describe this image','Which bar is longest?')
   if(s.docs.length>1)suggested.push('Compare the documents')
   if(s.rows.some(x=>/\b(author|written by|by)\b/i.test(x.text))||s.docs.some(d=>d.meta?.Author))suggested.push('Who is the author?')
   if(s.rows.some(x=>/invoice (no|number|#)/i.test(x.text)))suggested.push('What is the invoice number?')
   if(s.rows.some(x=>/signature|signed|approv/i.test(x.text)))suggested.push('Find handwritten signatures')
   if(!suggested.length)suggested.push('What is the title?','Find handwritten signatures')
   if(!bookLike&&s.rows.some(x=>/invoice|total due/i.test(x.text)))suggested.unshift('What is the total due?')
   if(!bookLike&&s.rows.some(x=>/approved by|approver/i.test(x.text)))suggested.unshift('Who approved it?')
   suggested.slice(0,3).forEach(q=>add($('suggest'),'button',q,()=>{$('q').value=q;ask()}))
   for(const id of ['jump','prev','next','num','scanAll'])$(id).hidden=pdf.numPages===1
   message((bookLike?'Book · ':imageOnly?'Image · ':'')+pdf.numPages+(pdf.numPages===1?' page':' pages')+' · Local session · Close files to clear')
   $('result').textContent='Choose a suggestion or ask in your own words. Select a source to see it on the page.'
   Guide.discover(s,()=>s===state)
   if(publicFile){
    document.querySelector('.pill').textContent='Public file · Gemini sharing on'
    message(pdf.numPages+' pages · Public Gemini session · Automatic sharing on')
    s.turn='Document overview'
    Guide.analyze(s,'',()=>s===state,view)
   }
   if(!s.rows.some(x=>x.page===1))await scan()
   if(s===state&&!s.search&&s.rows.length&&!publicFile){
    Study.respond(s,'Summarize this document','summary',evidenceHit,view,()=>s===state)
    s.turn='Document overview'
   }
  }catch(e){
   if(state!==s)return
   close();message(e.message==='limit'?'Limit reached. Try fewer pages, smaller images or shorter documents.':e.name==='PasswordException'?'Open an unlocked copy of the PDF.':'Could not open this file. Try a valid PDF in a current browser.')
  }
 }
 function evidenceHit(h){
  const r=$('result')
  add(r,'small',h.origin.toUpperCase()+' · '+Study.ref(state,h.page))
  add(r,'b',h.text.slice(0,380))
  add(r,'button','View on '+Study.ref(state,h.page).replace(/^Page /,'page ')+' ↗',()=>{view(h.page,h);$('source').scrollIntoView({block:'center'})})
 }
 async function inspectInk(s,seq,labels){
  const r=$('result'),regions=[]
  let skipped=0
  for(let n=1;n<=s.pdf.numPages;n++){
   if(s!==state||s.search!==seq)return
   if(!s.ink.has(n)){
    r.textContent='Checking page '+n+' of '+s.pdf.numPages+' for pen strokes…'
    try{
     const p=await s.pdf.getPage(n)
     if(s!==state||s.search!==seq)return
     const v=p.getViewport({scale:1})
     const viewport=p.getViewport({scale:1200/Math.max(v.width,v.height)})
     const c=document.createElement('canvas')
     c.width=viewport.width;c.height=viewport.height
     await p.render({canvasContext:c.getContext('2d'),viewport}).promise
     if(s!==state||s.search!==seq)return
     s.ink.set(n,inkRegions(c,n,s.rows))
     c.width=0
    }catch{skipped++;continue}
   }
   regions.push(...s.ink.get(n))
  }
  if(s!==state||s.search!==seq)return
  r.replaceChildren()
  regions.sort((a,b)=>b.weight-a.weight)
  const hits=[...regions.slice(0,8),...labels.slice(0,4).map(m=>m.h)]
  add(r,'p',(regions.length?regions.length+' possible handwritten region(s).':'No clear pen strokes detected.')+(skipped?' '+skipped+' pages unavailable.':'')+' Printed labels are separate. Inspect the original to confirm. Identity and authenticity are unknown.')
  for(const hit of hits)evidenceHit(hit)
  if(hits.length)view(hits[0].page,hits[0])
  $('stats').textContent=++s.count+' searches · '+(s.pdf.numPages-skipped)+' pages checked'
 }
 function ask(mode){
  const explicit=!!mode
  const s=state,q=$('q').value.trim().toLowerCase(),r=$('result')
  let question=$('q').value.trim()
  if(!s?.ready||(!q&&!mode))return
  s.controller?.abort()
  const started=performance.now(),seq=++s.search
  Guide.archive(s.turn)
  s.turn=mode||question
  s.cloud?.abort()
  if(s.publicFile&&mode!=='links'&&!/signature|signed|forged|handwrit|authentic/i.test(q)){
   const instruction=mode==='summary'?'Summarize the document':mode==='vision'?'Trace each visible connection in order, including branches, labels, intermediate steps and return loops. Mark unclear edges as uncertain. Explain the image on physical page '+s.page:question
   Guide.analyze(s,instruction,()=>s===state&&s.search===seq,view)
  }
  r.scrollTop=0
  const author=/\b(author|authors|wrote|writer|written by)\b/.test(q)
  const signature=/handwrit|ink mark|pen stroke/.test(q)||/\b(signature|signatures|signed|signatory|autograph)\b/.test(q)
  const title=/\btitle\b/.test(q)&&!q.includes('job')
  const stop=new Set('where when what which how who is are does did was of by the from an this document book pdf there it in on a much has have me tell about show find please for can you'.split(' '))
  const parts=q.match(/[\p{L}\p{M}\p{N}]+/gu)?.filter(w=>!stop.has(w))||[]
  let re=author?/^(?:authors?|written by|by|prepared by)\b/i:signature?/\b(signature|signed|signatory|autograph)s?\b/i:/\b(approv\w*)\b/.test(q)?/approved by|approver/i:/\b(designation|role|position|job title)\b/.test(q)?/designation|role|position|job title/i:title?/^title\b/i:null
  if(signature&&/\b(verify|genuine|forged|authentic|authenticity|forgery|real|fake|valid|identify)\b/.test(q)){
   r.textContent='DocLens cannot verify identity or signature authenticity. Search for “signature” to inspect the field.';$('mark').hidden=true;return
  }
  if(/\b(total|amount|balance)\b/.test(q)&&!/\b(subtotal|tax)\b/.test(q))re=/\b(total(?: due)?|amount due|balance due|grand total)\b/i
  if(/\b(due date|when.*due|deadline)\b/.test(q))re=/due date|deadline|payable by|payment due/i
  if(/\b(publisher|published)\b/.test(q))re=/publisher|published/i
  if(/\b(email|telephone|phone|address|salary|birth)\b/.test(q))re=/email|telephone|phone|address|salary|birth|@/i
  if(!mode&&s.chapter&&/^(?:and |what about |how about )?(?:chapter )?(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\??$/i.test(q)){
   const next=q.replace(/\?$/,'').split(/\s+/).at(-1)
   question=$('q').value='Summarize chapter '+next
   mode='summary'
  }
  s.chapter=false
  if(!mode&&/\b(summarize|summarise|summary|synopsis|overview|key takeaways|chapter by chapter|main ideas?)\b|सारांश|resumen|résumé/i.test(q))mode='summary'
  if(!mode&&/\b(what happens|what happened|outline|explain|describe|recap)\b.*\bchapter\s+/i.test(q))mode='summary'
  if(!mode&&s.docs.length>1&&/\b(compare|conflicts?|contradictions?|differences between|disagree|changed|revised|amendments?)\b/.test(q))mode='compare'
  if(!mode&&/\b(links|urls|hyperlinks)\b/.test(q))mode='links'
  if(!mode&&/\b(diagram|chart|photo|illustration|handwriting|handwritten|graph|image|picture|transcribe|shape|colou?r|bars?|tallest|shortest|longest)\b/.test(q)&&!q.includes('signatur'))mode='vision'
  if(!mode&&!signature&&/\b(show|see|depict|visible|look like)\b/.test(q)&&!s.rows.some(r=>r.page===s.page))mode='vision'
  const explain=/^(explain|why|how did|what caused|describe|what does|how does)\b/i.test(q)
  if(!mode&&explain&&!signature)mode='reason'
  if(/\b(client|customer|bill to|billed to)\b/.test(q))re=/\b(client|customer|bill(?:ed)? to)\b/i
  if(/\bhow much is due\b/.test(q))re=/\b(total due|balance due|amount due)\b/i
  if(/\b(approver|approved)\b/.test(q)&&/\b(role|designation|position)\b/.test(q))re=/\b(role|designation|position)\b/i
  // Use specific field and table matches even when optional generation is enabled.
  const contextual=!mode&&!signature&&!author&&!title&&Evidence.lookup(s,q)
  if(!mode&&!contextual&&!re&&($('localAI').checked||globalThis.offerGemini||/^(what|when|where|which|who|how)\b/.test(q)&&!signature&&!title&&!author&&parts.length>0))mode='reason'
  if(mode){
   remember(s,null)
   const prompts={summary:'Summarize the main ideas, findings and conclusions across these sources.',vision:'Explain visible elements, branch labels, intermediate steps and return loops. Flag uncertain edges. Do not identify any writer.',compare:'Compare the documents.'}
   const prompt=explicit&&mode!=='compare'?prompts[mode]:question||prompts[mode]
   return Study.respond(s,prompt||'',mode,evidenceHit,view,()=>s===state)
  }
  const review=hits=>{
   if(!s.publicFile&&!signature&&hits.length&&question){
    const offer=globalThis.offerGemini||GeminiReview.offer
    offer(s,question,hits.slice(0,8),false,()=>state===s&&s.search===seq,view)
   }
  }
  if(contextual){
   r.replaceChildren();$('mark').hidden=true
   if(contextual.missing||contextual.ambiguous){
    r.textContent=contextual.missing?'No matching evidence for this subject. Try another row or clear context.':'Several matches. Add a row or column name.'
    return
   }
   for(const text of contextual.summary)add(r,'p',text)
   for(const hit of contextual.hits)evidenceHit(hit)
   review(contextual.hits)
   remember(s,contextual.focus)
   view(contextual.hits[0].page,contextual.hits[0])
   $('stats').textContent=++s.count+' searches · '+contextual.hits.length+' matches'
   return
  }
  remember(s,null)
  let matches=s.rows.map((h,i)=>{
   const text=h.text.toLowerCase()
   const score=re?(re.test(h.text)?10:0):parts.reduce((n,w)=>n+(text.includes(w)?1:0),0)
   return {h,i,score}
  }).filter(m=>m.score>0&&(re||m.score>=Math.max(1,Math.ceil(parts.length*.65)))).sort((a,b)=>b.score-a.score)
  r.replaceChildren();$('mark').hidden=true
  if(signature)return inspectInk(s,seq,matches)
  const meta=(author?Study.fileAt(s,s.page).meta.Author:title?Study.fileAt(s,s.page).meta.Title:null)
  if(title&&!meta&&!matches.length){
   const first=s.rows.filter(h=>h.page===1&&h.y<.6&&h.text.length>=4&&h.text.length<180&&h.origin==='Page text').sort((a,b)=>b.h-a.h)
   if(first.length){
    const h=first[0]
    add(r,'small','POSSIBLE TITLE · LARGE HEADING ON PAGE 1')
    add(r,'b',h.text)
    add(r,'button','View on page 1 ↗',()=>{view(1,h);$('source').scrollIntoView({block:'center'})})
    view(1,h);return
   }
  }
  if(!matches.length&&meta){
   add(r,'small','PDF METADATA · UNVERIFIED');add(r,'b',String(meta).slice(0,300))
  }else if(!matches.length){
   if(!signature&&q&&s.rows.length)return Study.respond(s,question,'reason',evidenceHit,view,()=>s===state)
   r.textContent='No matching evidence found. Try a phrase from the PDF or use Read scan on the relevant page.'
  }else{
   const direct=[]
   for(const {h,i} of matches.slice(0,5)){
    const next=s.rows[i+1]
    const attach=next&&next.page===h.page&&next.y-h.y<.07&&/^(author|by|written by|prepared by|approved by|signature|title|designation|role|published|edition|subject|decision|invoice number|bill to|client|due date|total due)\s*:?$/i.test(h.text)
    const box=attach?{...h,x:Math.min(h.x,next.x),w:Math.max(h.x+h.w,next.x+next.w)-Math.min(h.x,next.x),h:next.y+next.h-h.y}:h
    const text=h.text+(attach?' '+next.text:'')
    direct.push({...box,text})
    evidenceHit({...box,text})
    if(i===matches[0].i){view(h.page,box);if(matches.length===1)remember(s,Evidence.subject({...h,text}))}
   }
   review(direct)
  }
  $('stats').textContent=++s.count+' searches · '+(performance.now()-started).toFixed(1)+' ms'
 }
 $('settings').onclick=()=>{
  $('models').hidden=!$('models').hidden
  $('settings').setAttribute('aria-expanded',String(!$('models').hidden))
 }
 $('browse').onclick=()=>$('file').click()
 $('localAI').onchange=async()=>{
  const s=state
  if(!s||!$('localAI').checked||LocalEngine.ready())return
  try{
   const opt=Study.options(false)
   if(await LanguageModel.availability(opt)!=='available'){
    if(!confirm('Your browser may need to download a large on-device model. Continue?')){$('localAI').checked=false;return}
    $('aiStatus').textContent='Preparing local AI…'
    const session=await LanguageModel.create(opt)
    session.destroy()
   }
   if(state===s)$('aiStatus').textContent='Local AI on · check sources'
  }catch{if(state===s){$('localAI').checked=false;$('aiStatus').textContent='Local AI unavailable · search active'}}
 }
 $('file').onchange=e=>open(e.target.files)
 $('forget').onclick=()=>close()
 $('next').onclick=()=>view(state.page+1)
 $('prev').onclick=()=>view(state.page-1)
 $('scan').onclick=()=>scan()
 $('jump').onchange=()=>view(Number($('jump').value))
 for(const [id,mode] of [['outline','summary'],['compare','compare'],['links','links'],['visual','vision']]){
  $(id).onclick=()=>ask(mode)
 }
 $('scanAll').onclick=async()=>{
  const s=state
  if(!s?.ready)return
  if(s.batch){s.batch=false;return}
  s.batch=true;$('scanAll').textContent='Stop scanning'
  const start=s.page
  try{
   const done=new Set(s.rows.map(h=>h.page))
   for(let n=1;n<=s.pdf.numPages&&s===state&&s.batch;n++){
    if(done.has(n))continue
    await draw(n)
    if(s!==state||!s.batch||s.drawn!==n)break
    await scan(true)
   }
   if(state===s){view(start);message(new Set(s.rows.map(r=>r.page)).size+' of '+s.pdf.numPages+' pages have searchable text.')}
  }catch{if(s===state)message('Scanning paused. Check the current page.')}
  finally{if(state===s){s.batch=false;$('scanAll').textContent='Scan missing pages'}}
 }
 addEventListener('dragover',e=>{e.preventDefault();$('drop').classList.add('drag')})
 addEventListener('dragleave',()=>$('drop').classList.remove('drag'))
 addEventListener('drop',e=>{e.preventDefault();$('drop').classList.remove('drag');open(e.dataTransfer.files)})
 return {publicFile:f=>open([f],new Set(),'',true),reopen:open,active:()=>!!state,ask,close,append:file=>open([...(state?.files||[]),file])}
})()
