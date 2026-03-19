import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'

/**
 * useSliceDetection
 *
 * Returns a `checkSlice(origin, velocity)` function that raycasts
 * in the direction of the blade velocity and calls onSlice for any
 * fruit mesh hit.
 *
 * fruitsRef: React ref whose .current is an array of { id, meshRef }
 * onSlice: (id) => void
 */
export function useSliceDetection(fruitsRef, onSlice) {
  const raycaster = new THREE.Raycaster()
  raycaster.far = 2.0   // max slice reach in metres

  const checkSlice = (origin, velocity) => {
    if (!fruitsRef.current || fruitsRef.current.length === 0) return

    const dir = velocity.clone().normalize()
    raycaster.set(origin, dir)

    // Collect live meshes
    const meshes = fruitsRef.current
      .filter(f => f.meshRef)
      .map(f => f.meshRef)

    if (meshes.length === 0) return

    const hits = raycaster.intersectObjects(meshes, false)

    // Avoid double-slicing the same fruit in one frame
    const slicedIds = new Set()
    hits.forEach(hit => {
      const fid = hit.object.userData.fruitId
      if (fid !== undefined && !slicedIds.has(fid)) {
        slicedIds.add(fid)
        onSlice(fid)
      }
    })
  }

  return checkSlice
}
