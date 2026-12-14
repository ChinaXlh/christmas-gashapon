import { ornaments, type Fortune } from './fortune'

export async function saveCard(item:Fortune,prize:number) {
  await document.fonts.ready
  const source=document.querySelector('.stage canvas')
  if(!(source instanceof HTMLCanvasElement)) throw new Error('Missing ornament')
  const canvas=document.createElement('canvas')
  canvas.width=1080
  canvas.height=1500
  const ctx=canvas.getContext('2d')!
  const fill=ctx.createRadialGradient(540,383,20,540,535,960)
  fill.addColorStop(0,'#20654d')
  fill.addColorStop(1,'#031d17')
  ctx.fillStyle=fill
  ctx.fillRect(0,0,1080,1500)
  ctx.strokeStyle='#eac276'
  for(const x of [32,46]){
    ctx.lineWidth=x===32?4:1
    ctx.beginPath()
    ctx.roundRect(x,x,1080-2*x,1500-2*x,52)
    ctx.stroke()
  }
  ctx.textAlign='center'
  function text(label:string,y:number,size:number,color='#ffedc2',x=540,max=914){
    ctx.fillStyle=color
    ctx.font='700 '+size+'px "Noto Serif SC",serif'
    ctx.fillText(label,x,y,max)
  }
  const gold='#ffcd72'
  text('2027  ·  新年运势签',151,61,gold)
  const mobile=matchMedia('(max-width: 1024px) and (orientation: portrait)').matches
  const side=Math.min(source.height,source.width*(mobile?1:.54))
  ctx.drawImage(source,source.width*(mobile?.5:.273)-side/2,(source.height-side)/2,side,side,300,166,480,480)
  text(ornaments[prize],682,36)
  text(item.title,800,84,gold)
  const lines:string[]=[]
  let line=''
  ctx.font='700 36px "Noto Serif SC",serif'
  for (const letter of item.message) {
    if(ctx.measureText(line+letter).width>842 && !/^[，。、？！：）」]/.test(letter)){lines.push(line);line=''}
    line+=letter
  }
  lines.push(line)
  lines.forEach((row,i)=>text(row,1012+(i-(lines.length-1)/2)*59,36))
  text('幸运关键词',1245,33,'#ffedc2',320)
  text('运势指数',1245,33,'#ffedc2',760)
  text(item.lucky,1323,55,gold,320,390)
  text(item.score+' / 100',1323,55,gold,760)
  text('Christmas Gashapon',1416,30)
  const a=document.createElement('a')
  a.download='2027-新年运势签.png'
  a.href=canvas.toDataURL('image/png')
  a.click()
}
