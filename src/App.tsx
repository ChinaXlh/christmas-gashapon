import { lazy, Suspense, useCallback, useEffect, useRef, useState, Component, type ReactNode } from 'react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Gift, Hand, Volume2, VolumeX, X } from 'lucide-react'
import { Keywords, Result, Heading, Primary } from './components/Panels'
import { getFortune, type Fortune, type Phase } from './lib/fortune'
import { chime, soundOn } from './lib/audio'

const Stage=lazy(()=>import('./scene/Stage'))
class SceneBoundary extends Component<{children: ReactNode},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    return this.state.failed?<div className="load-error">3D 场景加载失败，请启用 WebGL 2 后<button onClick={()=>location.reload()}>重新加载</button></div>:this.props.children
  }
}

export default function App() {
  const [loaded,load]=useState(false)
  const [phase,setPhase]=useState<Phase>('input')
  const [words,setWords]=useState(['','',''])
  const [round,setRound]=useState(0)
  const [prize,setPrize]=useState(0)
  const [item,setItem]=useState<Fortune>()
  const [error,setError]=useState('')
  const [audio,toggleAudio]=useState(true)
  const dialog=useRef<HTMLDialogElement>(null)
  const reduced=!!useReducedMotion()
  const onReady=useCallback(()=>load(true),[])
  const onStop=useCallback(()=>setPhase('ready'),[])
  const turn=useCallback(()=>{
    if (!loaded || phase!=='input') return
    const keys=words.map(w=>w.trim())
    const i=keys.indexOf('')
    if(i!==-1) {
      setError('还差 '+keys.filter(w=>!w).length+' 个关键词，写下你的 2026')
      document.querySelectorAll('input')[i]?.focus()
      return
    }
    soundOn(audio)
    const next=Math.floor(Math.random()*4)
    setPrize(next)
    setPhase('spin')
    void getFortune(keys,next).then(setItem)
  },[audio,loaded,phase,words])
  const open=useCallback(()=>{
    if(phase!=='ready') return
    chime()
    setPhase('open')
  },[phase])
  useEffect(()=>{
    if(phase==='spin'||phase==='reset'){
      const t=setTimeout(()=>setPhase(phase==='spin'?'roll':'input'),phase==='spin'?1500:810)
      return ()=>clearTimeout(t)
    }
    if(phase==='open' && item) {
      const t=setTimeout(()=>setPhase('result'),690)
      return ()=>clearTimeout(t)
    }
  },[phase,item])
  const reset=()=>{
    setRound(n=>n+1)
    setPhase('reset')
    setError('')
    setWords(['','',''])
    setItem(undefined)
  }
  return <MotionConfig reducedMotion="user">
    <main className={'app phase-'+phase}>
      <header className="flex items-center justify-between">
        <div className="brand flex items-center"><Gift strokeWidth={1.3}/>Christmas Gashapon</div>
        <div className="tools flex">
          <button aria-label={audio?'关闭音效':'开启音效'} aria-pressed={audio} onClick={()=>{soundOn(!audio);toggleAudio(!audio)}}>
            {audio?<Volume2/>:<VolumeX/>}
          </button>
          <button aria-label="玩法说明" onClick={()=>dialog.current?.showModal()}>?</button>
        </div>
      </header>
      <div className="stage">
        {loaded && <div className="shadow-base"/>}
        <SceneBoundary><Suspense fallback={null}>
          <Stage {...{phase,prize,round,reduced,onReady,onStop,onTurn:turn,onOpen:open}}/>
        </Suspense></SceneBoundary>
        {loaded && phase==='input' && <div className="drag-hint">
          <div className="flex items-center justify-center"><ArrowLeft/><Hand/><ArrowRight/></div>拖动旋转查看
        </div>}
      </div>
      <div className="side">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={phase==='input'?'form':phase==='result'?'fortune':'drawing'}
            initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.24}}>
            {phase==='input'?<Keywords {...{loaded,words,error,onSubmit:turn}} setWords={w=>{setWords(w);setError('')}}/>:
              phase==='result' && item?<Result {...{item,prize,onReset:reset}}/>:
              <div className="drawing" aria-live="polite">
                <Heading result={phase==='open'}/>
                {phase==='ready'?<Primary onClick={open}>打开胶囊</Primary>:
                  <p>{phase==='open'?'正在展开你的新年签…':phase==='reset'?'正在装入扭蛋…':'好运正在滚来…'}</p>}
              </div>}
          </motion.div>
        </AnimatePresence>
      </div>
      <dialog className="glass help" ref={dialog} onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}>
        <button aria-label="关闭说明" onClick={()=>dialog.current?.close()}><X/></button>
        <h2>玩法说明</h2>
        <ol className="list-decimal pl-6 space-y-3">
          <li>写下代表你 2026 年的 3 个关键词，也可以点选快捷标签。</li>
          <li>拖动查看扭蛋机。点击金色旋钮或「扭一下」，等胶囊滚出来。</li>
          <li>点开胶囊，收下圣诞挂件和 2027 新年运势签。可以保存图片或再扭一次。</li>
        </ol>
        <p>签文仅供娱乐。{__HAS_AI__?'关键词将发送给配置的 AI 服务，服务不可用时自动在本地生成。':'当前在浏览器本地生成签文。'}</p>
      </dialog>
    </main>
  </MotionConfig>
}
declare const __HAS_AI__: boolean
