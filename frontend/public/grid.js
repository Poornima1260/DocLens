'use strict'
// Long line intersections identify ruled scans. OCR sees a cleaned copy only.
function prepareGrid(canvas){
 const w=canvas.width,h=canvas.height
 if(w<400||h<300)return null
 const copy=document.createElement('canvas')
 copy.width=w;copy.height=h
 const ctx=copy.getContext('2d')
 ctx.drawImage(canvas,0,0)
 const img=ctx.getImageData(0,0,w,h),data=img.data
 const dark=new Uint8Array(w*h)
 for(let i=0;i<dark.length;i++)dark[i]=data[i*4+1]<145?1:0
 function boundaries(rows,cols,jump,step,length){
  const out=[]
  for(let i=0;i<rows;i++){
   let run=0
   for(let j=0;j<cols;j++){
    run=dark[i*jump+j*step]?run+1:0
    if(run>=length){
     if(i-(out.at(-1)??-10)>4)out.push(i)
     break
    }
   }
  }
  return out
 }
 const ys=boundaries(h,w,w,1,w*.32),xs=boundaries(w,h,1,w,h*.09)
 if(xs.length<3||ys.length<3||xs.length>32||ys.length>100)return null
 const crosses=ys.flatMap(y=>xs.map(x=>dark[y*w+x])).reduce((a,b)=>a+b,0)
 if(crosses<xs.length*ys.length*.6)return null
 for(let y=ys[0];y<=ys.at(-1);y++)for(let x=xs[0];x<=xs.at(-1);x++){
  const i=4*(y*w+x),tone=Math.max(0,Math.min(255,(data[i+1]-75)*3))
  data[i]=data[i+1]=data[i+2]=tone
 }
 ctx.putImageData(img,0,0)
 ctx.fillStyle='white'
 for(const x of xs)ctx.fillRect(x-2,ys[0]-2,5,ys.at(-1)-ys[0]+5)
 for(const y of ys)ctx.fillRect(xs[0]-2,y-2,xs.at(-1)-xs[0]+5,5)
 return {canvas:copy,xs,ys}
}
function gridRows(grid,blocks,page){
 const {xs,ys,canvas:{width:w,height:h}}=grid
 const groups=ys.slice(1).map(()=>xs.slice(1).map(()=>[]))
 for(const b of blocks)for(const p of b.paragraphs)for(const line of p.lines)for(const word of line.words||[]){
  const {x0,x1,y0,y1}=word.bbox
  const col=xs.findIndex(x=>x>(x0+x1)/2)-1,r=ys.findIndex(y=>y>(y0+y1)/2)-1
  if(groups[r]?.[col])groups[r][col].push(word.text)
 }
 return groups.map((g,r)=>{
  const cells=g.map((list,i)=>({text:list.join(' '),page,origin:'OCR grid',x:xs[i]/w,y:ys[r]/h,w:(xs[i+1]-xs[i])/w,h:(ys[r+1]-ys[r])/h})).filter(c=>c.text)
  return {cells,page,text:cells.map(c=>c.text).join(' '),origin:'OCR grid',x:xs[0]/w,y:ys[r]/h,w:(xs.at(-1)-xs[0])/w,h:(ys[r+1]-ys[r])/h}
 }).filter(r=>r.cells.length)
}
