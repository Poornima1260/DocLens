'use strict'
const el=id=>document.getElementById(id), dialog=el('help')
const add=(parent,tag,text,fn)=>{
 const item=document.createElement(tag);item.textContent=text
 if(fn)item.onclick=fn
 parent.append(item);return item
}
let selection=0
for(const [name,id] of [['Field guide','guide'],['Invoice','invoice'],['Approval','approval']]){
 add(document.querySelector('nav'),'button',name,async()=>{
  const token=++selection
  el('progress').textContent='Opening sample…'
  try{
   const response=await fetch('/'+id+'.pdf')
   if(!response.ok)throw Error()
   const file=new File([await response.blob()],name+'.pdf',{type:'application/pdf'})
   if(token===selection&&!Reader.active())await Reader.append(file)
  }catch{if(token===selection&&!Reader.active())el('progress').textContent='Sample unavailable. Try opening your own PDF.'}
 })
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();Reader.ask()}
function show(title,detail){
 el('heading').textContent=title;el('detail').textContent=detail;el('extra').replaceChildren();dialog.showModal()
}
el('info').onclick=()=>show('How it works','Select PDFs or images together to compare them. For Gemini start Start-Reader17.ps1. Public file + Gemini sends the full selected file and subsequent questions to Google. Open privately keeps processing local unless you approve a separate review. Expand links found to approve public references. Only send public or synthetic material. Summarize selects excerpts from readable chapters or pages. Try “Summarize chapter 2”. Use Scan missing pages for English scans. Inspect page compares simple colored bars and nearby labels. Supported browsers can optionally draft answers or interpret images on-device. Check all drafts, OCR and handwriting candidates against the page. Use Import a link to read public HTTPS sources that allow browser access. Imported webpage numbers represent reflowed text. Linked pages are not automatically visited. No signature authentication is performed here. Close files to clear the session. Samples use the same reader as your files.')
el('feedback').onclick=()=>{
 show('Share a test result','Describe what worked or what you expected. Copy your note and send it to the person who shared this demo. Nothing is submitted automatically.')
 const box=add(el('extra'),'textarea','My document'+'\nMy feedback: ')
 box.setAttribute('aria-label','Feedback')
 const copy=add(el('extra'),'button','Copy note',async()=>{try{await navigator.clipboard.writeText(box.value);copy.textContent='Copied'}catch{box.select();copy.textContent='Select and copy the text'}})
}
