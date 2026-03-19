import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useXRControllerState } from '@react-three/xr'
import * as THREE from 'three'
import { useSliceDetection } from '../hooks/useSliceDetection'

const SLICE_VELOCITY_THRESHOLD = 0.035

export default function Blade({ hand = 'right', fruitsRef, onSlice }) {
  const controller = useXRControllerState(hand)
  const bladeRef = useRef()
  const trailRef = useRef()
  const prevPos = useRef(new THREE.Vector3())
  const velocity = useRef(new THREE.Vector3())
  const isFirstFrame = useRef(true)

  const checkSlice = useSliceDetection(fruitsRef, onSlice)

  useFrame(() => {
    // ——— XR Controller path ———
    if (controller?.gripSpace) {
      const currentPos = new THREE.Vector3()
      const currentQuat = new THREE.Quaternion()
      controller.gripSpace.getWorldPosition(currentPos)
      controller.gripSpace.getWorldQuaternion(currentQuat)

      if (!isFirstFrame.current) {
        velocity.current.subVectors(currentPos, prevPos.current)
      }
      isFirstFrame.current = false
      prevPos.current.copy(currentPos)

      // Move blade mesh
      if (bladeRef.current) {
        bladeRef.current.position.copy(currentPos)
        bladeRef.current.quaternion.copy(currentQuat)
      }

      const speed = velocity.current.length()
      if (speed > SLICE_VELOCITY_THRESHOLD) {
        checkSlice(currentPos, velocity.current)

        // Haptic feedback
        try {
          const source = controller?.inputSource
          source?.gamepad?.hapticActuators?.[0]?.pulse(0.7, 80)
        } catch (_) {}
      }

      // Trail opacity based on speed
      if (trailRef.current) {
        trailRef.current.material.opacity = Math.min(speed * 20, 0.85)
      }
      return
    }

    // ——— Mouse/desktop fallback for testing ———
    // (bladeRef follows the camera as a center reference)
    if (bladeRef.current) {
      bladeRef.current.visible = false
    }
  })

  // Position blade differently per hand
  const isLeft = hand === 'left'

  return (
    <group>
      {/* Blade body */}
      <mesh ref={bladeRef}>
        {/* Saber shaft */}
        <boxGeometry args={[0.025, 0.55, 0.015]} />
        <meshStandardMaterial
          color={isLeft ? '#ff4081' : '#00e5ff'}
          emissive={isLeft ? '#ff4081' : '#00e5ff'}
          emissiveIntensity={3.0}
          transparent
          opacity={0.95}
          toneMapped={false}
        />

        {/* Glowing core */}
        <mesh>
          <boxGeometry args={[0.01, 0.52, 0.006]} />
          <meshBasicMaterial
            color={'#ffffff'}
            transparent
            opacity={0.9}
          />
        </mesh>
      </mesh>

      {/* Slice trail */}
      <mesh ref={trailRef} position={bladeRef.current?.position}>
        <planeGeometry args={[0.06, 0.5]} />
        <meshBasicMaterial
          color={isLeft ? '#ff4081' : '#00e5ff'}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
