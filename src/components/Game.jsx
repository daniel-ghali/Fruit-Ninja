import { useRef, useState, useCallback, useEffect } from 'react'
import { Physics } from '@react-three/rapier'
import { Environment, Stars } from '@react-three/drei'
import FruitSpawner from './FruitSpawner'
import Fruit from './Fruit'
import Blade from './Blade'
import Floor from './Floor'
import ScoreHUD from './ScoreHUD'

let fruitIdCounter = 0

export default function Game({ onScore, onMiss, gameOver }) {
  const [fruits, setFruits] = useState([])
  const fruitsRef = useRef([])   // flat array of { id, meshRef }

  const registerFruitMesh = useCallback((id, meshRef) => {
    fruitsRef.current = fruitsRef.current.filter(f => f.id !== id)
    if (meshRef) fruitsRef.current.push({ id, meshRef })
  }, [])

  const handleSpawn = useCallback((fruitData) => {
    if (gameOver) return
    setFruits(prev => [...prev, { ...fruitData, id: ++fruitIdCounter }])
  }, [gameOver])

  const handleSlice = useCallback((id) => {
    setFruits(prev => prev.map(f => f.id === id ? { ...f, sliced: true } : f))
    fruitsRef.current = fruitsRef.current.filter(f => f.id !== id)
    onScore(10)
  }, [onScore])

  const handleMiss = useCallback((id) => {
    setFruits(prev => prev.filter(f => f.id !== id))
    fruitsRef.current = fruitsRef.current.filter(f => f.id !== id)
    onMiss()
  }, [onMiss])

  const handleDone = useCallback((id) => {
    setFruits(prev => prev.filter(f => f.id !== id))
    fruitsRef.current = fruitsRef.current.filter(f => f.id !== id)
  }, [])

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight
        castShadow
        position={[5, 10, 5]}
        intensity={1.4}
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight position={[-3, 4, 2]} intensity={0.8} color="#ff6b6b" />
      <pointLight position={[3, 4, -2]} intensity={0.8} color="#00e5ff" />

      {/* Starfield background */}
      <Stars radius={80} depth={60} count={2000} factor={3} fade speed={0.5} />

      <Physics gravity={[0, -9.81, 0]}>
        {!gameOver && (
          <FruitSpawner onSpawn={handleSpawn} />
        )}

        {fruits.map(fruit => (
          <Fruit
            key={fruit.id}
            {...fruit}
            onSlice={handleSlice}
            onMiss={handleMiss}
            onDone={handleDone}
            registerMesh={registerFruitMesh}
          />
        ))}

        <Floor />
      </Physics>

      {/* Blades — outside Physics so they aren't physics bodies */}
      <Blade hand="right" fruitsRef={fruitsRef} onSlice={handleSlice} />
      <Blade hand="left"  fruitsRef={fruitsRef} onSlice={handleSlice} />

      {/* VR HUD */}
      <ScoreHUD />
    </>
  )
}
