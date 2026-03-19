import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const FRUIT_TYPES = ['watermelon', 'orange', 'apple', 'bomb']
const FRUIT_WEIGHTS = [0.35, 0.30, 0.25, 0.10] // spawn probability

function pickType() {
  const r = Math.random()
  let cum = 0
  for (let i = 0; i < FRUIT_TYPES.length; i++) {
    cum += FRUIT_WEIGHTS[i]
    if (r < cum) return FRUIT_TYPES[i]
  }
  return 'watermelon'
}

export default function FruitSpawner({ onSpawn }) {
  const lastSpawnTime = useRef(0)
  const nextInterval = useRef(1.6)  // seconds between spawns

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (t - lastSpawnTime.current >= nextInterval.current) {
      lastSpawnTime.current = t
      // Randomise next interval: 1.2 – 2.4 s
      nextInterval.current = 1.2 + Math.random() * 1.2

      // Spawn 1-2 fruits per tick for variety
      const count = Math.random() < 0.3 ? 2 : 1
      for (let i = 0; i < count; i++) {
        const xOff = count === 2 ? (i === 0 ? -0.6 : 0.6) : 0
        onSpawn({
          type: pickType(),
          position: [
            Math.random() * 3.0 - 1.5 + xOff,
            -0.5,
            -3.5 + Math.random() * 1,
          ],
          velocity: [
            (Math.random() - 0.5) * 3,
            9 + Math.random() * 3,
            0,
          ],
        })
      }
    }
  })

  return null
}
