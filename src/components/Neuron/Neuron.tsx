import { useState } from 'react'
import { motion } from 'framer-motion'
import './Neuron.css'

interface NeuronProps {
  x: number
  y: number
  size?: number
  activation?: number
  label?: string
  isInput?: boolean
  isOutput?: boolean
  isHighlighted?: boolean
  onHover?: (info: { layer: number; index: number; activation: number }) => void
  layer?: number
  index?: number
}

export default function Neuron({
  x,
  y,
  size = 40,
  activation = 0,
  label,
  isInput = false,
  isOutput = false,
  isHighlighted = false,
  onHover,
  layer = 0,
  index = 0
}: NeuronProps) {
  const [isHovered, setIsHovered] = useState(false)

  const getActivationColor = (value: number) => {
    if (isInput) return `hsl(${200 + value * 60}, 70%, 50%)`
    const intensity = Math.abs(value)
    if (value >= 0) {
      return `rgba(16, 185, 129, ${0.3 + intensity * 0.7})`
    } else {
      return `rgba(239, 68, 68, ${0.3 + intensity * 0.7})`
    }
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
    onHover?.({ layer, index, activation })
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
  }

  return (
    <motion.g
      className={`neuron ${isHighlighted ? 'highlighted' : ''} ${isHovered ? 'hovered' : ''}`}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      style={{ transformOrigin: `${x}px ${y}px`, cursor: 'pointer' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.circle
        cx={x}
        cy={y}
        r={size / 2 + (isHovered ? 4 : 0)}
        initial={{ fill: getActivationColor(0) }}
        animate={{ 
          fill: getActivationColor(activation),
          r: size / 2 + activation * 3 + (isHighlighted ? 3 : 0)
        }}
        transition={{ duration: 0.3 }}
        style={{ 
          filter: isHighlighted 
            ? 'drop-shadow(0 0 12px rgba(251, 191, 36, 0.8))' 
            : isHovered 
              ? 'drop-shadow(0 0 12px rgba(99, 102, 241, 0.8))'
              : 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.5))'
        }}
      />
      
      {isHighlighted && (
        <motion.circle
          cx={x}
          cy={y}
          r={size / 2 + 8}
          fill="none"
          stroke="rgba(251, 191, 36, 0.6)"
          strokeWidth={2}
          initial={{ scale: 1, opacity: 1 }}
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [1, 0.5, 1]
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity
          }}
        />
      )}
      
      {label && (
        <text
          x={x}
          y={isInput ? y + size / 2 + 20 : y - size / 2 - 10}
          textAnchor="middle"
          className="neuron-label"
        >
          {label}
        </text>
      )}
      
      {activation !== undefined && (
        <text
          x={x}
          y={y + 4}
          textAnchor="middle"
          className="neuron-value"
        >
          {activation.toFixed(2)}
        </text>
      )}
    </motion.g>
  )
}
