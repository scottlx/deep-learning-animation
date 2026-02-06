import { useState, useCallback } from 'react'
import Network, { TrainingStats } from './components/Network/Network'
import Controls from './components/Controls/Controls'
import Tutorial from './components/Tutorial'
import { TensorDisplay, TensorShape, TensorBroadcast, TensorIndexing, TensorOperations, MemoryLayout } from './components/Foundation/Tensor'
import { ActivationCurves, GradientFlow, NumericalStability, InPlaceOperation } from './components/Foundation/Activation'
import { WeightInitialization, ParameterStats } from './components/Foundation/Layer'
import { CrossEntropyLoss, MSELoss, ReductionComparison, LogSumExp } from './components/Foundation/Loss'
import './styles/App.css'

interface NetworkConfig {
  inputNodes: number
  hiddenLayers: number[]
  outputNodes: number
}

type ViewMode = 'network' | 'tensor' | 'activation' | 'layer' | 'loss';

type LayerSubpage = 'weightInit' | 'params';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('network')
  const [tensorSubpage, setTensorSubpage] = useState(0)
  const [activationSubpage, setActivationSubpage] = useState(0)
  const [layerSubpage, setLayerSubpage] = useState<LayerSubpage>('weightInit')
  const [lossSubpage, setLossSubpage] = useState(0)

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

  const tensorComponents = [
    { name: 'Multi-Dim Display', component: <TensorDisplay /> },
    { name: 'Shape Transform', component: <TensorShape /> },
    { name: 'Broadcasting', component: <TensorBroadcast /> },
    { name: 'Indexing', component: <TensorIndexing /> },
    { name: 'Operations', component: <TensorOperations /> },
    { name: 'Memory Layout', component: <MemoryLayout /> }
  ]

  const activationComponents = [
    { name: 'Function Curves', component: <ActivationCurves /> },
    { name: 'Gradient Flow', component: <GradientFlow /> },
    { name: 'Numerical Stability', component: <NumericalStability /> },
    { name: 'In-Place Ops', component: <InPlaceOperation /> }
  ]

  const lossComponents = [
    { name: 'Cross-Entropy', component: <CrossEntropyLoss /> },
    { name: 'MSE Loss', component: <MSELoss /> },
    { name: 'Reduction', component: <ReductionComparison /> },
    { name: 'Log-Sum-Exp', component: <LogSumExp /> }
  ]

  const renderLayerContent = () => {
    switch (layerSubpage) {
      case 'weightInit':
        return <WeightInitialization />
      case 'params':
        return <ParameterStats />
      default:
        return <WeightInitialization />
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-text">
            <h1>神经网络动画演示</h1>
            <p>Interactive Neural Network Visualization</p>
          </div>
          <div className="view-toggle">
            <button
              className={viewMode === 'network' ? 'active' : ''}
              onClick={() => setViewMode('network')}
            >
              Network
            </button>
            <button
              className={viewMode === 'tensor' ? 'active' : ''}
              onClick={() => setViewMode('tensor')}
            >
              Tensor Module
            </button>
            <button
              className={viewMode === 'activation' ? 'active' : ''}
              onClick={() => setViewMode('activation')}
            >
              Activation Module
            </button>
            <button
              className={viewMode === 'layer' ? 'active' : ''}
              onClick={() => setViewMode('layer')}
            >
              Layer Module
            </button>
            <button
              className={viewMode === 'loss' ? 'active' : ''}
              onClick={() => setViewMode('loss')}
            >
              Loss Module
            </button>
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

      {viewMode === 'tensor' && (
        <div className="tensor-subnav">
          {tensorComponents.map((item, idx) => (
            <button
              key={idx}
              className={tensorSubpage === idx ? 'active' : ''}
              onClick={() => setTensorSubpage(idx)}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      {viewMode === 'activation' && (
        <div className="tensor-subnav">
          {activationComponents.map((item, idx) => (
            <button
              key={idx}
              className={activationSubpage === idx ? 'active' : ''}
              onClick={() => setActivationSubpage(idx)}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      {viewMode === 'layer' && (
        <div className="tensor-subnav">
          <button
            className={layerSubpage === 'weightInit' ? 'active' : ''}
            onClick={() => setLayerSubpage('weightInit')}
          >
            Weight Init
          </button>
          <button
            className={layerSubpage === 'params' ? 'active' : ''}
            onClick={() => setLayerSubpage('params')}
          >
            Parameter Stats
          </button>
        </div>
      )}

      {viewMode === 'loss' && (
        <div className="tensor-subnav">
          {lossComponents.map((item, idx) => (
            <button
              key={idx}
              className={lossSubpage === idx ? 'active' : ''}
              onClick={() => setLossSubpage(idx)}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      <main className="main">
        {viewMode === 'network' ? (
          <>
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
          </>
        ) : viewMode === 'activation' ? (
          <div className="tensor-view">
            {activationComponents[activationSubpage].component}
          </div>
        ) : viewMode === 'layer' ? (
          <div className="tensor-view">
            {renderLayerContent()}
          </div>
        ) : viewMode === 'loss' ? (
          <div className="tensor-view">
            {lossComponents[lossSubpage].component}
          </div>
        ) : (
          <div className="tensor-view">
            {tensorComponents[tensorSubpage].component}
          </div>
        )}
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
