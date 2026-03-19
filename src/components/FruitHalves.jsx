import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

export default function FruitHalves({ position, cfg }) {
  const leftRef = useRef()
  const rightRef = useRef()
  const mounted = useRef(false)

  // Give outward impulse once on mount
  useEffect(() => {
    if (mounted.current) return
    mounted.current = true
    const delay = setTimeout(() => {
      if (leftRef.current) {
        leftRef.current.applyImpulse({ x: -2.5, y: 3, z: 0.5 }, true)
        leftRef.current.applyTorqueImpulse({ x: 1, y: 1, z: 0 }, true)
      }
      if (rightRef.current) {
        rightRef.current.applyImpulse({ x: 2.5, y: 3, z: -0.5 }, true)
        rightRef.current.applyTorqueImpulse({ x: -1, y: 1, z: 0 }, true)
      }
    }, 50)
    return () => clearTimeout(delay)
  }, [])

  const halfGeom = new THREE.SphereGeometry(cfg.radius, 16, 16, 0, Math.PI)

  return (
    <>
      {/* Left half */}
      <RigidBody
        ref={leftRef}
        position={[position[0] - 0.05, position[1], position[2]]}
        colliders="hull"
        restitution={0.4}
      >
        <mesh rotation={[0, 0, 0]} castShadow>
          <primitive object={halfGeom.clone()} />
          <meshStandardMaterial
            color={cfg.color}
            emissive={cfg.emissive}
            emissiveIntensity={cfg.emissiveIntensity * 0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Inner flesh */}
        <mesh rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[cfg.radius * 0.95, 16]} />
          <meshStandardMaterial color={cfg.innerColor} side={THREE.DoubleSide} />
        </mesh>
      </RigidBody>

      {/* Right half */}
      <RigidBody
        ref={rightRef}
        position={[position[0] + 0.05, position[1], position[2]]}
        colliders="hull"
        restitution={0.4}
      >
        <mesh rotation={[0, Math.PI, 0]} castShadow>
          <primitive object={halfGeom.clone()} />
          <meshStandardMaterial
            color={cfg.color}
            emissive={cfg.emissive}
            emissiveIntensity={cfg.emissiveIntensity * 0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Inner flesh */}
        <mesh rotation={[0, 0, 0]}>
          <circleGeometry args={[cfg.radius * 0.95, 16]} />
          <meshStandardMaterial color={cfg.innerColor} side={THREE.DoubleSide} />
        </mesh>
      </RigidBody>
    </>
  )
}
