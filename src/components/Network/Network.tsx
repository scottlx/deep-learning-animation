import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Neuron from '../Neuron/Neuron'
import Connection, { AnimationType } from '../Connection/Connection'
import Tooltip from '../Tooltip/Tooltip'
import './Network.css'

export type AnimationPhase = 'idle' | 'forward' | 'backward' | 'updating'

export interface TrainingStats {
  epoch: number
  loss: number
  accuracy: number
  totalForwardPasses: number
  totalBackprops: number
}

interface NetworkConfig {
  inputNodes: number
  hiddenLayers: number[]
  outputNodes: number
}

interface NetworkProps {
  config: NetworkConfig
  isAnimating: boolean
  setIsAnimating?: (value: boolean) => void
  learningRate: number
  animationSpeed: number
  trainingMode?: boolean
  onStep?: () => void
  onReset?: () => void
  onStatsUpdate?: (stats: TrainingStats) => void
}

interface NodePosition {
  layer: number
  index: number
  x: number
  y: number
}

interface ConnectionAnimState {
  layer: number
  fromNode: number
  toNode: number
  type: AnimationType
}

export default function Network({ 
  config, 
  isAnimating, 
  setIsAnimating,
  learningRate,
  animationSpeed,
  trainingMode = false,
  onStep,
  onReset,
  onStatsUpdate
}: NetworkProps) {
  const [activations, setActivations] = useState<number[][]>([])
  const [weights, setWeights] = useState<number[][][]>([])
  const [nodePositions, setNodePositions] = useState<NodePosition[]>([])
  const [svgDimensions, setSvgDimensions] = useState({ width: 800, height: 500 })
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>('idle')
  const [forwardConnections, setForwardConnections] = useState<ConnectionAnimState[]>([])
  const [backwardConnections, setBackwardConnections] = useState<ConnectionAnimState[]>([])
  const [updatingConnections, setUpdatingConnections] = useState<ConnectionAnimState[]>([])
  const [nodeHighlights, setNodeHighlights] = useState<{layer: number, index: number}[]>([])
  const [stats, setStats] = useState<TrainingStats>({
    epoch: 0,
    loss: 0,
    accuracy: 0,
    totalForwardPasses: 0,
    totalBackprops: 0
  })
  const [tooltip, setTooltip] = useState<{
    visible: boolean
    x: number
    y: number
    content: { title: string; details: { label: string; value: string | number }[] }
  }>({
    visible: false,
    x: 0,
    y: 0,
    content: { title: '', details: [] }
  })
  
  const containerRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      const { width, height } = node.getBoundingClientRect()
      setSvgDimensions({ 
        width: Math.max(width, 600), 
        height: Math.max(height, 400) 
      })
    }
  }, [])

  const calculateLoss = (outputs: number[], targets: number[]) => {
    let sum = 0
    for (let i = 0; i < outputs.length; i++) {
      sum += Math.pow(outputs[i] - targets[i], 2)
    }
    return sum / outputs.length
  }

  const calculateAccuracy = (outputs: number[], targets: number[]) => {
    let correct = 0
    for (let i = 0; i < outputs.length; i++) {
      const predicted = outputs[i] > 0.5 ? 1 : 0
      if (predicted === targets[i]) correct++
    }
    return correct / outputs.length
  }

  const initializeNetwork = useCallback(() => {
    const allLayers = [config.inputNodes, ...config.hiddenLayers, config.outputNodes]
    const totalLayers = allLayers.length
    
    const newActivations = allLayers.map((count, layerIdx) => 
      Array(count).fill(0).map(() => Math.random() * 0.5)
    )
    
    const newWeights: number[][][] = []
    for (let l = 0; l < totalLayers - 1; l++) {
      const layerWeights: number[][] = []
      for (let i = 0; i < allLayers[l]; i++) {
        const nodeWeights: number[] = []
        for (let j = 0; j < allLayers[l + 1]; j++) {
          nodeWeights.push((Math.random() - 0.5) * 2)
        }
        layerWeights.push(nodeWeights)
      }
      newWeights.push(layerWeights)
    }

    const layerSpacing = svgDimensions.width / (totalLayers + 1)
    const positions: NodePosition[] = []
    
    allLayers.forEach((nodeCount, layerIdx) => {
      const nodeSpacing = svgDimensions.height / (nodeCount + 1)
      for (let i = 0; i < nodeCount; i++) {
        positions.push({
          layer: layerIdx,
          index: i,
          x: layerSpacing * (layerIdx + 1),
          y: nodeSpacing * (i + 1)
        })
      }
    })

    setActivations(newActivations)
    setWeights(newWeights)
    setNodePositions(positions)
    
    setStats({
      epoch: 0,
      loss: 0,
      accuracy: 0,
      totalForwardPasses: 0,
      totalBackprops: 0
    })
    
    onStatsUpdate?.({
      epoch: 0,
      loss: 0,
      accuracy: 0,
      totalForwardPasses: 0,
      totalBackprops: 0
    })
  }, [config, svgDimensions, onStatsUpdate])

  useEffect(() => {
    initializeNetwork()
  }, [initializeNetwork])

  useEffect(() => {
    const allLayers = [config.inputNodes, ...config.hiddenLayers, config.outputNodes]
    const totalLayers = allLayers.length
    
    const newActivations = allLayers.map((count, layerIdx) => 
      Array(count).fill(0).map(() => Math.random() * 0.5)
    )
    
    const newWeights: number[][][] = []
    for (let l = 0; l < totalLayers - 1; l++) {
      const layerWeights: number[][] = []
      for (let i = 0; i < allLayers[l]; i++) {
        const nodeWeights: number[] = []
        for (let j = 0; j < allLayers[l + 1]; j++) {
          nodeWeights.push((Math.random() - 0.5) * 2)
        }
        layerWeights.push(nodeWeights)
      }
      newWeights.push(layerWeights)
    }

    const layerSpacing = svgDimensions.width / (totalLayers + 1)
    const positions: NodePosition[] = []
    
    allLayers.forEach((nodeCount, layerIdx) => {
      const nodeSpacing = svgDimensions.height / (nodeCount + 1)
      for (let i = 0; i < nodeCount; i++) {
        positions.push({
          layer: layerIdx,
          index: i,
          x: layerSpacing * (layerIdx + 1),
          y: nodeSpacing * (i + 1)
        })
      }
    })

    setActivations(newActivations)
    setWeights(newWeights)
    setNodePositions(positions)
  }, [config, svgDimensions])

  const runForwardPass = useCallback(() => {
    const newActivations = activations.map(layer => [...layer])
    const totalLayers = newActivations.length

    for (let l = 0; l < totalLayers; l++) {
      const currentLayer = newActivations[l]
      for (let j = 0; j < currentLayer.length; j++) {
        if (l === 0) {
          currentLayer[j] = 0.5 + Math.sin(Date.now() / 1000 + j) * 0.3
        } else {
          let sum = 0
          const prevLayer = newActivations[l - 1]
          const layerWeights = weights[l - 1]
          for (let i = 0; i < prevLayer.length; i++) {
            if (layerWeights[i] && layerWeights[i][j] !== undefined) {
              sum += prevLayer[i] * layerWeights[i][j]
            }
          }
          currentLayer[j] = Math.tanh(sum)
        }
      }
    }

    setActivations(newActivations)
    setStats(prev => ({
      ...prev,
      totalForwardPasses: prev.totalForwardPasses + 1
    }))
    onStatsUpdate?.({
      ...stats,
      totalForwardPasses: stats.totalForwardPasses + 1
    })
  }, [activations, weights, stats, onStatsUpdate])

  useEffect(() => {
    if (!isAnimating || trainingMode) return

    const interval = setInterval(() => {
      runForwardPass()
    }, 500 / animationSpeed)

    return () => clearInterval(interval)
  }, [isAnimating, animationSpeed, trainingMode, runForwardPass])

  const runTrainingStep = useCallback(async () => {
    if (!trainingMode || animationPhase !== 'idle') return

    onStep?.()

    const allLayers = [config.inputNodes, ...config.hiddenLayers, config.outputNodes]
    const totalLayers = allLayers.length
    const newWeights = weights.map(layer => layer.map(node => [...node]))
    const newActivations = activations.map(layer => [...layer])

    const forwardConns: ConnectionAnimState[] = []
    const backwardConns: ConnectionAnimState[] = []
    const updateConns: ConnectionAnimState[] = []

    setAnimationPhase('forward')

    for (let l = 1; l < totalLayers; l++) {
      const prevLayer = newActivations[l - 1]
      const currentLayer = newActivations[l]
      const layerWeights = newWeights[l - 1]
      
      setNodeHighlights([{ layer: l - 1, index: -1 }])
      
      for (let i = 0; i < prevLayer.length; i++) {
        for (let j = 0; j < currentLayer.length; j++) {
          forwardConns.push({ layer: l - 1, fromNode: i, toNode: j, type: 'forward' })
        }
      }
    }
    
    setForwardConnections(forwardConns)
    
    await new Promise(resolve => setTimeout(resolve, 800 / animationSpeed))
    
    for (let l = 1; l < totalLayers; l++) {
      const prevLayer = newActivations[l - 1]
      const currentLayer = newActivations[l]
      
      for (let j = 0; j < currentLayer.length; j++) {
        let sum = 0
        for (let i = 0; i < prevLayer.length; i++) {
          sum += prevLayer[i] * newWeights[l - 1][i][j]
        }
        currentLayer[j] = Math.tanh(sum)
      }
      
      setNodeHighlights(
        Array(currentLayer.length).fill(0).map((_, idx) => ({ layer: l, index: idx }))
      )
      
      await new Promise(resolve => setTimeout(resolve, 600 / animationSpeed))
    }
    
    setForwardConnections([])
    setNodeHighlights([])

    const outputs = newActivations[totalLayers - 1]
    const targets = outputs.map((_, i) => i === 0 ? 0.8 : 0.2)
    const loss = calculateLoss(outputs, targets)
    const accuracy = calculateAccuracy(outputs, targets)
    
    const newStats = {
      epoch: stats.epoch + 1,
      loss,
      accuracy,
      totalForwardPasses: stats.totalForwardPasses + 1,
      totalBackprops: stats.totalBackprops + 1
    }
    
    setStats(newStats)
    onStatsUpdate?.(newStats)

    setAnimationPhase('backward')
    
    const errors: number[][] = []
    for (let l = totalLayers - 1; l >= 0; l--) {
      errors.push(Array(allLayers[l]).fill(0))
    }
    
    errors[totalLayers - 1] = outputs.map((a, i) => targets[i] - a)
    
    for (let l = totalLayers - 2; l >= 0; l--) {
      for (let i = 0; i < allLayers[l]; i++) {
        let errorSum = 0
        for (let j = 0; j < allLayers[l + 1]; j++) {
          errorSum += errors[l + 1][j] * newWeights[l][i][j]
        }
        errors[l][i] = errorSum
      }
    }
    
    for (let l = totalLayers - 2; l >= 0; l--) {
      for (let i = 0; i < allLayers[l]; i++) {
        for (let j = 0; j < allLayers[l + 1]; j++) {
          backwardConns.push({ layer: l, fromNode: j, toNode: i, type: 'backward' })
        }
      }
    }
    
    setBackwardConnections(backwardConns)
    
    await new Promise(resolve => setTimeout(resolve, 800 / animationSpeed))
    
    for (let l = totalLayers - 2; l >= 0; l--) {
      for (let i = 0; i < allLayers[l]; i++) {
        for (let j = 0; j < allLayers[l + 1]; j++) {
          const gradient = errors[l + 1][j] * Math.tanh(newActivations[l][i]) * learningRate
          newWeights[l][i][j] += gradient
          updateConns.push({ layer: l, fromNode: j, toNode: i, type: 'weight-update' })
        }
      }
      await new Promise(resolve => setTimeout(resolve, 300 / animationSpeed))
    }
    
    setBackwardConnections([])
    setUpdatingConnections(updateConns)
    
    await new Promise(resolve => setTimeout(resolve, 600 / animationSpeed))
    
    setUpdatingConnections([])
    setWeights(newWeights)
    setActivations(newActivations)
    setAnimationPhase('idle')
  }, [activations, weights, config, learningRate, animationSpeed, trainingMode, animationPhase, stats, onStep, onStatsUpdate])

  const handleReset = useCallback(() => {
    initializeNetwork()
    onReset?.()
  }, [initializeNetwork, onReset])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        if (!isAnimating) {
          setIsAnimating?.(true)
        } else {
          setIsAnimating?.(false)
        }
      } else if (e.code === 'KeyR') {
        handleReset()
      } else if (e.code === 'KeyS' && !isAnimating) {
        onStep?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isAnimating, onStep, handleReset, setIsAnimating])

  useEffect(() => {
    if (isAnimating && trainingMode && animationPhase === 'idle') {
      runTrainingStep()
    }
  }, [isAnimating, trainingMode, animationPhase, runTrainingStep])

  const getNodesInLayer = (layer: number) => 
    nodePositions.filter(n => n.layer === layer)

  const getActivationValue = (layer: number, index: number) => {
    if (activations[layer] && activations[layer][index] !== undefined) {
      return activations[layer][index]
    }
    return 0
  }

  const isNodeHighlighted = (layer: number, index: number) => {
    return nodeHighlights.some(h => h.layer === layer && (h.index === -1 || h.index === index))
  }

  const layerLabels = ['Input', ...config.hiddenLayers.map((_, i) => `Hidden ${i + 1}`), 'Output']

  return (
    <div ref={containerRef} className={`network-container ${animationPhase}`}>
      <AnimatePresence>
        {animationPhase !== 'idle' && (
          <motion.div 
            className="animation-indicator"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {animationPhase === 'forward' && '🔄 Forward Propagation'}
            {animationPhase === 'backward' && '⬅️ Backpropagation'}
            {animationPhase === 'updating' && '⚡ Weight Update'}
          </motion.div>
        )}
      </AnimatePresence>
      
      <svg 
        width="100%" 
        height="100%" 
        viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
        className="network-svg"
      >
        <defs>
          <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(99, 102, 241, 0.05)" />
            <stop offset="100%" stopColor="rgba(139, 92, 246, 0.05)" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        <rect
          x="0"
          y="0"
          width={svgDimensions.width}
          height={svgDimensions.height}
          fill="url(#bgGradient)"
        />

        <g className="connections-layer">
          {weights.map((layerWeights, l) =>
            layerWeights.map((nodeWeights, i) =>
              nodeWeights.map((weight, j) => {
                const startNode = getNodesInLayer(l).find(n => n.index === i)
                const endNode = getNodesInLayer(l + 1).find(n => n.index === j)
                if (!startNode || !endNode) return null
                
                const animType: AnimationType = 
                  forwardConnections.some(c => c.layer === l && c.fromNode === i && c.toNode === j) ? 'forward' :
                  backwardConnections.some(c => c.layer === l && c.fromNode === j && c.toNode === i) ? 'backward' :
                  updatingConnections.some(c => c.layer === l && c.fromNode === j && c.toNode === i) ? 'weight-update' :
                  'none'
                
                return (
                  <Connection
                    key={`conn-${l}-${i}-${j}`}
                    startX={startNode.x}
                    startY={startNode.y}
                    endX={endNode.x}
                    endY={endNode.y}
                    weight={weight}
                    animationType={animType}
                    delay={l * 0.1 + i * 0.02}
                    intensity={Math.abs(weight)}
                  />
                )
              })
            )
          )}
        </g>

        <g className="nodes-layer">
          {nodePositions.map((node) => {
            const layerNodes = getNodesInLayer(node.layer)
            const nodeIndex = layerNodes.indexOf(node)
            const activation = getActivationValue(node.layer, nodeIndex)
            const isInput = node.layer === 0
            const isOutput = node.layer === nodePositions.length - 1
            const isHighlighted = isNodeHighlighted(node.layer, nodeIndex)

            return (
              <Neuron
                key={`neuron-${node.layer}-${nodeIndex}`}
                x={node.x}
                y={node.y}
                activation={activation}
                label={`${layerLabels[node.layer]} ${nodeIndex + 1}`}
                isInput={isInput}
                isOutput={isOutput}
                isHighlighted={isHighlighted}
                layer={node.layer}
                index={nodeIndex}
                onHover={(info) => {
                  const layerType = isInput ? 'Input Layer' : isOutput ? 'Output Layer' : `Hidden Layer ${node.layer}`
                  setTooltip({
                    visible: true,
                    x: node.x + 60,
                    y: node.y - 40,
                    content: {
                      title: `${layerType} - Node ${nodeIndex + 1}`,
                      details: [
                        { label: 'Activation', value: activation.toFixed(4) },
                        { label: 'Layer', value: node.layer },
                        { label: 'Position', value: nodeIndex + 1 }
                      ]
                    }
                  })
                }}
              />
            )
          })}
        </g>
      </svg>

      <div className="network-legend">
        <div className="legend-item">
          <span className="legend-color positive"></span>
          <span>Positive Weight</span>
        </div>
        <div className="legend-item">
          <span className="legend-color negative"></span>
          <span>Negative Weight</span>
        </div>
        <div className="legend-item">
          <span className="legend-color signal"></span>
          <span>Signal Flow →</span>
        </div>
        <div className="legend-item">
          <span className="legend-color error"></span>
          <span>Error Flow ←</span>
        </div>
      </div>

      <Tooltip
        visible={tooltip.visible}
        x={tooltip.x}
        y={tooltip.y}
        content={tooltip.content}
      />
    </div>
  )
}
