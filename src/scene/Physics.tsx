import { useEffect, useRef } from 'react'
import { BallCollider, CuboidCollider, RigidBody, TrimeshCollider, type RapierRigidBody } from '@react-three/rapier'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Capsule, centers, GOLD, RED, range, type V3 } from './Parts'
import { colors, type Phase } from '../lib/fortune'
import { dropSound } from '../lib/audio'

const globe = new T.SphereGeometry(1.577,32,22)
const wall:[Float32Array,Uint32Array] = [
  Float32Array.from(globe.attributes.position.array),
  Uint32Array.from(globe.index!.array).reverse(),
]
const seeds = [5,8,1,5].flatMap((n,level)=>range(n).map(i=>{
  const angle = 2*Math.PI*i/n + level*.64
  const r=[.702,1.066,0,.702][level]
  return [r*Math.sin(angle),[3.001,3.765,3.799,4.531][level],r*Math.cos(angle)] as V3
}))
const palette=[RED,colors[0],GOLD,RED,colors[1],GOLD,RED,colors[0]]
const paints=seeds.map((_,i)=>palette[i%palette.length])

export function Chamber({phase,prize}:{phase:Phase;prize:number}) {
  const bodies=useRef<(RapierRigidBody|null)[]>([])
  const elapsed=useRef(0), kicks=useRef(0)
  useFrame((_,delta)=>{
    bodies.current.forEach((b,i)=>{
      // Rapier can retain a forwarded ref for one frame after despawning a ball.
      if(i!==missing && b?.isValid()) centers[i].copy(b.translation())
      else centers[i].set(0,-5,0)
    })
    if(phase!=='spin') {
      elapsed.current=kicks.current=0
      return
    }
    elapsed.current+=delta
    if (kicks.current>=3 || elapsed.current<kicks.current*.425) return
    kicks.current++
    for (const ball of bodies.current) if (ball?.isValid()) {
      const p=ball.translation()
      const rand=()=>Math.random()-.5
      ball.applyImpulse({x:.59*p.z+rand()*.72, y:p.y<3.7 ? 1+Math.random()*.65 : -.31,z:-.59*p.x+rand()*.72},true)
      ball.applyTorqueImpulse({x:rand()*.2,y:rand()*.18,z:rand()*.2},true)
    }
  })
  const missing=phase==='input'||phase==='spin'||phase==='reset'?-1:paints.indexOf(colors[prize])
  return <>
    <RigidBody type="fixed" colliders={false}>
      <TrimeshCollider position={[0,3.705,0]} args={wall}/>
      <CuboidCollider args={[1.3,.1,1.3]} position={[0,2.46,0]}/>
      <CuboidCollider args={[1.2,.1,1.2]} position={[0,5.055,0]}/>
    </RigidBody>
    {seeds.map((p,i)=>i===missing?null:<RigidBody key={i} ref={b=>{bodies.current[i]=b}}
      colliders={false} position={p} rotation={[.14*Math.cos(i*12),0,.49*Math.sin(i*4)]}
      linearDamping={.42} angularDamping={7.1} ccd>
      <BallCollider args={[.39]} restitution={.31} friction={.055}/>
      <Capsule inside color={paints[i]}/>
    </RigidBody>)}
  </>
}
export function RollingBall({color,onStop,position}:{color:string;onStop:()=>void;position:T.Vector3}) {
  const body=useRef<RapierRigidBody>(null)
  const done=useRef(false), landed=useRef(false)
  useEffect(()=>{
    body.current?.setLinvel({x:0,y:0,z:2.75},true)
    body.current?.setAngvel({x:7,y:0,z:0},true)
  },[])
  useFrame(()=>{
    if(done.current || !body.current?.isValid()) return
    const {x,y,z}=body.current.translation()
    position.set(x,y,z)
    if(z>1.93 && !landed.current) { landed.current=true; dropSound() }
    if(z>=3.624) {
      done.current=true
      body.current.setLinvel({x:0,y:0,z:0},true)
      body.current.setAngvel({x:0,y:0,z:0},true)
      body.current.setTranslation({x:0,y:.39,z:3.65},true)
      position.set(0,.39,3.65)
      onStop()
    }
  })
  return <>
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[3,.1,4]} position={[0,-.1,2]}/>
      <CuboidCollider args={[.65,.059,.5]} position={[0,.059,1.17]}/>
    </RigidBody>
    <RigidBody ref={body} position={[0,.562,1.335]} colliders={false} ccd linearDamping={.27} angularDamping={.24}>
      <BallCollider args={[.39]} friction={.55} restitution={.35}/>
      <Capsule color={color}/>
    </RigidBody>
  </>
}
