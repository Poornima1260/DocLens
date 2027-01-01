const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'}),p=await browser.newPage()
 p.setDefaultTimeout(15000)
 const batches=[]
 p.on('request',r=>{if(r.url().endsWith('/embed'))batches.push(r.postDataJSON().rows.length)})
 p.on('pageerror',e=>console.error(e.message))
 const open=async file=>{
  await p.goto('http://127.0.0.1:8744/')
  await p.setInputFiles('#file',process.argv[2]+'/'+file)
  if(file.endsWith('.pdf'))await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Local session'))
 }
 const ask=async q=>{
  await p.fill('#q',q);await p.press('#q','Enter')
  await p.getByText('Review for Gemini',{exact:false}).first().waitFor()
  return p.innerText('#result')
 }
 try{
  await open('rail.pdf')
  let result=await ask('When does the final railway service depart?')
  console.log(result.slice(0,240),batches)
  assert(result.includes('Page 104')&&result.includes('22:47'))
  assert.equal(batches.reduce((a,b)=>a+b),212)
  await p.getByText('Review for Gemini',{exact:false}).first().click()
  await p.locator('dialog[open] input').check()
  await p.getByText('Send once',{exact:true}).click()
  await p.getByText('Source excerpts',{exact:false}).first().waitFor()
  const draft=await p.innerText('#result')
  assert(draft.includes('22:47')&&!draft.includes('23:59')&&!draft.includes('service departs at'))
  assert(!Array.from({length:96},(_,i)=>1+Math.round(i*210/95)).includes(104))
  const count=batches.length
  await ask('Which platform does the last train leave from?')
  assert.deepEqual(batches.slice(count),[1])
  await open('museum.png')
  await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Check OCR'))
  assert((await ask('How much does museum entry cost?')).includes('37'))
  console.log('OCR passed')
  await p.reload()
  await p.route('https://example.org/harbor',route=>route.fulfill({contentType:'text/html',headers:{'access-control-allow-origin':'*'},body:'<article>Harbor office hours. The pier closes at 18:35 on Fridays.</article><script>wrong 23:59</script>'}))
  await p.click('#byURL');await p.fill('#urlInput','https://example.org/harbor');await p.click('#importURL')
  await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Local session'))
  result=await ask('When does the pier close?')
  assert(result.includes('18:35')&&!result.includes('23:59'))
  console.log('HTML passed')
  if(process.env.DOCLENS_LIVE_LINK){
   await p.reload()
   await p.click('#byURL')
   await p.fill('#urlInput','https://raw.githubusercontent.com/python/cpython/main/README.rst')
   await p.click('#importURL')
   await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Local session'))
   result=await ask('Where is the Python documentation available?')
   assert(result.includes('docs.python.org'),result.slice(0,300))
   console.log('Live link passed')
  }
 }finally{console.log((await p.innerText('#result')).slice(0,390),batches,await p.innerText('#progress'),await p.textContent('#urlStatus'));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
