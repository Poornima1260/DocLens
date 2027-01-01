const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage()
 try{
 await p.goto(process.argv[2])
 await p.setInputFiles('#file',['Cobalt has a budget of 720 euros.','Cobalt now has a budget of 980 euros.','Plum has a budget of 320 euros.'].map((text,i)=>({name:'record'+i+'.txt',mimeType:'text/plain',buffer:Buffer.from(text)})))
 await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Local session'))
 await p.fill('#q','Compare Cobalt budget');await p.press('#q','Enter')
 await p.waitForFunction(()=>document.querySelector('#result').textContent.includes('Different entries'))
 const answer=await p.innerText('#result')
 const line=answer.split('\n').find(l=>l.includes('Different entries'))
 assert(line&&line.includes('720')&&line.includes('980')&&!answer.includes('320'),answer)
 assert(answer.includes('Comparison is incomplete'),answer)
 const web=await p.evaluate(()=>Remote.plain('<article><table><tr><td>East</td><td>42</td></tr></table><img alt="Northbound route"><script>bad()</script></article>'))
 assert(web.includes('East | 42')&&web.includes('Northbound route')&&!web.includes('bad()'),web)
 const table=await p.evaluate(()=>{
  const rows=[['Region','2024','2025'],['Dover','34','52']].map((values,i)=>({
    page:1,y:i*.05,cells:values.map((text,j)=>({text,x:j*.2,page:1,origin:'OCR grid'}))}))
  const s={rows,chat:[]}
  Evidence.lookup(s,'Dover 2025')
  return s.table.map(h=>[h.column,h.value.text])
 })
 assert.deepEqual(table,[['2024','34'],['2025','52']])
 console.log(line)
 if(process.env.DOCLENS_BOOK){
  await p.reload()
  await p.setInputFiles('#file',process.env.DOCLENS_BOOK)
  await p.waitForSelector('#result details',{timeout:90000})
  const chapters=p.locator('#result details details')
  console.log('Detected sections',await chapters.count())
  assert.equal(await chapters.count(),61)
  console.log(await chapters.nth(33).locator('p').allTextContents())
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
