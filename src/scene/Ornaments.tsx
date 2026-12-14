import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Bead, Block, Cylinder, Finish, GOLD, GREEN, RED, Ring, Star, range } from './Parts'

function Tree() {
  return <>
    <Cylinder y={-.62} r={.17} b={.2} h={.34}/>
    {[0,1,2].map(i=>{
      const r=.68-i*.128,y=-.22+i*.347
      return <group key={i} position-y={y}>
        <Cylinder r={.028} b={r} h={.76} y={0} color={i===1?'#006c41':'#00824e'}/>
        <Ring r={r-.014} y={-.37} w={.026}/>
        {range(9).map(j=><group rotation-y={(j+i*.5)*Math.PI*2/9} key={j}>
          <Bead p={[0,-.247,r*.867]} r={.062} color={j%2?RED:GOLD} glow={j%2?.08:.84}/>
        </group>)}
      </group>
    })}
    <Star r={.199} y={.935} glow={.65}/>
    <pointLight color="#ffce66" position={[0,.9,.36]} intensity={.36}/>
  </>
}

function Snowman() {
  return <>
    <Bead p={[0,-.32,0]} r={.527} color="#fff9f0"/>
    <Bead p={[0,.368,0]} r={.396} color="#ffffff"/>
    <Ring y={.09} r={.337} w={.098} color={RED}/>
    <group rotation-z={.26}><Block size={[.17,.52,.086]} p={[.143,-.207,.486]} color={RED}/>
      <Block size={[.175,.046,.09]} p={[.143,-.39,.486]}/></group>
    {[-1,1].map(d=><group key={d}>
      <Bead p={[d*.144,.415,.36]} r={.044} color="#21150f"/>
      <Bead p={[d*.208,.313,.32]} r={.049} color="#ff8771"/>
      <group rotation-z={d*.91} position={[d*.537,-.126,0]}>
        <Cylinder r={.027} y={0} h={.534} color="#723722"/>
      </group>
    </group>)}
    <group position={[0,.345,.45]} rotation-x={Math.PI/2}><Cylinder r={.006} b={.065} y={0} h={.22} color="#ff7015"/></group>
    {[-.193,-.389].map(y=><Bead key={y} p={[0,y,.51]} r={.043} color="#332420"/>)}
    <group position={[0,.685,0]} rotation-z={-.19}>
      <Cylinder r={.22} b={.27} h={.3} y={.125} color={GREEN}/>
      <Cylinder y={0} r={.39} h={.06} color={GREEN}/>
      <Cylinder y={.083} r={.265} h={.081} color={RED}/>
      <Ring r={.265} y={.118} w={.013}/>
    </group>
  </>
}
function Gift() {
  return <group rotation-y={-.34} rotation-x={.18}>
    <Block size={[1.18,1.01,1.18]} p={[0,-.157,0]} color={RED} r={.08}/>
    <Block size={[1.26,.265,1.26]} p={[0,.315,0]} color="#ee1724"/>
    {[0,Math.PI/2].map(a=><group rotation-y={a} key={a}>
      <Block size={[.195,1.1,1.195]} p={[0,-.122,0]} r={.02}/>
      <Block size={[.209,.292,1.278]} p={[0,.313,0]} r={.017}/>
    </group>)}
    {[-1,1].map(d=><mesh key={d} position={[.22*d,.633,0]} rotation-z={d*.528} scale={[1,.52,1]}>
      <torusGeometry args={[.266,.066,16,48]}/><Finish/>
    </mesh>)}
    <Bead r={.13} p={[0,.538,0]}/>
  </group>
}
function NorthStar() {
  return <group>
    <Star r={.94} glow={.25}/>
    {range(10).map(i=><group rotation-z={Math.PI*i/5} key={i}>
      <Bead p={[0,i%2?.544:.852,0]} r={.043} color={i%2?RED:GOLD}/>
    </group>)}
    <Bead r={.117} p={[0,0,.295]} color={RED}/>
  </group>
}
export function Ornament({prize,reduced}:{prize:number; reduced:boolean}) {
  const ref=useRef<T.Group>(null), time=useRef(0)
  const Item=[Tree,Snowman,Gift,NorthStar][prize]
  useFrame((_,dt)=>{
    const t=time.current+=dt
    const obj=ref.current!
    obj.position.y=.45 + (reduced?0:.037*Math.sin(t*1.98))
    obj.rotation.y=reduced?0:t*.48-.39
    obj.scale.setScalar(.606*(reduced?1:1-Math.pow(1-Math.min(1,t*1.62),3)))
  })
  return <group ref={ref} position={[0,.45,3.65]}>
    <Item/>
    <mesh position-y={[1.184,1.063,.923,1.011][prize]}>
      <torusGeometry args={[.115,.024,12,40]}/><Finish/>
    </mesh>
  </group>
}
