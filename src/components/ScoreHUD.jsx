import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

/**
 * VR Score HUD — attaches to camera so it stays in view.
 * Polls window.__gameScore / window.__gameLives to avoid forcing
 * React re-renders on every point scored.
 */
export default function ScoreHUD() {
  const { camera } = useThree()
  const groupRef  = useRef()
  const scoreRef  = useRef()
  const livesRef  = useRef()
  const lastScore = useRef(-1)
  const lastLives = useRef(-1)
  const _offset   = new THREE.Vector3()
  const _q        = new THREE.Quaternion()

  useFrame(() => {
    if (!groupRef.current) return

    // Keep HUD anchored to camera
    _q.copy(camera.quaternion)
    _offset.set(0.38, 0.18, -0.9).applyQuaternion(_q)
    groupRef.current.position.copy(camera.position).add(_offset)
    groupRef.current.quaternion.copy(_q)

    // Update text without React re-renders
    const score = window.__gameScore ?? 0
    const lives = window.__gameLives ?? 3

    if (score !== lastScore.current) {
      if (scoreRef.current) scoreRef.current.text = String(score)
      lastScore.current = score
    }
    if (lives !== lastLives.current) {
      if (livesRef.current) livesRef.current.text = '❤️'.repeat(Math.max(0, lives))
      lastLives.current = lives
    }
  })

  return (
    <group ref={groupRef}>
      <Text
        ref={scoreRef}
        fontSize={0.06}
        color="#00e5ff"
        outlineColor="#002233"
        outlineWidth={0.004}
        anchorX="right"
        anchorY="top"
        position={[0, 0, 0]}
      >
        0
      </Text>
      <Text
        fontSize={0.018}
        color="rgba(255,255,255,0.45)"
        anchorX="right"
        anchorY="top"
        letterSpacing={0.06}
        position={[0.005, -0.068, 0]}
      >
        SCORE
      </Text>
      <Text
        ref={livesRef}
        fontSize={0.038}
        anchorX="right"
        anchorY="top"
        position={[0, -0.1, 0]}
      >
        {'❤️❤️❤️'}
      </Text>
    </group>
  )
}
