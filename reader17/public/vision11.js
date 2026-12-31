'use strict'
// Conservative image observations. Never translate pixel measurements to unlabeled axis values.
const PageVision=(()=>{
 function color(r,g,b){
  const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min
  if(d<52||max<75)return ''
  const hue=(360+60*(r===max?(g-b)/d:g===max?2+(b-r)/d:4+(r-g)/d))%360
  return hue<15||hue>=345?'red':hue<42?'orange':hue<70?'yellow':hue<160?'green':hue<190?'teal':hue<252?'blue':hue<295?'purple':'pink'
 }
 function inspect(canvas,page,rows){
  const w=canvas.width,h=canvas.height
  if(!w||!h)return []
  const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data
  const mask=new Uint8Array(w*h),names=['','red','orange','yellow','green','teal','blue','purple','pink']
  for(let i=0;i<w*h;i++)mask[i]=names.indexOf(color(pixels[4*i],pixels[4*i+1],pixels[4*i+2]))
  const todo=new Int32Array(w*h),shapes=[]
  for(let i=0;i<mask.length;i++){
   const id=mask[i]
   if(!id)continue
   let n=1,count=0,l=w,r=0,t=h,b=0
   todo[0]=i;mask[i]=0
   while(n){
    const idx=todo[--n],x=idx%w,y=Math.floor(idx/w)
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);count++
    for(const j of [x?idx-1:-1,x+1<w?idx+1:-1,idx-w,idx+w])if(mask[j]===id){todo[n++]=j;mask[j]=0}
   }
   const width=r-l+1,height=b-t+1,fill=count/(width*height),ratio=width/height
   if(count<w*h*.0009||width<10||height<10||fill<.7||count>w*h*.75)continue
   const round=ratio>.88&&ratio<1.14&&fill>.73&&fill<.83
   if(!round&&fill<.92)continue
   const name=names[id],kind=round?'circle':ratio>.92&&ratio<1.08?'square':'rectangle'
   shapes.push({page,origin:'Pixel estimate',x:l/w,y:t/h,w:width/w,h:height/h,
     text:name+' '+kind+' · '+(t<h/3?'upper':t<h*2/3?'middle':'lower')+' '+(l<w/3?'left':l<w*2/3?'center':'right'),
     name,kind,l,t,b,width,height,count})
  }
  shapes.sort((a,b)=>b.count-a.count)
  const boxes=shapes.slice(0,30).filter(s=>s.kind!=='circle')
  const text=rows.filter(r=>r.page===page)
  for(const horizontal of [false,true]){
   const edge=horizontal?'l':'b',thickness=horizontal?'height':'width',size=horizontal?'width':'height',pos=horizontal?'t':'l'
   const groups=boxes.map(a=>boxes.filter(b=>Math.abs(a[edge]-b[edge])<6&&Math.abs(a[thickness]-b[thickness])<=Math.max(4,a[thickness]*.1)))
   const group=groups.sort((a,b)=>b.length-a.length)[0]
   if(!group||group.length<2||group.length>16)continue
   group.sort((a,b)=>a[pos]-b[pos])
   const max=Math.max(...group.map(s=>s[size]))
   if(group.every(s=>s[size]>max*.96))continue
   for(let i=0;i<group.length;i++){
    const s=group[i]
    const adjacent=text.flatMap(r=>r.cells?.length?r.cells:[r]).filter(r=>{
     if(horizontal)return Math.abs((r.y+r.h/2)-(s.y+s.h/2))<s.h*.65&&r.x+r.w<=s.x+.005&&s.x-r.x-r.w<.12
     return Math.abs(r.x+r.w/2-(s.x+s.w/2))<s.w*.8&&r.y>=s.y+s.h-.005&&r.y-s.y-s.h<.042
    })
    const label=adjacent.length===1?' near “'+adjacent[0].text.slice(0,45)+'”':''
    s.text=s.name+' bar '+(i+1)+label+' · '+Math.round(s[size]/max*100)+'% of longest'+(s[size]===max?' (longest)':'')
    s.origin=horizontal?'Possible horizontal chart':'Possible vertical chart'
   }
   return group
  }
  return shapes.slice(0,6)
 }
 return {inspect}
})()
