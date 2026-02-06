import { motion } from 'framer-motion'
import './Connection.css'

export type AnimationType = 'none' | 'forward' | 'backward' | 'weight-update'

interface ConnectionProps {
  startX: number
  startY: number
  endX: number
  endY: number
  weight?: number
  animationType?: AnimationType
  delay?: number
  intensity?: number
}

export default function Connection({
  startX,
  startY,
  endX,
  endY,
  weight = 1,
  animationType = 'none',
  delay = 0,
  intensity = 1
}: ConnectionProps) {
  const getWeightColor = (w: number) => {
    const intensity = Math.min(Math.abs(w), 1)
    if (w >= 0) {
      return `rgba(34, 197, 94, ${0.2 + intensity * 0.8})`
    } else {
      return `rgba(239, 68, 68, ${0.2 + intensity * 0.8})`
    }
  }

  const getWeightWidth = (w: number) => {
    return 1 + Math.abs(w) * 4
  }

  const getBackpropColor = (w: number) => {
    const intensity = Math.min(Math.abs(w), 1)
    return `rgba(251, 146, 60, ${0.3 + intensity * 0.7})`
  }

  const isAnimated = animationType !== 'none'
  const isBackprop = animationType === 'backward'

  const signalDirection = isBackprop 
    ? { x1: endX, y1: endY, x2: startX, y2: startY }
    : { x1: startX, y1: startY, x2: endX, y2: endY }

  return (
    <motion.g>
      <motion.line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={isBackprop ? getBackpropColor(weight) : getWeightColor(weight)}
        strokeWidth={getWeightWidth(weight)}
        strokeOpacity={isAnimated ? 0.4 : 0.6}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ 
          pathLength: 1, 
          opacity: isAnimated ? [0.4, 0.8, 0.4] : 0.6 
        }}
        transition={{ 
          duration: isAnimated ? 0.6 : 0.8, 
          delay: delay,
          opacity: { duration: 0.3 }
        }}
        style={{
          strokeLinecap: 'round'
        }}
      />
      
      {(animationType === 'forward' || animationType === 'backward') && weight !== 0 && (
        <motion.circle
          cx={(signalDirection.x1 + signalDirection.x2) / 2}
          cy={(signalDirection.y1 + signalDirection.y2) / 2}
          r={3 + intensity * 2}
          fill={isBackprop ? '#fb923c' : '#ffffff'}
          stroke={isBackprop ? '#ea580c' : '#6366f1'}
          strokeWidth={1}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0, 1, 0], 
            scale: [0.5, 1.2, 0.5],
            cx: [signalDirection.x1, signalDirection.x2],
            cy: [signalDirection.y1, signalDirection.y2]
          }}
          transition={{
            duration: 0.8 / (intensity || 1),
            delay: delay,
            repeat: Infinity,
            repeatDelay: 0.2,
            ease: "easeInOut"
          }}
        />
      )}
      
      {animationType === 'weight-update' && (
        <motion.circle
          cx={(startX + endX) / 2}
          cy={(startY + endY) / 2}
          r={4 + Math.abs(weight) * 3}
          fill={weight >= 0 ? '#22c55e' : '#ef4444'}
          fillOpacity={0.6}
          stroke={weight >= 0 ? '#16a34a' : '#dc2626'}
          strokeWidth={2}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ 
            scale: [1, 2],
            opacity: [1, 0]
          }}
          transition={{
            duration: 0.5,
            delay: delay,
            ease: "easeOut"
          }}
        />
      )}
    </motion.g>
  )
}
