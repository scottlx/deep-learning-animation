import { useState, useEffect, useRef } from 'react'

type InitMethod = 'zeros' | 'random' | 'uniform' | 'xavier' | 'he'

interface InitInfo {
  name: string
  formula: string
  description: string
  pros: string[]
  cons: string[]
}

const initMethods: Record<InitMethod, InitInfo> = {
  zeros: {
    name: 'Zero Initialization',
    formula: 'W = 0',
    description: 'All weights set to zero',
    pros: ['Simple', 'Symmetric outputs'],
    cons: ['All neurons learn same features', 'Gradient death']
  },
  random: {
    name: 'Random (Large)',
    formula: 'W ~ Uniform(-1, 1)',
    description: 'Random weights in large range',
    pros: ['Breaks symmetry'],
    cons: ['Saturated activations', 'Unstable training']
  },
  uniform: {
    name: 'Small Random',
    formula: 'W ~ Uniform(-0.01, 0.01)',
    description: 'Small random weights',
    pros: ['Breaks symmetry', 'Stable forward pass'],
    cons: ['Vanishing gradients', 'Slow convergence']
  },
  xavier: {
    name: 'Xavier/Glorot',
    formula: 'W ~ N(0, √(2/(fan_in + fan_out)))',
    description: 'Variance scales with fan-in/out',
    pros: ['Good for tanh/sigmoid', 'Stable variance'],
    cons: ['Not optimal for ReLU']
  },
  he: {
    name: 'He Initialization',
    formula: 'W ~ N(0, √(2/fan_in))',
    description: 'Optimized for ReLU networks',
    pros: ['Optimal for ReLU', 'Fast convergence'],
    cons: ['Suboptimal for tanh/sigmoid']
  }
}

function WeightInitialization() {
  const [method, setMethod] = useState<InitMethod>('xavier')
  const [inputSize, setInputSize] = useState(4)
  const [layerNeurons, setLayerNeurons] = useState(4)
  const [weights, setWeights] = useState<number[][]>([])
  const [animating, setAnimating] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const info = initMethods[method]
  const variance = weights.length > 0 ? (weights.flat().reduce((sum, w) => sum + w * w, 0) / weights.flat().length).toFixed(4) : '0.0000'

  const generateWeights = (method: InitMethod, fanIn: number, fanOut: number): number[][] => {
    const matrix: number[][] = []
    const scale = method === 'zeros' ? 0 :
                   method === 'random' ? 1 :
                   method === 'uniform' ? 0.01 :
                   method === 'xavier' ? Math.sqrt(2 / (fanIn + fanOut)) :
                   Math.sqrt(2 / fanIn)

    for (let i = 0; i < fanOut; i++) {
      const row: number[] = []
      for (let j = 0; j < fanIn; j++) {
        if (method === 'zeros') {
          row.push(0)
        } else if (method === 'random' || method === 'uniform') {
          row.push((Math.random() - 0.5) * 2 * scale)
        } else {
          const u1 = Math.random()
          const u2 = Math.random()
          const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
          row.push(z0 * scale)
        }
      }
      matrix.push(row)
    }
    return matrix
  }

  useEffect(() => {
    setWeights(generateWeights(method, inputSize, layerNeurons))
  }, [method, inputSize, layerNeurons])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const cellSize = 32
    const gap = 2
    const width = (inputSize + layerNeurons) * (cellSize + gap) + 40
    const height = layerNeurons * (cellSize + gap) + 40
    canvas.width = width
    canvas.height = height

    ctx.fillStyle = '#0f0f1a'
    ctx.fillRect(0, 0, width, height)

    const maxVal = Math.max(...weights.flat().map(Math.abs), 0.1)

    const drawWeight = (row: number, col: number, alpha: number = 1) => {
      const value = weights[row][col]
      const intensity = Math.abs(value) / maxVal
      const isPositive = value > 0

      const x = col * (cellSize + gap) + 10
      const y = row * (cellSize + gap) + 30

      const gradient = ctx.createLinearGradient(x, y, x + cellSize, y + cellSize)
      if (isPositive) {
        gradient.addColorStop(0, `rgba(0, 200, 150, ${alpha * intensity})`)
        gradient.addColorStop(1, `rgba(0, 255, 200, ${alpha * intensity})`)
      } else {
        gradient.addColorStop(0, `rgba(255, 100, 100, ${alpha * intensity})`)
        gradient.addColorStop(1, `rgba(255, 150, 150, ${alpha * intensity})`)
      }

      ctx.fillStyle = gradient
      ctx.fillRect(x, y, cellSize, cellSize)

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`
      ctx.font = '10px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(value.toFixed(2), x + cellSize / 2, y + cellSize / 2 + 3)
    }

    if (animating) {
      let step = 0
      const totalSteps = inputSize * layerNeurons
      const interval = setInterval(() => {
        ctx.fillStyle = '#1a1a2e'
        ctx.fillRect(0, 0, width, height)

        for (let i = 0; i < layerNeurons; i++) {
          for (let j = 0; j < inputSize; j++) {
            const idx = i * inputSize + j
            const alpha = idx <= step ? 1 : 0.2
            if (alpha > 0.2) {
              drawWeight(i, j, alpha)
            }
          }
        }

        step++
        if (step > totalSteps) {
          clearInterval(interval)
          setAnimating(false)
        }
      }, 30)
    } else {
      weights.forEach((row, i) => {
        row.forEach((_, j) => {
          drawWeight(i, j)
        })
      })
    }
  }, [weights, inputSize, layerNeurons, animating])

  return (
    <div className="weight-initialization">
      <div className="wi-header">
        <h2>Weight Initialization</h2>
        <p>How initial weights affect neural network training</p>
      </div>

      <div className="wi-controls">
        <div className="wi-control-group">
          <label>Initialization Method:</label>
          <select value={method} onChange={(e) => setMethod(e.target.value as InitMethod)}>
            {Object.entries(initMethods).map(([key, info]) => (
              <option key={key} value={key}>{info.name}</option>
            ))}
          </select>
        </div>

        <div className="wi-control-group">
          <label>Input Features:</label>
          <input
            type="range"
            min="2"
            max="8"
            value={inputSize}
            onChange={(e) => setInputSize(parseInt(e.target.value))}
          />
          <span>{inputSize}</span>
        </div>

        <div className="wi-control-group">
          <label>Hidden Neurons:</label>
          <input
            type="range"
            min="2"
            max="8"
            value={layerNeurons}
            onChange={(e) => setLayerNeurons(parseInt(e.target.value))}
          />
          <span>{layerNeurons}</span>
        </div>

        <button onClick={() => {
          setWeights(generateWeights(method, inputSize, layerNeurons))
          setAnimating(true)
        }}>
          Regenerate Weights
        </button>
      </div>

      <div className="wi-content">
        <div className="wi-info">
          <div className="wi-formula">
            <h3>{info.name}</h3>
            <code>{info.formula}</code>
          </div>
          <p className="wi-description">{info.description}</p>

          <div className="wi-analysis">
            <div className="wi-pros">
              <h4>✓ Pros</h4>
              <ul>{info.pros.map(p => <li key={p}>{p}</li>)}</ul>
            </div>
            <div className="wi-cons">
              <h4>✗ Cons</h4>
              <ul>{info.cons.map(c => <li key={c}>{c}</li>)}</ul>
            </div>
          </div>

          <div className="wi-stats">
            <div className="wi-stat">
              <span>Variance:</span>
              <code>{variance}</code>
            </div>
            <div className="wi-stat">
              <span>Fan-in:</span>
              <code>{inputSize}</code>
            </div>
            <div className="wi-stat">
              <span>Fan-out:</span>
              <code>{layerNeurons}</code>
            </div>
          </div>
        </div>

        <div className="wi-visualization">
          <canvas ref={canvasRef} className="wi-canvas" />

          <div className="wi-legend">
            <div className="legend-item">
              <span className="legend-color positive"></span>
              <span>Positive weights</span>
            </div>
            <div className="legend-item">
              <span className="legend-color negative"></span>
              <span>Negative weights</span>
            </div>
            <div className="legend-item">
              <span className="legend-color zero"></span>
              <span>Near zero</span>
            </div>
          </div>
        </div>

        <div className="wi-comparison">
          <h3>Initialization Comparison</h3>
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Method</th>
                <th>Best For</th>
                <th>Variance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className={method === 'zeros' ? 'selected' : ''}>
                <td>Zero</td>
                <td>Bias terms only</td>
                <td>0</td>
                <td className="bad">❌ Avoid</td>
              </tr>
              <tr className={method === 'random' ? 'selected' : ''}>
                <td>Random Large</td>
                <td>Deprecated</td>
                <td>~0.33</td>
                <td className="bad">❌ Avoid</td>
              </tr>
              <tr className={method === 'uniform' ? 'selected' : ''}>
                <td>Small Random</td>
                <td>Very shallow nets</td>
                <td>~0.000033</td>
                <td className="warn">⚠️ Limited</td>
              </tr>
              <tr className={method === 'xavier' ? 'selected' : ''}>
                <td>Xavier</td>
                <td>Tanh, Sigmoid</td>
                <td>~0.5</td>
                <td className="good">✓ Recommended</td>
              </tr>
              <tr className={method === 'he' ? 'selected' : ''}>
                <td>He</td>
                <td>ReLU</td>
                <td>~1.0</td>
                <td className="good">✓ Recommended</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="wi-practice">
        <h3>💡 Best Practices</h3>
        <ul>
          <li><strong>ReLU networks:</strong> Use He initialization (Kaiming)</li>
          <li><strong>Tanh/Sigmoid networks:</strong> Use Xavier initialization</li>
          <li><strong>BatchNorm:</strong> Initialization matters less with BatchNorm</li>
          <li><strong>Residual networks:</strong> He initialization works well</li>
        </ul>
      </div>
    </div>
  )
}

export default WeightInitialization
