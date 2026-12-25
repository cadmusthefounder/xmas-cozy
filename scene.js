const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const room = document.querySelector('#room')
const motion = document.querySelector('#motion')
const sound = document.querySelector('#sound')
const portrait = matchMedia('(max-aspect-ratio:1/1)')
const flakes = Array.from({length:850}, () => ({
  x:Math.random(), y:Math.random(), depth:Math.random() ** 3, phase:Math.random()*6.28
}))
let glass, lights, last, frame
let playing = !matchMedia('(prefers-reduced-motion:reduce)').matches
function resize(){
  const tall = portrait.matches
  canvas.width = tall ? 898 : 1672
  canvas.height = tall ? 1751 : 941
  const scale = Math.max(innerWidth/canvas.width,innerHeight/canvas.height)
  const width = scale*canvas.width, height = scale*canvas.height
  Object.assign(room.style,{
    width:width+'px',height:height+'px',
    left:(innerWidth-width)*.14+'px',top:(innerHeight-height)*(tall ? .76 : .55)+'px'
  })
  glass = new Path2D(tall ?
    'M227 256L898 98V1085L792 1085L761 1182L675 1183L662 1237L358 1227L386 1155L369 1072L338 1029L360 977L328 934L343 866L306 817L295 775L277 686L251 635L236 554H227Z' :
    'M504 143L1672 0V479L1570 479L1470 512L1373 508L1341 592L1235 596L1222 675L611 651L658 584L649 491L596 474L638 413L622 339L575 313L570 247L553 173H504Z')
  lights = tall ? [[104,1092,155],[324,1375,62],[279,1413,50],[160,706,27],[242,970,28]] :
    [[187,526,188],[640,730,70],[597,759,48],[410,177,27],[479,560,32]]
  draw(performance.now())
}
function draw(now){
  const dt = playing ? Math.min(.06,(now-last)/1000 || 0) : 0
  last = now
  const {width,height} = canvas
  ctx.clearRect(0,0,width,height)
  petals()
  ctx.save()
  ctx.clip(glass)
  aurora(dt)
  ctx.fillStyle = '#eff8ff'
  for(const f of flakes){
    const d = f.depth
    f.y = (f.y + dt*(22+68*d)/height)%1
    f.x = (f.x + dt*(9+14*d+14*Math.sin(now*.0009+f.phase))/width)%1
    ctx.globalAlpha = .28+.38*d
    ctx.beginPath()
    ctx.arc(f.x*width,f.y*height,.8+2*d,0,Math.PI*2)
    ctx.fill()
  }
  ctx.restore()
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  if(active(fire)) lights[0][2] = 230; else lights[0][2] = portrait.matches ? 155 : 188
  lights.forEach(([x,y,r],i)=>{
    const t = now*.001+i*4
    ctx.globalAlpha = .24+.09*Math.sin(t*9)+.06*Math.sin(t*17)+.05*Math.sin(t*23)
    const glow = ctx.createRadialGradient(x,y,0,x,y,r)
    glow.addColorStop(0,'#ff9a34')
    glow.addColorStop(1,'#ff690000')
    ctx.fillStyle = glow
    ctx.fillRect(x-r,y-r,r*2,r*2)
  })
  ctx.restore()
  details()
}

function loop(now){
  if(now-last>=32) draw(now)
  frame = requestAnimationFrame(loop)
}
function sync(){
  cancelAnimationFrame(frame)
  motion.setAttribute('aria-pressed',playing)
  if(playing && !document.hidden) frame = requestAnimationFrame(loop)
}
motion.onclick = ()=>{ playing = !playing; sync() }
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',sync)
resize()
sync()

// A low bed of filtered noise with short, irregular wood pops.
function fireplace(){
  const audio = new AudioContext()
  const rate = audio.sampleRate
  const buffer = audio.createBuffer(1,rate*18,rate)
  const samples = buffer.getChannelData(0)
  let low = 0, pop = 0
  for(let i=0;i<samples.length;i++){
    const noise = Math.random()*2-1
    low = low*.985+noise*.015
    if(Math.random()<8/rate) pop = .18*Math.random()**2
    samples[i] = low*.68+noise*(.004+pop)
    pop *= .996
  }
  const source = audio.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.connect(audio.destination)
  source.start()
  return audio
}
let audio
sound.onclick = async ()=>{
  audio ??= fireplace()
  const enabled = sound.getAttribute('aria-pressed')==='false'
  sound.setAttribute('aria-pressed',enabled)
  fire.setAttribute('aria-pressed',enabled)
  draw(performance.now())
  try {
    if(enabled) await audio.resume()
    else await audio.suspend()
  } catch {
    for(const control of [sound,fire]) control.setAttribute('aria-pressed',audio.state==='running')
  }
}

function petals(){
  const positions = portrait.matches
    ? [[353,1441,.4,1],[395,1454,-.6,.72],[545,1399,-.4,.88],[249,1461,-.2,.8]]
    : [[682,783,.35,1],[720,795,-.7,.72],[894,754,-.4,.9],[572,816,-.3,.8]]
  for(const [x,y,angle,size] of positions){
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(size,size*.53)
    ctx.rotate(angle)
    const red = ctx.createLinearGradient(-16,-8,10,12)
    red.addColorStop(0,'#ff7552')
    red.addColorStop(.28,'#ce2827')
    red.addColorStop(.77,'#780b15')
    red.addColorStop(1,'#40090a')
    ctx.fillStyle = red
    ctx.shadowColor = '#2b0904dd'
    ctx.shadowBlur = 3
    ctx.shadowOffsetY = 3
    ctx.fill(new Path2D('M15 4 Q0 16 -12 9 Q-19 4 -14 -4 C-12 -17 -1 -15 5 -8 Z'))
    ctx.restore()
  }
}
