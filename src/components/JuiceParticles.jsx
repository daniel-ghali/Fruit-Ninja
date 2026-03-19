import { useRef, useEffect, useMemo } from 'react'
import { useFrame, extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'

// Custom GLSL shader material for juice particles
const JuiceMaterial = shaderMaterial(
  {
    time: 0,
    color: new THREE.Color('#ff4136'),
  },
  /* glsl — vertex */
  `
    uniform float time;
    attribute float aRandom;
    attribute vec3 aVelocity;
    varying float vAlpha;

    void main() {
      // Individual particle start velocity + gravity
      vec3 pos = position + aVelocity * time - vec3(0.0, 4.9 * time * time, 0.0);
      // Subtle wobble
      pos.x += sin(time * 8.0 + aRandom * 6.28) * 0.03;
      pos.z += cos(time * 7.0 + aRandom * 6.28) * 0.03;

      vAlpha = max(0.0, 1.0 - time * 1.2);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = (12.0 + aRandom * 8.0) * (1.0 - time * 0.5);
    }
  `,
  /* glsl — fragment */
  `
    uniform vec3 color;
    varying float vAlpha;

    void main() {
      // Soft circular point
      vec2 uv = gl_PointCoord - 0.5;
      float d = dot(uv, uv);
      if (d > 0.25) discard;
      float edge = 1.0 - smoothstep(0.15, 0.25, d);
      gl_FragColor = vec4(color, vAlpha * edge);
    }
  `
)
extend({ JuiceMaterial })

const COUNT = 40

export default function JuiceParticles({ position, color, count = COUNT, onDone }) {
  const matRef = useRef()
  const startTime = useRef(null)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3) // all zeros — offset via velocity
    const vel = new Float32Array(count * 3)
    const rand = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.random() * Math.PI
      const speed = 1.2 + Math.random() * 2.0
      vel[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * speed
      vel[i * 3 + 1] = Math.abs(Math.cos(phi)) * speed + 0.5
      vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed
      rand[i] = Math.random()
    }

    g.setAttribute('position',  new THREE.BufferAttribute(pos,  3))
    g.setAttribute('aVelocity', new THREE.BufferAttribute(vel,  3))
    g.setAttribute('aRandom',   new THREE.BufferAttribute(rand, 1))
    return g
  }, [count])

  const colorObj = useMemo(() => new THREE.Color(color), [color])

  useFrame(({ clock }) => {
    if (!matRef.current) return
    if (startTime.current === null) startTime.current = clock.elapsedTime
    const t = clock.elapsedTime - startTime.current
    matRef.current.time = t
    if (t > 1.5 && onDone) onDone()
  })

  return (
    <points position={position} geometry={geo}>
      <juiceMaterial
        ref={matRef}
        color={colorObj}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
