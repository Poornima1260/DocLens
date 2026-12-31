const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage()
 try{
 await p.goto(process.argv[2])
 await p.setInputFiles('#file',['Cobalt has a budget of 720 euros.','Cobalt now has a budget of 980 euros.','Plum has a budget of 320 euros.'].map((text,i)=>({name:'record'+i+'.txt',mimeType:'text/plain',buffer:Buffer.from(text)})))
 await p.waitForFunction(()=>document.querySelector('#progress').textContent.includes('Local session'))
 await p.fill('#q','Compare Cobalt budget');await p.press('#q','Enter')
 const answer=await p.innerText('#result')
 const line=answer.split('\n').find(l=>l.includes('Different entries'))
 assert(line&&line.includes('720')&&line.includes('980')&&!answer.includes('320'),answer)
 console.log(line)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
