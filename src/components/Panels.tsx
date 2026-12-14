import { useState, type FormEvent } from 'react'
import { Plus, Check, Download, RotateCcw, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { ornaments, type Fortune } from '../lib/fortune'
import { saveCard } from '../lib/save'

export function Spark() {
  return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden className="spark"><path d="M16 0C17.7 14 18 14.3 32 16C18 17.7 17.7 18 16 32C14.3 17.7 14 17.7 0 16C14 14.3 14.3 14 16 0Z"/></svg>
}
export function Heading({result=false}:{result?:boolean}) {
  return <h1 className="heading">
    <span className="year"><Spark/><em>2027</em><Spark/></span>
    <span className="heading-text">{result?'新年运势签':'圣诞盲盒扭蛋机'}<img src="/holly.png" alt=""/></span>
  </h1>
}
export function Primary({children,disabled,onClick}:{children:string; disabled?:boolean;onClick?:()=>void}) {
  return <button type={onClick?'button':'submit'} className="primary" disabled={disabled} onClick={onClick}>
    <Spark/>{children}<Spark/>
  </button>
}
const samples=['熬夜冠军','暴富失败','健身达人']
const placeholders=['关键词一','关键词二','关键词三']
type FormProps={
  words:string[]; setWords:(words:string[])=>void; error:string; onSubmit:()=>void; loaded:boolean
}
export function Keywords({words,setWords,error,onSubmit,loaded}:FormProps) {
  function toggle(label:string) {
    const index=words.findIndex(w=>w.trim()===label)
    const empty=words.findIndex(w=>!w.trim())
    if (index<0 && empty<0) return
    const next=[...words]
    next[index<0?empty:index]=index<0?label:''
    setWords(next)
  }
  function submit(e:FormEvent) {e.preventDefault();onSubmit()}
  return <>
    <Heading/>
    <form onSubmit={submit} className="glass input-panel">
      <h2 role="status" className={error?'warning':''}>{error||'输入 3 个关键词，回顾你的 2026'}</h2>
      <div className="fields">
        {placeholders.map((label,i)=><label key={i}>
          <i>0{i+1}</i>
          <input aria-label={label} placeholder={label} autoComplete="off" maxLength={12} value={words[i]}
            enterKeyHint={i<2?'next':'done'} onKeyDown={e=>{
              if(e.key==='Enter'&&!e.nativeEvent.isComposing&&i<2) {
                e.preventDefault()
                document.querySelectorAll('input')[i+1]?.focus()
              }
            }}
            onChange={e=>setWords(words.map((w,j)=>j===i?e.target.value:w))}/>
        </label>)}
      </div>
      <div className="tags">
        {samples.map(label=>{
          const checked=words.some(w=>w.trim()===label)
          return <button type="button" key={label} onClick={()=>toggle(label)} aria-pressed={checked}
            disabled={!checked && words.every(w=>w.trim())}>
            {checked?<Check/>:<Plus/>}{label}
          </button>
        })}
      </div>
      <Primary disabled={!loaded}>{loaded?'扭一下':'正在装入扭蛋'}</Primary>
    </form>
  </>
}
export function Result({item,prize,onReset}:{item:Fortune;prize:number;onReset:()=>void}) {
  const [status,setStatus]=useState('')
  async function save() {
    setStatus('正在保存')
    try {
      await saveCard(item,prize)
      setStatus('已生成图片')
    } catch {setStatus('重试保存')}
    window.setTimeout(()=>setStatus(''),2200)
  }
  return <>
    <Heading result/>
    <motion.section className="glass result" initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} aria-live="polite">
      <p className="prize-name"><Sparkles size={18}/>{ornaments[prize]}</p>
      <h2>{item.title}</h2>
      <p className="message">{item.message}</p>
      <div className="stats">
        <div>幸运关键词<strong>{item.lucky}</strong></div>
        <div>运势指数<strong>{item.score} / 100</strong></div>
      </div>
      <div className="actions">
        <button onClick={onReset}><RotateCcw/>再扭一次</button>
        <button className="primary" onClick={save} disabled={status==='正在保存'}><Download/>{status||'保存签文卡片'}</button>
      </div>
    </motion.section>
  </>
}
