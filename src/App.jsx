import { useRef, useState, useCallback, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { XR, createXRStore } from '@react-three/xr'
import { Suspense } from 'react'
import Game from './components/Game'
import './index.css'

const store = createXRStore()

const BG_PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  animDuration: `${8 + Math.random() * 14}s`,
  animDelay: `${Math.random() * 10}s`,
  size: `${2 + Math.random() * 3}px`,
}))

export default function App() {
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [gameOver, setGameOver] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const gameKey = useRef(0)

  // Sync to window globals so the VR HUD can poll them without React re-renders
  useEffect(() => { window.__gameScore = score }, [score])
  useEffect(() => { window.__gameLives = lives }, [lives])

  const handleScore = useCallback(() => {
    setScore(s => s + 10)
  }, [])

  const handleMiss = useCallback(() => {
    setLives(l => {
      const next = l - 1
      if (next <= 0) setGameOver(true)
      return Math.max(next, 0)
    })
  }, [])

  const handleReplay = () => {
    gameKey.current += 1
    setScore(0)
    window.__gameScore = 0
    setLives(3)
    window.__gameLives = 3
    setGameOver(false)
  }

  const handleEnterVR = () => {
    setGameStarted(true)
    store.enterVR()
  }

  const handleStartDesktop = () => {
    setGameStarted(true)
  }

  return (
    <div className="app-wrapper">
      {/* Ambient background particles */}
      <div className="bg-particles">
        {BG_PARTICLES.map(p => (
          <span key={p.id} style={{
            left: p.left,
            bottom: '-10px',
            width: p.size,
            height: p.size,
            animationDuration: p.animDuration,
            animationDelay: p.animDelay,
          }} />
        ))}
      </div>

      {/* Desktop HUD */}
      {gameStarted && !gameOver && (
        <div className="desktop-hud">
          <span className="hud-label">Score</span>
          <span className="hud-score">{score}</span>
          <div className="hud-lives">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className="life-icon">{i < lives ? '🍉' : '💀'}</span>
            ))}
          </div>
        </div>
      )}

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 1.6, 3], fov: 75 }}
        gl={{ antialias: true }}
        shadows
      >
        <XR store={store}>
          <Suspense fallback={null}>
            {gameStarted && (
              <Game
                key={gameKey.current}
                onScore={handleScore}
                onMiss={handleMiss}
                gameOver={gameOver}
              />
            )}
          </Suspense>
        </XR>
      </Canvas>

      {/* Landing overlay */}
      {!gameStarted && (
        <div className="overlay">
          <h1 className="game-title">🍉 Fruit Ninja VR</h1>
          <p className="game-subtitle">Slice &amp; Dice in Virtual Reality</p>
          <div style={{ display: 'flex', gap: '16px', pointerEvents: 'all' }}>
            <button id="enter-vr-btn" className="enter-vr-btn" onClick={handleEnterVR}>
              ⚡ Enter VR
            </button>
            <button id="play-desktop-btn" className="enter-vr-btn" style={{ background: 'linear-gradient(135deg, #ff4081, #ff6d00)', boxShadow: '0 0 30px rgba(255,64,129,0.5)' }} onClick={handleStartDesktop}>
              🖱️ Play Desktop
            </button>
          </div>
          <p className="instructions">
            VR: Swing your controllers to slice fruits.<br/>
            Desktop: Click on fruits to slice them.<br/>
            Don't miss — you only have 3 lives!
          </p>
        </div>
      )}

      {/* Game Over */}
      {gameOver && (
        <div className="game-over-overlay">
          <h2 className="game-over-title">💀 Game Over</h2>
          <p className="game-over-score">Final Score: {score}</p>
          <button id="replay-btn" className="replay-btn" onClick={handleReplay}>
            🔄 Play Again
          </button>
        </div>
      )}
    </div>
  )
}
