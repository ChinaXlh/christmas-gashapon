import { useRef, useState } from 'react'
import * as T from 'three'
import { useFrame } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import { clickSound } from '../lib/audio'
import { Block, Cylinder, Finish, Ring, Star, RED, GOLD, GREEN, CREAM, range } from './Parts'

// Sweep the lower enamel around a real arched cutout, including the two foot bands.
const radius = (y:number) => 1.67 - .248*y
function arch(y:number) {
  const x = Math.sqrt(Math.max(0,.57**2-Math.max(0,y-.51)**2))
  return Math.asin(x/radius(y))
}
function band(lo:number,hi:number,offset:number) {
  const verts:number[]=[], indices:number[]=[]
  const rows=48, segments=112
  for (let j=0;j<=rows;j++){
    const y = hi-(hi-lo)*(1-j/rows)**2, start = arch(y)
    for(let i=0;i<=segments;i++){
      const a=start+(2*Math.PI-start*2)*i/segments
      const r=radius(y)+offset
      verts.push(r*Math.sin(a),y,r*Math.cos(a))
      const k=j*(segments+1)+i
      if(i<segments && j<rows) indices.push(k,k+1,k+segments+1,k+1,k+segments+2,k+segments+1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
const base = band(.11,1.08,0), foot = band(.1,.225,.047), trim = band(.31,.345,.022)
const portal = new T.CatmullRomCurve3([
  new T.Vector3(-.57,.12,1.57),
  ...range(25).map(i=>{
    const a=i*Math.PI/24, x=-.57*Math.cos(a), y=.51+.57*Math.sin(a)
    return new T.Vector3(x,y,Math.sqrt(radius(y)**2-x**2)+.015)
  }),new T.Vector3(.57,.12,1.57),
])
function Base() {
  return <>
    <mesh position={[0,.123,1.25]} rotation-x={-Math.PI/2}>
      <planeGeometry args={[1.12,.81]}/>
      <shaderMaterial vertexShader={`
        varying vec2 vUv;
        void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `} fragmentShader={`
        varying vec2 vUv;
        void main(){
          float light=pow(1.-vUv.y,2.)*(1.-abs(vUv.x-.5));
          gl_FragColor=vec4(vec3(.075,.039,.02)+vec3(.95,.79,.56)*light,1.);
        }
      `}/>
    </mesh>
    <Cylinder r={1.744} h={.11} y={.055}/>
    <Ring r={1.721} w={.032} y={.104}/>
    <mesh geometry={base}><Finish color={RED}/></mesh>
    <mesh geometry={foot}><Finish/></mesh>
    <mesh geometry={trim}><Finish/></mesh>
    <Cylinder y={1.635} h={1.11} r={radius(2.19)} b={radius(1.08)} color={RED}/>
    <mesh><tubeGeometry args={[portal,72,.046,12,false]}/><Finish/></mesh>
    <mesh position={[0,.56,.78]}>
      <boxGeometry args={[1.39,1.1,.12]}/><meshBasicMaterial color="#180a08"/>
    </mesh>
    {[-1,1].map(s=><group key={s}>
      <mesh position={[s*.652,.462,1.035]}><boxGeometry args={[.11,.67,.34]}/><meshStandardMaterial color="#421e0a"/></mesh>
      <group rotation-y={s*.76}>
        <group position={[0,1.6,1.286]} rotation-x={-.24} scale={.291}>
          {range(6).map(i=><group key={i} rotation-z={i*Math.PI/3}>
            <mesh position-y={.52}><capsuleGeometry args={[.046,.98,4,8]}/><Finish color={CREAM}/></mesh>
            {[-1,1].map(d=><mesh key={d} rotation-z={-d*.75} position={[d*.119,.685,0]}>
              <capsuleGeometry args={[.045,.36,4,8]}/><Finish color={CREAM}/></mesh>)}
          </group>)}
        </group>
      </group>
    </group>)}
    <Ring r={1.15} w={.054} y={2.165}/>
    <Cylinder r={1.14} h={.31} y={2.33} color={GREEN}/>
    {range(14).map(i=><group key={i} rotation-y={i*Math.PI/7}><group position={[0,2.329,1.146]}><Star r={.099}/></group></group>)}
    <Ring r={1.135} w={.061} y={2.495}/>
    <Cylinder r={1.146} h={.069} y={2.515}/>
  </>
}
function Knob({spinning,onTurn,active}:{spinning:boolean;onTurn:()=>void;active:boolean}) {
  const [over,setOver] = useState(false)
  useCursor(over && active)
  const bar = useRef<T.Group>(null)
  const progress=useRef(0), tick=useRef(0)
  useFrame((_,dt)=>{
    if(!spinning) {
      progress.current=0
      tick.current=0
      bar.current!.rotation.z=.69
      return
    }
    const p=progress.current=Math.min(1,progress.current+dt/1.42)
    const turn=(1-Math.cos(Math.PI*p))/2
    bar.current!.rotation.z=.69-turn*Math.PI*2
    if(Math.floor(turn*14)>tick.current) {
      tick.current=Math.floor(turn*14)
      clickSound()
    }
  })
  return <group position={[0,1.618,1.29]} rotation-x={-.155}
    onPointerOver={()=>setOver(true)} onPointerOut={()=>setOver(false)}
    onClick={e=>{e.stopPropagation();if(active && e.delta<6) onTurn()}}>
    <group rotation-x={Math.PI/2}>
      <Cylinder r={.535} h={.23} y={.025} color="#62190a"/>
      <Ring r={.494} w={.052} y={.14}/>
      <Cylinder r={.45} y={.163} h={.096}><Finish color={GOLD} rough={.335} glow={over && active ? .38 : .025}/></Cylinder>
      <Ring r={.391} w={.005} y={.214}/>
      <Ring r={.427} w={.015} y={.214}/>
    </group>
    <mesh position-z={.217}>
      <circleGeometry args={[.42,96]}/>
      <shaderMaterial uniforms={{hot:{value:over && active ? .14:0}}}
        vertexShader={`
          varying vec2 local;
          varying float turn;
          void main(){
            local=uv-.5;
            turn=modelViewMatrix[0].z;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }
        `} fragmentShader={`
          varying vec2 local;
          varying float turn;
          uniform float hot;
          void main(){
            float r=length(local);
            float a=atan(local.y,local.x)+turn;
            float polish=pow(abs(cos(a+.71)),5.);
            float groove=.032*sin(r*730.)+.018*sin(r*315.);
            float t=.28+.55*polish+.12*sin(4.*a)+groove+.13*r+hot;
            vec3 col=mix(vec3(.42,.19,.018),vec3(1.1,.79,.39),t);
            gl_FragColor=vec4(col*(1.-smoothstep(.47,.51,r)*.48),1.);
          }
        `}/>
    </mesh>
    <group ref={bar} rotation-z={.69}>
      <Block size={[.882,.242,.176]} p={[0,0,.276]} r={.08}/>
      <Block size={[.793,.158,.035]} p={[0,0,.366]} r={.017} color="#ffce71"/>
    </group>
    {over && active && <pointLight color="#ffca52" position-z={.78} intensity={1.1} distance={1.6}/>}
  </group>
}
function Glass() {
  return <>
    <mesh position-y={3.705}>
      <sphereGeometry args={[1.59,96,64]}/>
      <meshPhysicalMaterial color="#dcf7ff" transparent opacity={.077} roughness={.058}
        metalness={.19} clearcoat={1} clearcoatRoughness={.047} specularIntensity={1.5}
        envMapIntensity={1.45} depthWrite={false} />
    </mesh>
    <mesh position-y={3.705}>
      <sphereGeometry args={[1.596,80,56]}/>
      <shaderMaterial transparent depthWrite={false} vertexShader={`
        varying float rim; varying vec3 N;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.);
          N=normalize(normalMatrix*normal);rim=pow(1.-max(dot(normalize(-mv.xyz),normalize(normalMatrix*normal)),0.),3.);
          gl_Position=projectionMatrix*mv;
        }`} fragmentShader={`
        varying float rim; varying vec3 N;
        void main(){
          vec3 n=normalize(N);
          float h=atan(n.y,abs(n.x));
          float windowBand=(smoothstep(.23,.27,h)-smoothstep(.78,.8,h));
          float edgeLight=windowBand*(smoothstep(.372,.402,n.z)-smoothstep(.532,.551,n.z));
          float streak=(smoothstep(.304,.31,n.z)-smoothstep(.329,.335,n.z))*(smoothstep(.1,.3,h)-smoothstep(.79,.82,h));
          float glint=exp(-85.*abs(n.z-.167))*.5;
          gl_FragColor=vec4(.86,.94,1.,.59*rim+edgeLight*(n.x<0.?.68:.53)+streak*.45+glint);
        }`}/>
    </mesh>
    <Cylinder r={1.025} h={.083} y={4.992}/>
    <Ring r={1.009} y={4.955} w={.018}/>
    <Ring r={.965} y={5.045} w={.049}/>
    <mesh position-y={5.01} scale={[.972,.42,.972]}>
      <sphereGeometry args={[1,80,32,0,Math.PI*2,0,Math.PI/2]}/><Finish color={RED}/>
    </mesh>
    <Cylinder y={5.426} r={.067} b={.12} h={.107}/>
    <Star y={5.748} r={.438} glow={.32}/>
  </>
}
export function Machine(props:Parameters<typeof Knob>[0]) {
  return <><Base/><Knob {...props}/><Glass/></>
}
