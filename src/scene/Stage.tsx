import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import * as T from 'three'
import { Chamber, RollingBall } from './Physics'
import { Machine } from './Machine'
import { Ornament } from './Ornaments'
import { CREAM, range, Shell } from './Parts'
import { colors, type Phase } from '../lib/fortune'

type StageProps = {
  phase:Phase; prize:number; reduced:boolean; round:number
  onReady:()=>void; onTurn:()=>void; onStop:()=>void; onOpen:()=>void
}
const home = new T.Vector3(0,3.74,22)
const center = new T.Vector3(0,2.99,0)
const aim = new T.Vector3()
const destination = new T.Vector3()

function Camera({phase,ball}:{phase:Phase;ball:T.Vector3}) {
  const {camera,size}=useThree()
  const target=useMemo(()=>center.clone(),[])
  useLayoutEffect(()=>{
    const cam=camera as T.PerspectiveCamera
    const small = window.matchMedia('(max-width: 1024px) and (orientation: portrait)').matches
    const h = Math.max(7.11, (small?4.5:7.45)*size.height/size.width)
    cam.fov=T.MathUtils.radToDeg(2*Math.atan(h/44))
    cam.setViewOffset(size.width,size.height,small?0:size.width*.227,0,size.width,size.height)
    // Slightly broaden the studio framing to match the wide desktop composition.
    if (cam.view && !small) {
      cam.view.fullWidth *= 1.042
      cam.view.offsetX = size.width*(1.042*.5-.273)
    }
    cam.updateProjectionMatrix()
  },[camera,size])
  useFrame((_,dt)=>{
    if(phase==='input') return
    const zoom=phase!=='spin' && phase!=='reset'
    const show=phase==='open'||phase==='result'
    if(zoom) {
      aim.copy(ball)
      if(show) aim.y=.53
      destination.set(0,aim.y+(show?1.58:1.37),aim.z+(show?5.95:3.74))
    } else {
      aim.copy(center)
      destination.copy(home)
    }
    const factor=1-Math.exp(-dt*(phase==='roll'?3.55:7.2))
    camera.position.lerp(destination,factor)
    target.lerp(aim,factor)
    camera.lookAt(target)
  })
  return phase==='input'?<OrbitControls target={center} enableZoom={false} enablePan={false}
    minPolarAngle={1.402} maxPolarAngle={1.615} minAzimuthAngle={-.68} maxAzimuthAngle={.68}
    rotateSpeed={.67} dampingFactor={.105}/>:null
}

function Studio() {
  return <>
    <hemisphereLight args={['#fff9ed','#f9bdab',.42]}/>
    <directionalLight position={[-4,7,4]} intensity={1.6} color="#ffe8c9"/>
    <pointLight position={[3,4,2]} intensity={7} color="#ffdeb2"/>
    <pointLight position={[-2,6,-2]} intensity={23} color="#ffcd89"/>
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#352725']}/>
      <Lightformer position={[-4,4,3]} intensity={12} scale={[1,2,1]} target={[0,0,0]}/>
      <Lightformer position={[-4,4,1.65]} intensity={6} scale={[.17,5,1]} target={[0,0,0]}/>
      <Lightformer position={[4,3,2]} intensity={7} scale={[.93,2.8,1]} target={[0,0,0]}/>
      <Lightformer position={[0,5,-3]} intensity={4} scale={[4,1,1]} target={[0,0,0]}/>
      <Lightformer position={[0,-3,3]} intensity={1.2} color="#ffc081" scale={[5,.6,1]} target={[0,0,0]}/>
      <Lightformer position={[3,.2,-4]} intensity={5} color="#ffb469" scale={[.6,4,1]} target={[0,0,0]}/>
      <Lightformer position={[-3,0,-4]} intensity={4} scale={[.45,5,1]} target={[0,0,0]}/>
      <Lightformer position={[6,1,-1.1]} intensity={5} scale={[.13,5,1]}/>
      <Lightformer position={[-6,.5,-.3]} intensity={3} scale={[.32,6,1]}/>
      <Lightformer position={[5,1,1]} intensity={2} scale={[.24,4,1]}/>
      <Lightformer position={[1,4,4]} intensity={6} color="#fff0d0" scale={[1.24,.22,1]}/>
      <Lightformer position={[-1,-1,6]} intensity={.53} color="#ffd397" scale={[1.1,3.2,1]}/>
      {range(15).map(i=><Lightformer key={i} form="circle" color="#ffd18d" intensity={14} scale={.13+i%3*.046}
        position={[Math.sin(i*2.4)*5,Math.cos(i*4.4)*1.35,Math.cos(i*2.4)*5]}/>)}
    </Environment>
  </>
}
function Snow({reduced}:{reduced:boolean}) {
  const particles=useMemo(()=>{
    const g=new T.BufferGeometry()
    const values=range(380).flatMap(()=>[Math.random()*21-6,Math.random()*11-2,Math.random()*8-5])
    g.setAttribute('position',new T.Float32BufferAttribute(values,3))
    return g
  },[])
  useFrame(({clock},dt)=>{
    if(reduced) return
    const p=particles.attributes.position
    for(let i=0;i<p.count;i++){
      const y=p.getY(i)-dt*(.141+.055*(i%7))
      p.setY(i,y<-2?9:y)
      p.setX(i,p.getX(i)+Math.sin(clock.elapsedTime*.87+i)*dt*.1)
    }
    p.needsUpdate=true
  })
  return <points geometry={particles}>
    <shaderMaterial transparent depthWrite={false} vertexShader={`
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((position.z+6.)*.9,2.,7.);
      }`} fragmentShader={`
      void main(){
        float a=1.-smoothstep(.06,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.95,.98,1.,a*.8);
      }`}/>
  </points>
}
function Reveal({phase,prize,reduced,onOpen}:StageProps) {
  const root=useRef<T.Group>(null)
  const time=useRef(0)
  const [over,hover]=useState(false)
  useFrame(({clock},dt)=>{
    if(phase==='ready') {
      root.current!.rotation.z=reduced?0:Math.sin(clock.elapsedTime*3)*.093
      root.current!.scale.setScalar(over?.425:.39)
      return
    }
    const p=Math.min(1,(time.current+=dt)*1.38)
    root.current!.children.forEach((obj,i)=>{
      if(i<2) {
        const side=i===0?1:-1
        obj.position.set(side*p*1.76,(i===0?3:-1.86)*p-p*p,.2*p)
        obj.rotation.z=-side*p*2
        obj.scale.setScalar(1-p*p)
      } else {
        const a=i*2.4, r=p*(1.77+i%5*.422)
        obj.position.set(r*Math.sin(a),r*Math.cos(a)+p*(2-p*3),.3+Math.sin(i)*p)
        obj.rotation.z=a+p*6
        obj.scale.setScalar((1-p)*.078)
      }
    })
  })
  return <group ref={root} position={[0,.39,3.65]} scale={.39}
    onPointerOver={()=>hover(true)} onPointerOut={()=>hover(false)} onClick={onOpen}>
    <Shell color={colors[prize]}/><Shell lower color="#ffe3b9"/>
    {phase==='open' && !reduced && range(54).map(i=><mesh key={i}>
      <octahedronGeometry args={[1]}/><meshBasicMaterial color={['#ffc53d',CREAM,'#ff3948'][i%3]}/>
    </mesh>)}
  </group>
}

function World(props:StageProps) {
  const {phase,prize,onReady,onTurn,onStop,reduced}=props
  const ball=useMemo(()=>new T.Vector3(0,.56,1.33),[])
  useEffect(()=>{onReady()},[onReady])
  const show=phase==='open'||phase==='result'
  return <>
    <Camera phase={phase} ball={ball}/>
    <Studio/>
    <Snow reduced={reduced}/>
    <group visible={!show && phase!=='ready'}>
      <Machine spinning={phase==='spin'} active={phase==='input'} onTurn={onTurn}/>
      <Chamber key={props.round} phase={phase} prize={prize}/>
    </group>
    {phase==='roll' && <RollingBall color={colors[prize]} onStop={onStop} position={ball}/>}
    {(phase==='ready'||phase==='open') && <Reveal {...props}/>}
    {show && <Ornament prize={prize} reduced={reduced}/>}
  </>
}

function Simulation(props:StageProps) {
  return <Physics gravity={[0,-10.3,0]} timeStep={1/60} colliders={false}><World {...props}/></Physics>
}
export default function Stage(props:StageProps) {
  return <Canvas camera={{position:home, fov:18.28, near:.1,far:60}} dpr={[1,1.75]}
    gl={{alpha:true,antialias:true,preserveDrawingBuffer:true}} className={props.phase==='ready'?'openable':''}>
    <Suspense fallback={null}><Simulation {...props}/></Suspense>
  </Canvas>
}
