import React, { useState, useEffect, useRef } from 'react';
import './GradientFlow.css';

type FlowPhase = 'forward' | 'backward' | 'update';

interface Layer {
  id: number;
  neurons: number[];
  activation: string;
}

const GradientFlow: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [phase, setPhase] = useState<FlowPhase>('forward');
  const [, setStep] = useState(0);
  const [gradients, setGradients] = useState<number[][]>([]);
  const [forwardActive, setForwardActive] = useState<number[]>([]);
  const [backwardActive, setBackwardActive] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const layers: Layer[] = [
    { id: 0, neurons: [1, 1, 1, 1], activation: 'Input' },
    { id: 1, neurons: [4, 4, 4], activation: 'Hidden 1' },
    { id: 2, neurons: [4, 4], activation: 'Hidden 2' },
    { id: 3, neurons: [1], activation: 'Output' }
  ];

  const getGradientColor = (value: number): string => {
    const intensity = Math.min(Math.abs(value) * 2, 1);
    if (value > 0) {
      return `rgba(74, 158, 255, ${intensity})`;
    }
    return `rgba(255, 107, 107, ${intensity})`;
  };

  const runAnimation = async () => {
    setIsPlaying(true);
    setGradients([]);
    setForwardActive([]);
    setBackwardActive([]);

    for (let i = 0; i < layers.length; i++) {
      setForwardActive(layers[i].neurons.map((_, idx) => i * 10 + idx));
      await new Promise(r => setTimeout(r, 400));
    }

    setForwardActive([]);
    await new Promise(r => setTimeout(r, 300));

    const newGradients: number[][] = [];
    for (let i = layers.length - 1; i >= 0; i--) {
      const layerGrad: number[] = layers[i].neurons.map(() => 
        Math.random() * 0.5 + 0.1
      );
      if (i < layers.length - 1) {
        for (let j = 0; j < layerGrad.length; j++) {
          layerGrad[j] *= Math.random() * 0.8 + 0.2;
        }
      }
      newGradients[i] = layerGrad;
      setGradients([...newGradients]);
      setBackwardActive(layers[i].neurons.map((_, idx) => i * 10 + idx));
      await new Promise(r => setTimeout(r, 400));
    }

    setBackwardActive([]);
    setPhase('update');
    await new Promise(r => setTimeout(r, 500));
    setPhase('forward');
    setIsPlaying(false);
    setStep(s => s + 1);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setGradients([]);
    setForwardActive([]);
    setBackwardActive([]);
    setPhase('forward');
    setStep(0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const neuronRadius = 18;
    const layerGap = 80;
    const startX = 60;
    const startY = canvas.height / 2;

    layers.forEach((layer, li) => {
      const layerHeight = layer.neurons.length * 40;
      const layerStartY = startY - layerHeight / 2 + 20;

      layer.neurons.forEach((_, ni) => {
        const x = startX + li * layerGap;
        const y = layerStartY + ni * 40;

        const isForward = forwardActive.includes(li * 10 + ni);
        const isBackward = backwardActive.includes(li * 10 + ni);
        const gradientValue = gradients[li]?.[ni] || 0;

        ctx.beginPath();
        ctx.arc(x, y, neuronRadius, 0, Math.PI * 2);
        ctx.fillStyle = isForward || isBackward
          ? '#4a9eff'
          : gradientValue !== 0
            ? getGradientColor(gradientValue)
            : '#2d2d44';
        ctx.fill();
        ctx.strokeStyle = isForward || isBackward ? '#fff' : '#4a9eff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(gradientValue !== 0 ? gradientValue.toFixed(2) : '1', x, y);

        if (li > 0) {
          const prevLayer = layers[li - 1];
          const prevHeight = prevLayer.neurons.length * 40;
          const prevStartY = startY - prevHeight / 2 + 20;

          prevLayer.neurons.forEach((_, pni) => {
            const px = startX + (li - 1) * layerGap;
            const py = prevStartY + pni * 40;

            const gradient = ctx.createLinearGradient(px, py, x, y);
            gradient.addColorStop(0, '#4a9eff');
            gradient.addColorStop(1, '#ff6b6b');

            ctx.beginPath();
            ctx.moveTo(px + neuronRadius, py);
            ctx.lineTo(x - neuronRadius, y);
            ctx.strokeStyle = forwardActive.length > 0 ? gradient : 'rgba(100, 100, 150, 0.3)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          });
        }
      });

      ctx.fillStyle = '#888';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(layer.activation, startX + li * layerGap, startY + 60);
    });

    ctx.fillStyle = '#aaa';
    ctx.font = '12px monospace';
    ctx.textAlign = 'left';
    const phaseText = phase === 'forward' ? 'Forward Pass →' : phase === 'backward' ? '← Backward Pass' : 'Weight Update';
    ctx.fillText(`Phase: ${phaseText}`, 10, 20);

  }, [layers, forwardActive, backwardActive, gradients, phase]);

  return (
    <div className="gradient-flow">
      <div className="gradient-header">
        <h2>Gradient Flow</h2>
        <p>Visualize how gradients flow through the network during backpropagation</p>
      </div>

      <div className="gradient-controls">
        <button className="gradient-btn play" onClick={runAnimation} disabled={isPlaying}>
          {isPlaying ? 'Running...' : '▶ Run Animation'}
        </button>
        <button className="gradient-btn reset" onClick={handleReset}>
          ↺ Reset
        </button>
      </div>

      <div className="gradient-content">
        <div className="gradient-section">
          <h3>Network Architecture</h3>
          <canvas
            ref={canvasRef}
            width={400}
            height={280}
            className="network-visualization"
          />
          <div className="phase-indicator">
            <span className={`phase-step ${phase === 'forward' ? 'active' : ''}`}>Forward</span>
            <span className="phase-arrow">→</span>
            <span className={`phase-step ${phase === 'backward' ? 'active' : ''}`}>Backward</span>
            <span className="phase-arrow">→</span>
            <span className={`phase-step ${phase === 'update' ? 'active' : ''}`}>Update</span>
          </div>
        </div>

        <div className="gradient-section">
          <h3>Gradient Information</h3>
          <div className="gradient-info">
            <h4>Backpropagation Process</h4>
            <p><code>1.</code> Forward pass computes predictions</p>
            <p><code>2.</code> Loss measures prediction error</p>
            <p><code>3.</code> Gradients flow backward through layers</p>
            <p><code>4.</code> Weights updated by gradient descent</p>
            <h4 style={{ marginTop: '15px' }}>Gradient Chain Rule</h4>
            <p><code>∂L/∂w = ∂L/∂a × ∂a/∂z × ∂z/∂w</code></p>
            <p style={{ color: '#ff6b6b', marginTop: '8px' }}>
              ⚠ Deep networks may suffer from vanishing/exploding gradients
            </p>
          </div>
          <div className="legend">
            <div className="legend-item">
              <div className="legend-color" style={{ background: '#4a9eff' }}></div>
              <span>Forward activation</span>
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ background: '#ff6b6b' }}></div>
              <span>Gradient signal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GradientFlow;
