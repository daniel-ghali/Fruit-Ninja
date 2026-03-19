import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'

export default function Floor() {
  return (
    <RigidBody type="fixed" rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]}>
      {/* Invisible collision floor */}
      <mesh receiveShadow visible={false}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial />
      </mesh>
    </RigidBody>
  )
}
