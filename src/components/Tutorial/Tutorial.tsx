import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './Tutorial.css'

interface TutorialStep {
  id: string
  title: string
  content: string
  hint: string
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 'intro',
    title: 'Welcome to Neural Network Visualization',
    content: `A neural network is a computing system inspired by biological brains. 
It consists of layers of interconnected nodes (neurons) that process information.

Key components:
• Input Layer: Receives raw data
• Hidden Layers: Process and transform data
• Output Layer: Delivers the final prediction`,
    hint: 'Try hovering over nodes to see their activation values!'
  },
  {
    id: 'forward',
    title: 'Forward Propagation',
    content: `Forward propagation is the process where data flows from input to output.

How it works:
1. Input values enter the network
2. Each neuron computes: sum(inputs × weights) + bias
3. Activation function (tanh) transforms the output
4. Result passes to the next layer

The white particles show signal flow direction.`,
    hint: 'Enable "Training Mode" and click Play to see forward propagation!'
  },
  {
    id: 'backprop',
    title: 'Backpropagation',
    content: `Backpropagation trains the network by minimizing error.

Process:
1. Compare output to target value
2. Calculate error at output layer
3. Propagate error backward through layers
4. Update weights to reduce error

Orange particles show error flow from output to input.`,
    hint: 'Watch for orange particles showing error flow direction!'
  },
  {
    id: 'weights',
    title: 'Weights and Connections',
    content: `Weights determine the strength of connections between neurons.

• Positive weights (green): Excitatory - increase activation
• Negative weights (red): Inhibitory - decrease activation
• Line thickness: Shows weight magnitude

During training, weights are adjusted to improve predictions.`,
    hint: 'Adjust Learning Rate to see how it affects weight updates!'
  },
  {
    id: 'training',
    title: 'Training Your Network',
    content: `Training involves repeated cycles of forward pass and backpropagation.

Key parameters:
• Learning Rate: How much to adjust weights (0.001 - 1.0)
• Epoch: One complete pass through all training data
• Loss: Error measurement (lower is better)
• Accuracy: Percentage of correct predictions

Start with a low learning rate for stable training.`,
    hint: 'Watch the Loss decrease and Accuracy increase over epochs!'
  }
]

interface TutorialProps {
  isOpen: boolean
  onClose: () => void
}

export default function Tutorial({ isOpen, onClose }: TutorialProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [showAll, setShowAll] = useState(false)

  const current = tutorialSteps[currentStep]

  const nextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const goToStep = (index: number) => {
    setCurrentStep(index)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="tutorial-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="tutorial-panel"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tutorial-header">
              <h2>Neural Network Tutorial</h2>
              <button className="close-btn" onClick={onClose}>×</button>
            </div>

            <div className="tutorial-nav">
              {tutorialSteps.map((step, index) => (
                <button
                  key={step.id}
                  className={`nav-dot ${index === currentStep ? 'active' : ''}`}
                  onClick={() => goToStep(index)}
                  title={step.title}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <motion.div
              key={currentStep}
              className="tutorial-content"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <h3>{current.title}</h3>
              <div className="tutorial-text">
                {current.content.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <div className="tutorial-hint">
                💡 <strong>Tip:</strong> {current.hint}
              </div>
            </motion.div>

            <div className="tutorial-footer">
              <button
                className="nav-btn prev"
                onClick={prevStep}
                disabled={currentStep === 0}
              >
                ← Previous
              </button>
              
              <span className="step-indicator">
                {currentStep + 1} / {tutorialSteps.length}
              </span>
              
              <button
                className="nav-btn next"
                onClick={nextStep}
                disabled={currentStep === tutorialSteps.length - 1}
              >
                Next →
              </button>
            </div>

            <div className="tutorial-toggle">
              <button
                className="expand-btn"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? 'Show Single Step' : 'Show All Sections'}
              </button>
            </div>

            <AnimatePresence>
              {showAll && (
                <motion.div
                  className="all-sections"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                >
                  {tutorialSteps.map((step, index) => (
                    <div
                      key={step.id}
                      className={`section-item ${index === currentStep ? 'current' : ''}`}
                      onClick={() => goToStep(index)}
                    >
                      <span className="section-number">{index + 1}</span>
                      <span className="section-title">{step.title}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
