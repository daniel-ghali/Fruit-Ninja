import { useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import JuiceParticles from './JuiceParticles'
import FruitHalves from './FruitHalves'

// Per-type configuration
const FRUIT_CONFIG = {
  watermelon: {
    color: '#2ecc40',
    innerColor: '#ff4136',
    emissive: '#1a7a20',
    emissiveIntensity: 0.35,
    radius: 0.22,
    segments: 24,
    juiceColor: '#ff4136',
  },
  orange: {
    color: '#ff851b',
    innerColor: '#ffdc00',
    emissive: '#cc5500',
    emissiveIntensity: 0.3,
    radius: 0.18,
    segments: 20,
    juiceColor: '#ff851b',
  },
  apple: {
    color: '#e8302a',
    innerColor: '#ffe4b5',
    emissive: '#aa0000',
    emissiveIntensity: 0.3,
    radius: 0.17,
    segments: 20,
    juiceColor: '#e8302a',
  },
  bomb: {
    color: '#111111',
    innerColor: '#333333',
    emissive: '#ff4400',
    emissiveIntensity: 1.0,
    radius: 0.19,
    segments: 20,
    juiceColor: '#ff4400',
  },
}

export default function Fruit({
  id, type = 'watermelon', position, velocity,
  sliced = false,
  onSlice, onMiss, onDone, registerMesh,
}) {
  const cfg = FRUIT_CONFIG[type] || FRUIT_CONFIG.watermelon
  const meshRef = useRef()
  const rigidRef = useRef()
  const timedOut = useRef(false)
  const [showParticles, setShowParticles] = useState(false)
  const slicedRef = useRef(sliced)

  // Register mesh ref for blade raycasting
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.userData.fruitId = id
      meshRef.current.userData.onSlice = () => {
        if (!slicedRef.current) onSlice(id)
      }
    }
    if (!sliced) {
      registerMesh(id, meshRef.current)
    }
    return () => registerMesh(id, null)
  }, [id, sliced, registerMesh, onSlice])

  useEffect(() => {
    slicedRef.current = sliced
    if (sliced) setShowParticles(true)
  }, [sliced])

  // Falloff watchdog
  useFrame(() => {
    if (sliced || timedOut.current) return
    const rb = rigidRef.current
    if (!rb) return
    try {
      const pos = rb.translation()
      if (pos.y < -4) {
        timedOut.current = true
        onMiss(id)
      }
    } catch (_) {}
  })

  // Desktop: click to slice
  const handlePointerDown = (e) => {
    e.stopPropagation()
    if (!slicedRef.current) onSlice(id)
  }

  if (sliced) {
    return (
      <>
        {showParticles && (
          <JuiceParticles
            position={position}
            color={cfg.juiceColor}
            count={40}
            onDone={() => onDone(id)}
          />
        )}
        <FruitHalves position={position} cfg={cfg} />
      </>
    )
  }

  return (
    <RigidBody
      ref={rigidRef}
      position={position}
      linearVelocity={velocity}
      colliders="ball"
      ccd
      restitution={0.3}
      friction={0.5}
    >
      <mesh
        ref={meshRef}
        castShadow
        onPointerDown={handlePointerDown}
      >
        <sphereGeometry args={[cfg.radius, cfg.segments, cfg.segments]} />
        <meshStandardMaterial
          color={cfg.color}
          emissive={cfg.emissive}
          emissiveIntensity={cfg.emissiveIntensity}
          roughness={0.45}
          metalness={0.1}
        />
      </mesh>

      {/* Bomb fuse effect */}
      {type === 'bomb' && (
        <mesh position={[0, cfg.radius + 0.04, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.12, 8]} />
          <meshStandardMaterial
            color="#ff6600"
            emissive="#ff3300"
            emissiveIntensity={2}
          />
        </mesh>
      )}

      {/* Highlight stripe — watermelon only */}
      {type === 'watermelon' && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[cfg.radius * 0.8, 0.008, 6, 24]} />
          <meshStandardMaterial color="#1a5c20" />
        </mesh>
      )}
    </RigidBody>
  )
}
