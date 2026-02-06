import { useState, useMemo } from 'react'

interface NetworkStats {
  totalParams: number
  layerBreakdown: { layer: string; params: number; percent: number }[]
  weightStats: { mean: number; std: number; min: number; max: number; zeroPct: number }
  biasStats: { mean: number; std: number; min: number; max: number }
  gradientStats: { mean: number; std: number; min: number; max: number }
  memoryKB: number
}

function ParameterStats() {
  const [layers, setLayers] = useState([784, 128, 64, 10])
  const [includeBias, setIncludeBias] = useState(true)
  const [updateTrigger, setUpdateTrigger] = useState(0)

  const stats: NetworkStats = useMemo(() => {
    const weightMatrices = layers.length - 1
    const totalWeights = layers.slice(0, -1).reduce((sum, n, i) => sum + n * layers[i + 1], 0)
    const totalBiases = includeBias ? layers.slice(1).reduce((sum, n) => sum + n, 0) : 0
    const totalParams = totalWeights + totalBiases

    const layerBreakdown = layers.slice(1).map((n, i) => {
      const wParams = layers[i] * n
      const bParams = includeBias ? n : 0
      const layerParams = wParams + bParams
      return {
        layer: `Layer ${i + 1}`,
        params: layerParams,
        percent: layerParams / totalParams * 100
      }
    })

    const weightValues: number[] = []
    for (let i = 0; i < weightMatrices; i++) {
      const fanIn = layers[i]
      const fanOut = layers[i + 1]
      for (let j = 0; j < fanOut; j++) {
        for (let k = 0; k < fanIn; k++) {
          weightValues.push((Math.random() - 0.5) * 2)
        }
      }
    }

    const weightStats = {
      mean: (weightValues.reduce((a, b) => a + b, 0) / weightValues.length).toFixed(4),
      std: Math.sqrt(weightValues.reduce((sum, w) => sum + Math.pow(w - 0, 2), 0) / weightValues.length).toFixed(4),
      min: Math.min(...weightValues).toFixed(4),
      max: Math.max(...weightValues).toFixed(4),
      zeroPct: ((weightValues.filter(w => Math.abs(w) < 0.01).length / weightValues.length) * 100).toFixed(1)
    }

    const biasValues = Array(includeBias ? layers.slice(1).reduce((a, b) => a + b, 0) : 0).fill(0).map(() => (Math.random() - 0.5) * 0.1)
    const biasStats = {
      mean: biasValues.length > 0 ? (biasValues.reduce((a, b) => a + b, 0) / biasValues.length).toFixed(4) : '0.0000',
      std: biasValues.length > 0 ? Math.sqrt(biasValues.reduce((sum, b) => sum + Math.pow(b - 0, 2), 0) / biasValues.length).toFixed(4) : '0.0000',
      min: biasValues.length > 0 ? Math.min(...biasValues).toFixed(4) : '0.0000',
      max: biasValues.length > 0 ? Math.max(...biasValues).toFixed(4) : '0.0000'
    }

    const gradValues = weightValues.map(() => (Math.random() - 0.5) * 0.5)
    const gradientStats = {
      mean: (gradValues.reduce((a, b) => a + b, 0) / gradValues.length).toFixed(4),
      std: Math.sqrt(gradValues.reduce((sum, g) => sum + Math.pow(g - 0, 2), 0) / gradValues.length).toFixed(4),
      min: Math.min(...gradValues).toFixed(4),
      max: Math.max(...gradValues).toFixed(4)
    }

    return {
      totalParams,
      layerBreakdown,
      weightStats: { ...weightStats, mean: parseFloat(weightStats.mean), std: parseFloat(weightStats.std), min: parseFloat(weightStats.min), max: parseFloat(weightStats.max), zeroPct: parseFloat(weightStats.zeroPct) },
      biasStats: { ...biasStats, mean: parseFloat(biasStats.mean), std: parseFloat(biasStats.std), min: parseFloat(biasStats.min), max: parseFloat(biasStats.max) },
      gradientStats: { ...gradientStats, mean: parseFloat(gradientStats.mean), std: parseFloat(gradientStats.std), min: parseFloat(gradientStats.min), max: parseFloat(gradientStats.max) },
      memoryKB: totalParams * 4 / 1024
    }
  }, [layers, includeBias, updateTrigger])

  const addLayer = () => {
    const newLayers = [...layers]
    const lastLayer = newLayers[newLayers.length - 1]
    newLayers.splice(newLayers.length - 1, 0, Math.max(8, Math.floor(lastLayer / 2)))
    setLayers(newLayers)
    setUpdateTrigger(t => t + 1)
  }

  const removeLayer = () => {
    if (layers.length > 2) {
      const newLayers = [...layers]
      newLayers.splice(newLayers.length - 2, 1)
      setLayers(newLayers)
      setUpdateTrigger(t => t + 1)
    }
  }

  const formatNumber = (n: number): string => {
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M'
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K'
    return n.toString()
  }

  return (
    <div className="parameter-stats">
      <div className="ps-header">
        <h2>Network Parameter Statistics</h2>
        <p>Real-time analysis of neural network parameters</p>
      </div>

      <div className="ps-controls">
        <div className="ps-layer-config">
          <h3>Network Architecture</h3>
          <div className="ps-layers">
            {layers.map((size, i) => (
              <div key={i} className="ps-layer">
                <span className="layer-type">{i === 0 ? 'Input' : i === layers.length - 1 ? 'Output' : `Hidden ${i}`}</span>
                <input
                  type="number"
                  value={size}
                  min="4"
                  max="1024"
                  onChange={(e) => {
                    const newLayers = [...layers]
                    newLayers[i] = parseInt(e.target.value) || 4
                    setLayers(newLayers)
                    setUpdateTrigger(t => t + 1)
                  }}
                />
                {i < layers.length - 1 && <span className="arrow">→</span>}
              </div>
            ))}
          </div>
          <div className="ps-layer-actions">
            <button onClick={addLayer} disabled={layers.length >= 6}>+ Add Layer</button>
            <button onClick={removeLayer} disabled={layers.length <= 2}>- Remove Layer</button>
          </div>
        </div>

        <div className="ps-options">
          <label>
            <input
              type="checkbox"
              checked={includeBias}
              onChange={(e) => setIncludeBias(e.target.checked)}
            />
            Include Bias Terms
          </label>
          <button onClick={() => setUpdateTrigger(t => t + 1)}>Refresh Stats</button>
        </div>
      </div>

      <div className="ps-overview">
        <div className="ps-card overview">
          <h3>Overview</h3>
          <div className="ps-metric">
            <span className="metric-value">{formatNumber(stats.totalParams)}</span>
            <span className="metric-label">Total Parameters</span>
          </div>
          <div className="ps-metric">
            <span className="metric-value">{layers.length - 1}</span>
            <span className="metric-label">Weight Matrices</span>
          </div>
          <div className="ps-metric">
            <span className="metric-value">{stats.memoryKB.toFixed(2)} KB</span>
            <span className="metric-label">Memory (FP32)</span>
          </div>
        </div>

        <div className="ps-card">
          <h3>Weight Distribution</h3>
          <div className="ps-stats-grid">
            <div className="ps-stat">
              <span className="stat-label">Mean</span>
              <span className="stat-value">{stats.weightStats.mean.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Std Dev</span>
              <span className="stat-value">{stats.weightStats.std.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Min</span>
              <span className="stat-value">{stats.weightStats.min.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Max</span>
              <span className="stat-value">{stats.weightStats.max.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Near Zero</span>
              <span className="stat-value">{stats.weightStats.zeroPct}%</span>
            </div>
          </div>
        </div>

        <div className="ps-card">
          <h3>Bias Distribution</h3>
          <div className="ps-stats-grid">
            <div className="ps-stat">
              <span className="stat-label">Mean</span>
              <span className="stat-value">{stats.biasStats.mean.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Std Dev</span>
              <span className="stat-value">{stats.biasStats.std.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Min</span>
              <span className="stat-value">{stats.biasStats.min.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Max</span>
              <span className="stat-value">{stats.biasStats.max.toFixed(4)}</span>
            </div>
          </div>
        </div>

        <div className="ps-card">
          <h3>Gradient Statistics</h3>
          <div className="ps-stats-grid">
            <div className="ps-stat">
              <span className="stat-label">Mean</span>
              <span className="stat-value">{stats.gradientStats.mean.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Std Dev</span>
              <span className="stat-value">{stats.gradientStats.std.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Min</span>
              <span className="stat-value">{stats.gradientStats.min.toFixed(4)}</span>
            </div>
            <div className="ps-stat">
              <span className="stat-label">Max</span>
              <span className="stat-value">{stats.gradientStats.max.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="ps-breakdown">
        <h3>Layer Breakdown</h3>
        <div className="ps-bar-chart">
          {stats.layerBreakdown.map((layer, i) => (
            <div key={i} className="ps-bar-row">
              <div className="ps-bar-label">
                <span>{layer.layer}</span>
                <span>{formatNumber(layer.params)} params</span>
              </div>
              <div className="ps-bar-container">
                <div
                  className="ps-bar"
                  style={{ width: `${layer.percent}%` }}
                />
                <span className="ps-bar-percent">{layer.percent}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ps-visualization">
        <h3>Parameter Distribution</h3>
        <svg viewBox="0 0 400 150" className="ps-histogram">
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00c8a0" />
              <stop offset="100%" stopColor="#006644" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
            const barHeight = Math.random() * 100
            const x = i * 50 + 5
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={130 - barHeight}
                  width={40}
                  height={barHeight}
                  fill="url(#barGradient)"
                  rx={4}
                />
                <text x={x + 20} y={148} textAnchor="middle" fontSize="10" fill="#888">
                  {`${(i - 4) * 0.5}`}
                </text>
              </g>
            )
          })}
          <line x1="0" y1="130" x2="400" y2="130" stroke="#444" strokeWidth="2" />
        </svg>
        <div className="ps-viz-labels">
          <span>-1.0</span>
          <span>Weight Value</span>
          <span>+1.0</span>
        </div>
      </div>

      <div className="ps-summary">
        <h3>Model Size Reference</h3>
        <table className="ps-reference">
          <thead>
            <tr>
              <th>Model</th>
              <th>Parameters</th>
              <th>Memory</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>LeNet-5</td>
              <td>~60K</td>
              <td>~240 KB</td>
            </tr>
            <tr>
              <td>AlexNet</td>
              <td>~60M</td>
              <td>~240 MB</td>
            </tr>
            <tr>
              <td>VGG-16</td>
              <td>~138M</td>
              <td>~552 MB</td>
            </tr>
            <tr>
              <td>BERT-Base</td>
              <td>~110M</td>
              <td>~440 MB</td>
            </tr>
            <tr>
              <td>GPT-2</td>
              <td>~1.5B</td>
              <td>~6 GB</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ParameterStats
