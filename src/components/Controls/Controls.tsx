import { useState } from 'react'
import './Controls.css'

interface NetworkConfig {
  inputNodes: number
  hiddenLayers: number[]
  outputNodes: number
}

interface TrainingStats {
  epoch: number
  loss: number
  accuracy: number
  totalForwardPasses: number
  totalBackprops: number
}

interface ControlsProps {
  config: NetworkConfig
  setConfig: React.Dispatch<React.SetStateAction<NetworkConfig>>
  isAnimating: boolean
  setIsAnimating: (value: boolean) => void
  learningRate: number
  setLearningRate: (value: number) => void
  animationSpeed: number
  setAnimationSpeed: (value: number) => void
  trainingMode?: boolean
  setTrainingMode?: (value: boolean) => void
  stats?: TrainingStats
  onStep?: () => void
  onReset?: () => void
}

export default function Controls({
  config,
  setConfig,
  isAnimating,
  setIsAnimating,
  learningRate,
  setLearningRate,
  animationSpeed,
  setAnimationSpeed,
  trainingMode = false,
  setTrainingMode,
  stats,
  onStep,
  onReset
}: ControlsProps) {
  const [presets] = useState([
    { name: 'Simple', config: { inputNodes: 2, hiddenLayers: [3], outputNodes: 1 } },
    { name: 'Medium', config: { inputNodes: 3, hiddenLayers: [4, 4], outputNodes: 2 } },
    { name: 'Complex', config: { inputNodes: 4, hiddenLayers: [6, 5, 4], outputNodes: 2 } },
    { name: 'Deep', config: { inputNodes: 4, hiddenLayers: [8, 6, 4, 3], outputNodes: 2 } },
  ])

  const handlePresetChange = (presetConfig: NetworkConfig) => {
    setConfig(presetConfig)
    setIsAnimating(false)
    onReset?.()
  }

  const addHiddenLayer = () => {
    if (config.hiddenLayers.length < 4) {
      setConfig({
        ...config,
        hiddenLayers: [...config.hiddenLayers, 4]
      })
    }
  }

  const removeHiddenLayer = () => {
    if (config.hiddenLayers.length > 0) {
      setConfig({
        ...config,
        hiddenLayers: config.hiddenLayers.slice(0, -1)
      })
    }
  }

  return (
    <aside className="controls">
      <section className="control-section">
        <h3>Presets</h3>
        <div className="preset-buttons">
          {presets.map(preset => (
            <button
              key={preset.name}
              className="preset-btn"
              onClick={() => handlePresetChange(preset.config)}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </section>

      <section className="control-section">
        <h3>Architecture</h3>
        
        <div className="control-row">
          <label>Input Nodes</label>
          <div className="control-buttons">
            <button 
              onClick={() => setConfig({...config, inputNodes: Math.max(1, config.inputNodes - 1)})}
              disabled={config.inputNodes <= 1}
            >
              -
            </button>
            <span>{config.inputNodes}</span>
            <button 
              onClick={() => setConfig({...config, inputNodes: Math.min(8, config.inputNodes + 1)})}
              disabled={config.inputNodes >= 8}
            >
              +
            </button>
          </div>
        </div>

        <div className="control-row">
          <label>Hidden Layers</label>
          <div className="control-buttons">
            <button onClick={removeHiddenLayer} disabled={config.hiddenLayers.length === 0}>
              -
            </button>
            <span>{config.hiddenLayers.length}</span>
            <button onClick={addHiddenLayer} disabled={config.hiddenLayers.length >= 4}>
              +
            </button>
          </div>
        </div>

        {config.hiddenLayers.map((size, idx) => (
          <div key={idx} className="control-row nested">
            <label>Layer {idx + 1}</label>
            <div className="control-buttons">
              <button 
                onClick={() => {
                  const newLayers = [...config.hiddenLayers]
                  newLayers[idx] = Math.max(2, newLayers[idx] - 1)
                  setConfig({...config, hiddenLayers: newLayers})
                }}
                disabled={size <= 2}
              >
                -
              </button>
              <span>{size}</span>
              <button 
                onClick={() => {
                  const newLayers = [...config.hiddenLayers]
                  newLayers[idx] = Math.min(10, newLayers[idx] + 1)
                  setConfig({...config, hiddenLayers: newLayers})
                }}
                disabled={size >= 10}
              >
                +
              </button>
            </div>
          </div>
        ))}

        <div className="control-row">
          <label>Output Nodes</label>
          <div className="control-buttons">
            <button 
              onClick={() => setConfig({...config, outputNodes: Math.max(1, config.outputNodes - 1)})}
              disabled={config.outputNodes <= 1}
            >
              -
            </button>
            <span>{config.outputNodes}</span>
            <button 
              onClick={() => setConfig({...config, outputNodes: Math.min(4, config.outputNodes + 1)})}
              disabled={config.outputNodes >= 4}
            >
              +
            </button>
          </div>
        </div>
      </section>

      <section className="control-section">
        <h3>Training Control</h3>
        
        <div className="control-row training-buttons">
          <button 
            className={`play-btn ${isAnimating ? 'active' : ''}`}
            onClick={() => setIsAnimating(!isAnimating)}
          >
            {isAnimating ? '⏸ Pause' : '▶ Play'}
          </button>
          
          {onStep && (
            <button 
              className="step-btn"
              onClick={onStep}
              disabled={isAnimating}
              title="Execute one training step"
            >
              ⏭ Step
            </button>
          )}
          
          {onReset && (
            <button 
              className="reset-btn"
              onClick={onReset}
              title="Reset network weights"
            >
              ↺ Reset
            </button>
          )}
        </div>

        <div className="control-row">
          <label>Speed</label>
          <input
            type="range"
            min="0.25"
            max="4"
            step="0.25"
            value={animationSpeed}
            onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
          />
          <span className="value-label">{animationSpeed.toFixed(2)}x</span>
        </div>

        <div className="control-row">
          <label>Learning Rate</label>
          <input
            type="range"
            min="0.001"
            max="1"
            step="0.001"
            value={learningRate}
            onChange={(e) => setLearningRate(parseFloat(e.target.value))}
          />
          <span className="value-label">{learningRate.toFixed(3)}</span>
        </div>

        {setTrainingMode && (
          <div className="control-row training-toggle">
            <label>Training Mode</label>
            <button 
              className={`toggle-btn ${trainingMode ? 'active' : ''}`}
              onClick={() => setTrainingMode(!trainingMode)}
            >
              {trainingMode ? 'ON' : 'OFF'}
            </button>
          </div>
        )}
      </section>

      {stats && (
        <section className="control-section stats">
          <h3>Statistics</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Epoch</span>
              <span className="stat-value">{stats.epoch}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Loss</span>
              <span className="stat-value loss">{stats.loss.toFixed(4)}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Accuracy</span>
              <span className="stat-value">{(stats.accuracy * 100).toFixed(1)}%</span>
            </div>
          </div>
          <div className="stats-detail">
            <span>Forward: {stats.totalForwardPasses}</span>
            <span>Backprop: {stats.totalBackprops}</span>
          </div>
        </section>
      )}

      <section className="control-section info">
        <h3>Network Info</h3>
        <div className="info-content">
          <p><strong>Layers:</strong> {1 + config.hiddenLayers.length + 1}</p>
          <p><strong>Total Nodes:</strong> {config.inputNodes + config.hiddenLayers.reduce((a, b) => a + b, 0) + config.outputNodes}</p>
          <p><strong>Connections:</strong> {config.inputNodes * (config.hiddenLayers[0] || config.outputNodes) + config.hiddenLayers.reduce((sum, size, idx) => {
            const nextSize = config.hiddenLayers[idx + 1] || config.outputNodes
            return sum + size * nextSize
          }, 0)}</p>
          <p><strong>Parameters:</strong> {(config.inputNodes * (config.hiddenLayers[0] || config.outputNodes) + config.hiddenLayers.reduce((sum, size, idx) => {
            const nextSize = config.hiddenLayers[idx + 1] || config.outputNodes
            return sum + size * nextSize
          }, 0) + (config.hiddenLayers.reduce((a, b) => a + b, 0) + config.outputNodes)).toLocaleString()}</p>
        </div>
      </section>
    </aside>
  )
}
