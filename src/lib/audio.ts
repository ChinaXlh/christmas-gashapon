let ctx:AudioContext | undefined
let bus:GainNode
let enabled = true

export function soundOn(value:boolean) {
  enabled = value
  if (!window.AudioContext) return
  try {
    if (!ctx) {
      ctx = new AudioContext()
      bus = ctx.createGain()
      bus.connect(ctx.destination)
    }
    bus.gain.value = value ? 0.42 : 0
    if (value) void ctx.resume().catch(()=>{})
  } catch { /* Some browsers disable playback. */ }
}

function tone(hz:number, duration:number, gain:number, delay=0, end=hz, type:OscillatorType='sine') {
  if (!enabled || !ctx) return
  const start = ctx.currentTime + delay
  const osc = ctx.createOscillator(), amp = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(hz,start)
  osc.frequency.exponentialRampToValueAtTime(end,start + duration)
  amp.gain.setValueAtTime(0,start)
  amp.gain.linearRampToValueAtTime(gain,start+.003)
  amp.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(amp).connect(bus)
  osc.start(start)
  osc.stop(start+duration+.01)
}
export function clickSound() { tone(1350,.065,.25,0,480,'triangle'); tone(2900,.036,.09) }
export function dropSound() { tone(370,.16,.48,0,72); tone(610,.12,.19,.142,150,'triangle') }
export function chime() {
  ;[659,830,988,1318,1661].forEach((f,i)=>{
    tone(f,1.45,.19,i*.092)
    tone(f*2.002,.65,.035,i*.092)
  })
}
