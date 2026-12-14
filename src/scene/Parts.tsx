import * as T from 'three'
import { RoundedBox } from '@react-three/drei'
import type { ReactNode } from 'react'

export const GOLD = '#ffb642', RED = '#a3000b', GREEN = '#00442b', CREAM = '#ffe4ac'
export const range = (count:number) => Array.from({length:count},(_,i)=>i)
export type V3 = [number,number,number]
export function Finish({color=GOLD, rough, glow=0}:{color?:string;rough?:number;glow?:number}) {
  const metal = color === GOLD
  return <meshStandardMaterial color={color} metalness={metal ? .87 : .31}
    roughness={rough ?? (metal ? .174 : .115)} emissive={color} emissiveIntensity={glow}/>
}
export function Cylinder({y,r,b=r,h,color,children}:{y:number;r:number;b?:number;h:number;color?:string;children?:ReactNode}) {
  return <mesh position-y={y}><cylinderGeometry args={[r,b,h,96]}/>{children ?? <Finish color={color}/>}</mesh>
}
export function Ring({r,y=0,w=.035,color=GOLD}:{r:number;y?:number;w?:number;color?:string}) {
  return <mesh rotation-x={Math.PI/2} position-y={y}><torusGeometry args={[r,w,12,96]}/><Finish color={color}/></mesh>
}
export function Bead({p=[0,0,0],r,color,glow=0}:{p?:V3;r:number;color?:string;glow?:number}) {
  return <mesh position={p}><sphereGeometry args={[r,28,18]}/><Finish color={color} glow={glow}/></mesh>
}
export function Block({p,size,color,r=.04}:{p:V3;size:V3;color?:string;r?:number}) {
  return <RoundedBox args={size} position={p} radius={r} smoothness={4}><Finish color={color}/></RoundedBox>
}

// Fold each point into two triangular facets around the raised central ridge.
function makeStar() {
  const vertices:number[] = [], shades:number[]=[]
  const path = range(10).map(i=>{
    const a=i*Math.PI/5, r=i%2 ? .49 : 1
    return [r*Math.sin(a),r*Math.cos(a),0]
  })
  for(let i=0;i<10;i++){
    const a=path[i],b=path[(i+1)%10]
    const intensity=[1.1,2,.56,1.5,.94,.41,1.44,.73,2.4,.51][i]
    for(let j=0;j<6;j++){
      const v=intensity*(j%3===1?1.72:j%3===2?.66:1.15)
      shades.push(v,v*.98,v*.87)
    }
    vertices.push(0,0,.34,...b,...a,0,0,-.34,...a,...b)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  geo.computeVertexNormals()
  return geo
}
const star = makeStar()
export function Star({r,y=0,glow=.15}:{r:number;y?:number;glow?:number}) {
  return <mesh geometry={star} position-y={y} scale={r}><meshStandardMaterial vertexColors metalness={.68} color="#ffc55c" roughness={.29} emissive="#ffa32e" emissiveIntensity={glow}/>
    {r>.3 && <lineSegments><edgesGeometry args={[star,9]}/><lineBasicMaterial color="#ffe39a" transparent opacity={.75}/></lineSegments>}
  </mesh>
}
// Approximate contact shading using the distance to neighboring Rapier spheres.
export const centers = range(19).map(()=>new T.Vector3(0,-5,0))
function shadeCapsule(shader:T.WebGLProgramParametersWithUniforms) {
  shader.uniforms.centers={value:centers}
  shader.vertexShader='varying float vShade; uniform vec3 centers[19];\n'+shader.vertexShader.replace(
    '#include <begin_vertex>', `
    #include <begin_vertex>
    vec3 v = (modelMatrix*vec4(position,1.)).xyz;
    vShade = .43+.57*smoothstep(-.69,1.2,v.z);
    for(int i=0;i<19;i++){
      vec3 other=centers[i]-modelMatrix[3].xyz;
      if(dot(other,other)>.04) {
        float d=distance(v,centers[i]);
        vShade *= .36+.64*smoothstep(.385,.73,d);
      }
    }
  `)
  shader.fragmentShader='varying float vShade;\n'+shader.fragmentShader.replace(
    '#include <opaque_fragment>', 'outgoingLight *= vShade;\n#include <opaque_fragment>')
}
export function Shell({color,lower=false,inside=false}:{color:string;lower?:boolean;inside?:boolean}) {
  return <group rotation-x={lower?Math.PI:0}>
    <mesh><sphereGeometry args={[1,40,20,0,Math.PI*2,0,Math.PI/2]}/>
      {inside?<meshStandardMaterial color={color} roughness={.114} metalness={color===GOLD?.77:.27} onBeforeCompile={shadeCapsule}/>:<Finish color={color}/>}
    </mesh>
    <mesh rotation-x={Math.PI/2}><circleGeometry args={[.985,40]}/><Finish color={color}/></mesh>
    <Ring r={.994} w={.026}/>
  </group>
}
export function Capsule({color,inside=false}:{color:string;inside?:boolean}) {
  return <group scale={.39}>
    <Shell inside={inside} color={color}/><Shell inside={inside} lower color="#ffe3b9"/>
  </group>
}
