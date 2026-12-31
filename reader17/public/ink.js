'use strict'
// Inspect connected strokes, not labels or signer identities.
function inkRegions(canvas,page,rows){
 const w=canvas.width,h=canvas.height
 if(!w||!h)return []
 const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data
 const mask=new Uint8Array(w*h)
 for(let i=0;i<mask.length;i++){
  const k=i*4
  const blue=pixels[k+2]-pixels[k]>65&&pixels[k+2]-pixels[k+1]>32
  mask[i]=pixels[k+3]>90&&(blue||pixels[k]*.28+pixels[k+1]*.56+pixels[k+2]*.16<180)?1:0
 }
 // Exclude digital text and remove long printed rules before grouping.
 for(const line of rows){
  if(line.page!==page||line.origin!=='Page text')continue
  for(const box of line.cells||[line]){
   const l=Math.max(0,Math.floor(box.x*w)-1),r=Math.min(w,Math.ceil((box.x+box.w)*w)+1)
   if(l>=r)continue
   for(let y=Math.max(0,Math.floor(box.y*h));y<Math.min(h,(box.y+box.h)*h);y++)mask.fill(0,y*w+l,y*w+r)
  }
 }
 for(let y=0;y<h;y++){
  let start=0
  for(let x=0;x<=w;x++)if(x===w||!mask[y*w+x]){
   if(x-start>w*.11)mask.fill(0,y*w+start,y*w+x)
   start=x+1
  }
 }
 const stack=new Int32Array(mask.length),regions=[]
 for(let i=0;i<mask.length;i++){
  if(!mask[i])continue
  let n=1,l=w,t=h,r=0,b=0,ink=0
  stack[0]=i;mask[i]=0
  while(n){
   const k=stack[--n],y=Math.floor(k/w),x=k-y*w
   ink++;l=Math.min(x,l);r=Math.max(x,r);t=Math.min(t,y);b=Math.max(b,y)
   for(let v=Math.max(0,y-1);v<=Math.min(h-1,y+1);v++){
    for(let u=Math.max(0,x-1);u<=Math.min(w-1,x+1);u++){
     const p=v*w+u
     if(mask[p]){stack[n++]=p;mask[p]=0}
    }
   }
  }
  const dx=r-l+1,dy=b-t+1,density=ink/(dx*dy)
  if(dx<w*.055||dy<h*.012||dy>h*.21||dx>w*.69||dx/dy<1.3||dx/dy>11||density>.42||density<.018)continue
  // Several changes of vertical direction help reject underlines and straight borders.
  let turns=0,last=null,sign=0
  for(let j=0;j<18;j++){
   let sum=0,count=0
   const x=Math.floor(l+(j+.5)*dx/18)
   for(let y=t;y<=b;y++){
    const p=4*(y*w+x)
    if(pixels[p]+pixels[p+1]+pixels[p+2]<530||(pixels[p+2]-pixels[p]>65&&pixels[p+2]-pixels[p+1]>32)){sum+=y;count++}
   }
   if(!count)continue
   const mid=sum/count
   if(last===null){last=mid;continue}
   if(Math.abs(mid-last)<dy*.075)continue
   const d=Math.sign(mid-last)
   if(sign&&sign!==d)turns++
   sign=d;last=mid
  }
  if(turns<3)continue
  const x=Math.max(0,l/w-.01),y=Math.max(0,t/h-.009)
  const nearby=rows.some(a=>a.page===page&&/signature|signed by|sign here/i.test(a.text)&&Math.abs(a.y-y)<.13)
  regions.push({page,x,y,w:Math.min(1-x,dx/w+.02),h:Math.min(1-y,dy/h+.018),
    text:nearby?'Possible handwritten mark near a signature label':'Possible handwritten mark',
    origin:'Visual candidate',weight:turns+(nearby?10:0)})
 }
 return regions.sort((a,b)=>b.weight-a.weight).slice(0,4)
}
