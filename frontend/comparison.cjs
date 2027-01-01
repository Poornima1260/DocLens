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
 const coverage=await p.evaluate(()=>{
  const panel=document.createElement('div')
  const hits=[1,2,3].map(section=>({section,page:section}))
  const draft={id:1,stage:'Opening',text:'One finding',quote:'Original evidence'}
  const last={...draft,id:3,stage:'Closing'}
  const render=claims=>{GeminiReview.render(panel,claims,hits,()=>{},1);return panel.textContent}
  return [render([draft,{...last,excerpt:true}]),render([draft,last])]
 })
 assert(coverage[0].includes('1 of 3')&&coverage[0].includes('Check the ending'))
 assert(coverage[1].includes('2 of 3')&&!coverage[1].includes('Check the ending'))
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
 await p.reload()
 const report=['The North committee proposed a new ferry in March.',
  'The North committee did not approve the ferry because the pier was unsafe.',
  'In July, the council instead funded two buses.']
 await p.setInputFiles('#file',{name:'Transport.txt',mimeType:'text/plain',buffer:Buffer.from(report.join(' '))})
 await p.waitForSelector('.reading-guide')
 assert.deepEqual(await p.locator('.reading-guide p').allTextContents(),report)
 const context=p.locator('.reading-guide button[aria-expanded]').last()
 await context.click()
 assert.equal(await p.locator('.reading-guide p').last().textContent(),report.slice(1).join(' '))
 await context.click()
 assert.equal(await p.locator('.reading-guide p').last().textContent(),report[2])
 await p.reload()
 const journal=Array.from({length:306},(_,i)=>'The station recorded routine observation number '+i+'.')
 journal[152]='The crew discovered a fracture in the east support.'
 journal[183]='The board reversed its decision to reopen the bridge.'
 await p.setInputFiles('#file',{name:'Bridge.txt',mimeType:'text/plain',buffer:Buffer.from(journal.join('\n'))})
 await p.waitForSelector('.reading-guide')
 const guide=await p.locator('.reading-guide p').allTextContents()
 assert(guide.includes(journal[152])&&guide.includes(journal[183]))
 assert.deepEqual(await p.locator('.reading-guide b').allTextContents(),['Opening','Middle','Closing'])
 await p.reload()
 const log=['The council approved a temporary rail crossing.',
  'The inspector discovered a crack in the western rail.',
  'The council did not permit trains to use the crossing.',
  'The repair team replaced the damaged western rail.',
  'The inspector confirmed that the new rail passed inspection.',
  'The council reopened the crossing for passenger trains.']
 const volume=log.map((sentence,i)=>'Chapter '+(i+1)+'\n'+sentence).join('\n')
 await p.setInputFiles('#file',{name:'Rail.txt',mimeType:'text/plain',buffer:Buffer.from(volume)})
 await p.waitForSelector('#result details details',{state:'attached'})
 const chaptersText=await p.locator('#result details details p').allTextContents()
 assert.deepEqual(chaptersText,log)
 await p.reload()
 await p.setInputFiles('#file',{name:'Route.txt',mimeType:'text/plain',buffer:Buffer.from(
  'The route along the lakeshore was temporarily closed\nbecause the retaining wall collapsed.')})
 await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Local session'))
 await p.fill('#q','Why was the lakeshore route closed?')
 await p.press('#q','Enter')
 await p.waitForFunction(()=>document.querySelector('#result').textContent.includes('because the retaining wall collapsed'))
 assert((await p.innerText('#result')).includes('closed because'))
 if(process.env.DOCLENS_BOOK){
  await p.reload()
  await p.setInputFiles('#file',process.env.DOCLENS_BOOK)
  await p.waitForSelector('#result details',{timeout:90000})
  const chapters=p.locator('#result details details')
  console.log('Detected sections',await chapters.count())
  assert.equal(await chapters.count(),61)
  const selected=await p.locator('.reading-guide p').allTextContents()
  const pages=await p.locator('.reading-guide button:not([aria-expanded])').allTextContents()
  assert.equal(selected.length,8)
  assert(pages.at(-1).includes('LXI.'))
  const cites=selected.map((text,i)=>[Number(pages[i].split(' ').at(-1)),text])
  assert((await p.innerText('#result')).includes('61 of 61 sections'))
  assert.equal(cites.filter(([n])=>n>=125&&n<=247).length,4)
  assert(cites.some(([n,t])=>n===185&&t.includes('offer of marriage')))
  assert(cites.some(([n,t])=>n===197&&t.includes('prejudiced')))
  if(process.env.DOCLENS_CHECK){
   await p.evaluate(()=>{globalThis.offerGemini=(_s,_q,hits)=>{globalThis.reviewRows=hits}})
   await p.click('#outline')
   await p.waitForFunction(()=>globalThis.reviewRows?.length)
   const pool=await p.evaluate(()=>globalThis.reviewRows)
   assert.equal(pool.length,160)
   assert.equal(new Set(pool.map(r=>r.section)).size,61)
   const payload=await p.evaluate(()=>GeminiReview.prepare('Overview',globalThis.reviewRows,false))
   assert.deepEqual(payload.sources,pool.map(r=>'Section '+r.section+' — '+r.text))
   require('node:fs').writeFileSync(process.env.DOCLENS_CHECK+'.pool',JSON.stringify(pool))
  }
  if(process.env.DOCLENS_CHECK)require('node:fs').writeFileSync(process.env.DOCLENS_CHECK,JSON.stringify(cites))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
