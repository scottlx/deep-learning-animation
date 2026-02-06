import { useState, useCallback } from 'react'
import Network, { TrainingStats } from './components/Network/Network'
import Controls from './components/Controls/Controls'
import Tutorial from './components/Tutorial'
import './styles/App.css'

interface NetworkConfig {
  inputNodes: number
  hiddenLayers: number[]
  outputNodes: number
}

function App() {
  const [config, setConfig] = useState<NetworkConfig>({
    inputNodes: 3,
    hiddenLayers: [4, 4],
    outputNodes: 2
  })

  const [isAnimating, setIsAnimating] = useState(false)
  const [learningRate, setLearningRate] = useState(0.1)
  const [animationSpeed, setAnimationSpeed] = useState(1)
  const [trainingMode, setTrainingMode] = useState(false)
  const [stats, setStats] = useState<TrainingStats>({
    epoch: 0,
    loss: 0,
    accuracy: 0,
    totalForwardPasses: 0,
    totalBackprops: 0
  })
  const [showTutorial, setShowTutorial] = useState(false)

  const handleStatsUpdate = useCallback((newStats: TrainingStats) => {
    setStats(newStats)
  }, [])

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-text">
            <h1>神经网络动画演示</h1>
            <p>Interactive Neural Network Visualization</p>
          </div>
          <button 
            className="help-btn"
            onClick={() => setShowTutorial(true)}
            title="Open Tutorial"
          >
            <span>?</span>
          </button>
        </div>
      </header>
      
      <main className="main">
        <Network 
          config={config}
          isAnimating={isAnimating}
          setIsAnimating={setIsAnimating}
          learningRate={learningRate}
          animationSpeed={animationSpeed}
          trainingMode={trainingMode}
          onStatsUpdate={handleStatsUpdate}
        />
        
        <Controls
          config={config}
          setConfig={setConfig}
          isAnimating={isAnimating}
          setIsAnimating={setIsAnimating}
          learningRate={learningRate}
          setLearningRate={setLearningRate}
          animationSpeed={animationSpeed}
          setAnimationSpeed={setAnimationSpeed}
          trainingMode={trainingMode}
          setTrainingMode={setTrainingMode}
          stats={stats}
        />
      </main>
      
      <footer className="footer">
        <p>Press <kbd>Space</kbd> to Play/Pause | <kbd>R</kbd> to Reset | <kbd>S</kbd> for Step | Click <kbd>?</kbd> for Tutorial</p>
      </footer>

      <Tutorial
        isOpen={showTutorial}
        onClose={() => setShowTutorial(false)}
      />
    </div>
  )
}

export default App
