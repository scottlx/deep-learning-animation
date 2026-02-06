import { motion, AnimatePresence } from 'framer-motion'
import './Tooltip.css'

interface TooltipProps {
  visible: boolean
  x: number
  y: number
  content: {
    title: string
    details: { label: string; value: string | number }[]
  }
}

export default function Tooltip({ visible, x, y, content }: TooltipProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="tooltip"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.15 }}
          style={{ left: x, top: y }}
        >
          <div className="tooltip-title">{content.title}</div>
          {content.details.map((detail, idx) => (
            <div key={idx} className="tooltip-detail">
              <span className="tooltip-label">{detail.label}:</span>
              <span className="tooltip-value">{detail.value}</span>
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
