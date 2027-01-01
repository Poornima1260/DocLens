'use strict'
// Geometry is stored in displayed, page-relative coordinates.
const Evidence=(()=>{
 const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const has=(q,t)=>!!t&&(' '+norm(q)+' ').includes(' '+norm(t)+' ')
 const num=t=>/^[($€£₹+-]*\s*\d/.test(t)
 function cells(page,words,origin){
  const result=[]
  for(const w of words){
   const last=result.at(-1)
   if(last&&w.x-last.x-last.w<Math.min(.026,Math.max(w.h,last.h)*.91)){
    last.text+=' '+w.text
    last.w=Math.max(last.w,w.x+w.w-last.x)
    last.h=Math.max(last.h,w.y+w.h-last.y)
   }else result.push({...w,page,origin})
  }
  return result
 }
 function index(rows){
  const table=[]
  const yearHeader=cols=>cols.length>=3&&/^(year|period|region|category|product|metric|country|department|item)$/i.test(cols[0].text.trim())
   &&cols.slice(1).every(c=>/^(?:19|20)\d\d$/.test(c.text.trim()))
  const ordered=rows.filter(h=>h.cells?.length).sort((a,b)=>a.page-b.page||a.y-b.y)
  for(let k=0;k<ordered.length;k++){
   const line=ordered[k],cols=line.cells
   if(yearHeader(cols)||cols.length<2||cols.length>32||!cols.slice(1).some(c=>num(c.text)))continue
   let headers=[],previous=line,parent=null
   for(let i=k-1;i>=0&&i>=k-40;i--){
    const above=ordered[i]
    if(above.page!==line.page||previous.y-above.y>.105)break
    previous=above
    if(above.cells.length<2)break
    if(!yearHeader(above.cells)&&above.cells.slice(1).some(c=>num(c.text)))continue
    headers=above.cells
    parent=ordered[i-1]
    break
   }
   if(!headers.length)continue
   for(let i=1;i<cols.length;i++){
    const value=cols[i],label=cols[0]
    const nearest=headers.reduce((a,b)=>Math.abs(b.x-value.x)<Math.abs(a.x-value.x)?b:a)
    if(Math.abs(nearest.x-value.x)>.075||nearest===headers[0]&&headers.length>=cols.length)continue
    let group=''
    if(parent&&parent.page===line.page&&previous.y-parent.y<.07&&parent.cells.length>=2&&parent.cells.length<headers.length){
     const g=parent.cells.filter(c=>c.x<=value.x+.026).at(-1)
     if(g&&!num(g.text)&&g.x>label.x+.035)group=g.text
    }
    table.push({label:label.text,column:nearest.text,group,value})
   }
  }
  return table
 }
 function lookup(s,q){
  if(!s.table)s.table=index(s.rows)
  const follow=/^(and|how about|what about|also|instead|compare)|\b(it|its|they|their|his|her|that|same|those|there|them)\b/.test(q)
  const prior=s.focus
  if(s.table.length){
   let entries=s.table
   const filter=(key)=>[...new Set(entries.map(x=>x[key]).filter(t=>has(q,t)))]
   let labels=filter('label'),columns=filter('column'),groups=filter('group')
   // A spanning parent and its child can occupy the same OCR cell.
   if(!columns.length&&labels.length){
    const choices=new Set(entries.map(c=>c.column))
    const partial=[...choices].filter(t=>{
     const words=norm(t).split(' ')
     return words.length>2&&words.slice(1,-1).some((_,i)=>has(q,words.slice(i+1).join(' ')))
    })
    if(partial.length===1)columns=partial
   }
   const comparison=/\b(compare|difference|versus|vs|more|less|fewer|between|higher|lower)\b/.test(q)
   const explicit=labels.length+columns.length+groups.length
   const shorthand=norm(q).replace(/^(and |what about |how about |instead |also )/,'')
   const named=[...labels,...groups,...columns].some(t=>norm(t)===shorthand)
   if(prior?.type==='table'&&explicit&&(named||follow&&explicit>1)){
    if(!labels.length)labels=prior.labels
    if(!columns.length)columns=prior.columns
    if(!groups.length)groups=prior.groups
   }
   if(labels.length&&columns.length){
    entries=entries.filter(c=>labels.includes(c.label)&&columns.includes(c.column)&&(!groups.length||groups.includes(c.group)))
    if(!entries.length)return {missing:true}
    if(entries.length>10)return {ambiguous:true}
    const description=c=>[c.label,c.group,c.column].filter(Boolean).join(' · ')
    const hits=entries.map(c=>({...c.value,text:description(c)+' — '+c.value.text,origin:c.value.origin.startsWith('OCR')?'OCR cell · verify':'Table cell'}))
    const summary=[]
    if(comparison&&entries.length===2&&columns.length===1&&new Set(entries.map(description)).size===2){
     const vals=entries.map(c=>c.value.text.trim().match(/^([€£$₹]?)(-?\d+(?:,\d{3})*(?:\.\d+)?)\s*(%|[a-z]*)$/i))
     if(vals.every(Boolean)&&vals[0][1]===vals[1][1]&&vals[0][3]===vals[1][3]){
      const numbers=vals.map(m=>Number(m[2].replaceAll(',','')))
      const delta=Math.abs(numbers[0]-numbers[1])
      if(numbers.every(n=>Number.isFinite(n)&&Math.abs(n)<1e12))
       summary.push('Absolute difference: '+vals[0][1]+Number(delta.toFixed(8))+(vals[0][3]==='%'?' percentage points':' '+vals[0][3]))
     }
    }
    return {hits,summary,focus:{type:'table',labels,columns,groups}}
   }else if(labels.length&&prior?.type==='table'&&!columns.length&&!named){
    return {missing:true}
   }
  }
  // Preserve the person or project from the last grounded hit. Do not cross sections silently.
  const fields=[
   [/\b(open|opens|opening)\b/,/\b(opens?|opening)\b/i],
   [/\b(close|closes|closing)\b/,/\b(closes?|closing)\b/i],
   [/\b(budget|allocation|funding)\b/,/\b(budget|allocation|funding)\b/i],
   [/\b(location|located|where)\b/,/\b(location|located|based|is in)\b/i],
   [/\b(role|position|job title|designation)\b/,/\b(role|position|job title|designation)\b/i],
   [/\b(published|publication)\b/,/\b(published|publication)\b/i],
   [/\b(deadline|due)\b.*\bdate\b|\bwhen\b.*\bdue\b/,/\b(deadline|due date|due on|payment due)\b/i]]
  const field=fields.find(([pattern])=>pattern.test(q))
  if(!field||/\b(warranty|price|salary|phone|email|address)\b/.test(q))return
  const skip=new Set('the a an of for where what which how is does open opens close closes located location on it its date when budget their role publication published about also that due funding job title designation project depot please me tell show was who in at are position his her they and deadline payment invoice book document pdf approver this'.split(' '))
  const keys=t=>norm(t).split(' ').filter(w=>w.length>1&&!skip.has(w))
  let terms=keys(q)
  const inherited=follow&&prior?.type==='subject'&&!terms.length&&!/\b(publication|published|invoice|payment)\b/.test(q)
  if(inherited)terms=prior.terms
  if(!terms.length)return
  const possible=s.rows.filter(h=>field[1].test(h.text))
  let hits=possible.filter(h=>terms.every(w=>has(h.text,w)))
  if(!hits.length&&inherited){
   hits=possible.filter(h=>h.page===prior.page&&h.y>prior.y&&h.y-prior.y<.085&&
     /^(role|designation|position|job title|published|due date|deadline|opens|closes)\b/i.test(h.text.trim()))
   if(hits.length!==1)hits=[]
  }
  if(!hits.length)return inherited||possible.length?{missing:true}:undefined
  return {hits:hits.slice(0,5),summary:inherited?['Following up on '+prior.name]:[],
   focus:hits.length===1?{type:'subject',terms,name:inherited?prior.name:terms.join(' '),page:hits[0].page,y:hits[0].y}:null}
 }
 function subject(h){
  const name=h.text.match(/^(?:author|by|written by|signed by|approved by|prepared by|approver)\s*:?\s+(.{2,80})$/i)?.[1]
  if(!name)return null
  return {type:'subject',name,terms:norm(name).split(' '),page:h.page,y:h.y}
 }
 return {cells,lookup,subject}
})()
