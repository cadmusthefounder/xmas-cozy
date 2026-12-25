const sky = document.querySelector('#sky')
const tree = document.querySelector('#tree')
const fire = document.querySelector('#fire')
const cups = document.querySelector('#cups')
const card = document.querySelector('dialog')
let topping, time = 0, brightness = 0
const active = button => button.getAttribute('aria-pressed') === 'true'
for(const button of [sky,tree]){
  button.onclick = ()=>{
    button.setAttribute('aria-pressed',!active(button))
    draw(performance.now())
  }
}
fire.onclick = ()=> sound.click()
cups.onclick = ()=> card.showModal()
document.querySelector('#close').onclick = ()=> card.close()
card.onclick = event=>{
  const box = card.getBoundingClientRect()
  if(event.target !== card) return
  if(event.clientX<box.left || event.clientX>box.right ||
     event.clientY<box.top || event.clientY>box.bottom) card.close()
}
document.querySelectorAll('.choice').forEach((button,index)=>{
  button.onclick = ()=>{
    topping = index ? 'chocolate' : 'marshmallows'
    cups.setAttribute('aria-label','Change topping, currently '+topping)
    cups.classList.add('served')
    card.close()
    sky.setAttribute('aria-pressed',true)
    tree.setAttribute('aria-pressed',true)
    draw(performance.now())
  }
})

// A translucent curtain of light, sampled in vertical strips along the skyline.
function aurora(dt){
  time += dt
  const target = Number(active(sky))
  brightness += (target-brightness)*(playing ? 1-Math.exp(-dt*2) : 1)
  if(brightness<.002) return
  const tall = portrait.matches
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  const rays = ctx.createLinearGradient(0,-1,0,.15)
  rays.addColorStop(0,'#8f60ff00')
  rays.addColorStop(.35,'#a699ff42')
  rays.addColorStop(.78,'#39efb897')
  rays.addColorStop(.94,'#8affcaef')
  rays.addColorStop(1,'#4cffad00')
  ctx.fillStyle = rays
  const start = tall ? 226 : 504
  for(let x=start;x<canvas.width;x+=2){
    if(tall ? Math.abs(x-448)<2 : Math.abs(x-917)<2) continue
    const u = (x-start)/(canvas.width-start)
    const wave = Math.sin(u*8+time*.32)+.32*Math.sin(u*18-time*.51)
    const y = tall ? 500+Math.max(0,innerWidth/innerHeight-.57)*450-125*u+wave*85 : 277-175*u+wave*41
    const h = (tall ? 325 : 168)*(1+.052*Math.sin(x*.32)+.03*Math.cos(x*2))
    ctx.setTransform(1,0,0,h,x,y)
    ctx.globalAlpha = brightness*(.44+.14*Math.sin(14*u+time*.6)+.07*Math.sin(x*1.7))
    ctx.fillRect(0,-1,2,1.16)
  }
  ctx.restore()
}
function details(){
  const tall = portrait.matches
  ctx.save()
  if(active(tree)){
    ctx.globalCompositeOperation = 'lighter'
    const points = tall ? [[166,654],[172,677],[148,689],[175,711],[116,746],[211,737],[175,753],[153,790],[110,800],[218,797],[143,862],[230,857],[202,913],[269,938],[239,984],[274,1042],[224,1114],[280,1168],[204,1193]] :
      [[442,85],[423,139],[463,165],[414,195],[476,232],[399,259],[348,281],[458,308],[382,333],[471,363],[344,372],[441,392],[511,403],[396,445],[473,477],[366,501],[435,528],[490,565],[382,595],[448,625],[540,601]]
    points.forEach(([x,y],i)=>{
      const power = .5+.5*Math.sin(time*3+i*4+y*.015)
      ctx.globalAlpha = .25+.75*power
      const r = 14+power*23
      const halo = ctx.createRadialGradient(x,y,0,x,y,r)
      halo.addColorStop(0,'#ffffde')
      halo.addColorStop(.13,'#ffb453ad')
      halo.addColorStop(1,'#ff941200')
      ctx.fillStyle = halo
      ctx.fillRect(x-r,y-r,2*r,2*r)
      if(power < .9) return
      ctx.fillStyle = "#ffe6a4"
      ctx.fillRect(x-1,y-r*.53,2,r*1.06)
      ctx.fillRect(x-r*.33,y-1,r*.66,2)
    })
  }
  ctx.restore()
  if(!topping) return
  ctx.save()
  ctx.translate(...(tall ? [491,1331] : [831,690]))
  const white = topping==='marshmallows'
  ctx.shadowColor = '#421703'
  ctx.shadowBlur = 3
  for(const [x,y,a] of [[-16,0,.3],[1,-5,-.1],[16,0,-.4],[-4,3,.2]]){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(a)
    const shade = ctx.createLinearGradient(-6,-10,4,5)
    shade.addColorStop(0,white?'#fff9e7':'#af6441')
    shade.addColorStop(1,white?'#c48a61':'#310e05')
    ctx.fillStyle = shade
    ctx.beginPath()
    ctx.roundRect(-7,-10,14,14,white?5:1)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
