import React, { useState, useEffect, useRef } from 'react';
import './NumericalStability.css';

type StabilityType = 'vanishing' | 'exploding' | 'healthy';

interface ScenarioConfig {
  name: string;
  description: string;
  color: string;
  baseGradient: number;
  factor: number;
}

const NumericalStability: React.FC = () => {
  const [stabilityType, setStabilityType] = useState<StabilityType>('healthy');
  const [isPlaying, setIsPlaying] = useState(false);
  const [iteration, setIteration] = useState(0);
  const [layerGradients, setLayerGradients] = useState<number[]>([]);
  const gradientCanvasRef = useRef<HTMLCanvasElement>(null);
  const lossCanvasRef = useRef<HTMLCanvasElement>(null);
  const currentGradientRef = useRef<number>(2.0);

  const scenarioConfig: Record<StabilityType, ScenarioConfig> = {
    vanishing: {
      name: 'Vanishing Gradients',
      description: 'Gradients shrink as they flow back through layers',
      color: '#ff6b6b',
      baseGradient: 0.3,
      factor: 0.65
    },
    exploding: {
      name: 'Exploding Gradients',
      description: 'Gradients grow uncontrollably during backpropagation',
      color: '#ffa500',
      baseGradient: 2.0,
      factor: 1.35
    },
    healthy: {
      name: 'Healthy Gradients',
      description: 'Gradients maintain stable magnitude through layers',
      color: '#28a745',
      baseGradient: 1.0,
      factor: 0.95
    }
  };

  const config = scenarioConfig[stabilityType];

  const generateGradients = (depth: number): number[] => {
    const gradients: number[] = [];
    let current = currentGradientRef.current;

    for (let i = 0; i < depth; i++) {
      if (stabilityType === 'vanishing') {
        current *= config.factor;
        current += (Math.random() - 0.5) * 0.05;
      } else if (stabilityType === 'exploding') {
        current *= config.factor;
        current += Math.random() * 0.5;
      } else {
        current *= config.factor;
        current = Math.max(0.5, current + (Math.random() - 0.5) * 0.1);
      }
      gradients.push(Math.abs(current));
    }
    
    currentGradientRef.current = current;
    return gradients;
  };

  useEffect(() => {
    const gradients = generateGradients(8);
    setLayerGradients(gradients);
  }, [stabilityType, iteration]);

  useEffect(() => {
    const drawGradientBars = () => {
      const canvas = gradientCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width - 40) / layerGradients.length;
      const maxHeight = canvas.height - 30;

      const maxGrad = Math.max(3, ...layerGradients);

      layerGradients.forEach((grad, i) => {
        const x = 10 + i * barWidth + barWidth * 0.1;
        
        let barH: number;
        if (stabilityType === 'exploding') {
          barH = Math.min((Math.log(1 + grad) / Math.log(1 + maxGrad)) * maxHeight, maxHeight);
        } else {
          barH = Math.min((grad / maxGrad) * maxHeight, maxHeight);
        }
        
        const y = canvas.height - 20 - barH;

        const gradient = ctx.createLinearGradient(x, y + barH, x, y);
        gradient.addColorStop(0, config.color);
        gradient.addColorStop(1, `${config.color}80`);

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth * 0.8, barH);

        ctx.fillStyle = '#888';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`L${7 - i}`, x + barWidth * 0.4, canvas.height - 5);
      });

      ctx.fillStyle = '#aaa';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Gradient Magnitude by Layer', 10, 15);
    };

    const drawLossCurve = () => {
      const canvas = lossCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const padding = 30;
      const w = canvas.width - padding * 2;
      const h = canvas.height - padding * 2;

      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding, padding);
      ctx.lineTo(padding, canvas.height - padding);
      ctx.lineTo(canvas.width - padding, canvas.height - padding);
      ctx.stroke();

      const points: number[] = [];
      let y = canvas.height - padding - 20;

      for (let i = 0; i < 50; i++) {
        if (stabilityType === 'vanishing') {
          y += (Math.random() - 0.4) * 3;
        } else if (stabilityType === 'exploding') {
          y = padding + Math.abs(Math.sin(i / 3)) * h * 0.3 + Math.pow(i / 50, 2) * h * 0.7;
        } else {
          y -= 2 + Math.random() * 0.5;
        }
        y = Math.max(padding, Math.min(canvas.height - padding, y));
        points.push(y);
      }

      ctx.strokeStyle = config.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      points.forEach((py, i) => {
        const x = padding + (i / points.length) * w;
        if (i === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      });
      ctx.stroke();

      ctx.fillStyle = '#aaa';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Training Loss Over Time', 10, 15);
    };

    drawGradientBars();
    drawLossCurve();
  }, [layerGradients, stabilityType, config]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setIteration(i => i + 1);
    }, 500);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setIteration(0);
    currentGradientRef.current = config.baseGradient;
  };

  return (
    <div className="numerical-stability">
      <div className="stability-header">
        <h2>Numerical Stability</h2>
        <p>Understanding gradient vanishing and exploding problems</p>
      </div>

      <div className="stability-controls">
        {(['vanishing', 'healthy', 'exploding'] as StabilityType[]).map(type => (
          <button
            key={type}
            className={`stability-btn ${stabilityType === type ? 'active' : ''}`}
            onClick={() => {
              setStabilityType(type);
              setIteration(0);
              currentGradientRef.current = scenarioConfig[type].baseGradient;
            }}
          >
            {scenarioConfig[type].name}
          </button>
        ))}
        <button className="stability-btn play" onClick={handlePlay} disabled={isPlaying}>
          {isPlaying ? 'Simulating...' : '▶ Simulate'}
        </button>
        <button className="stability-btn reset" onClick={handleReset}>
          ↺ Reset
        </button>
      </div>

      <div className="stability-content">
        <div className="stability-section">
          <h3>Gradient Flow by Layer</h3>
          <canvas ref={gradientCanvasRef} width={380} height={200} className="gradient-canvas" />
          
          <div className="layer-gradients">
            {(() => {
              const maxGrad = Math.max(3, ...layerGradients);
              return layerGradients.slice(0, 5).map((grad, i) => (
                <div key={i} className="layer-gradient-bar">
                  <span className="layer-label">Layer {4 - i}</span>
                  <div className="bar-container">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${Math.min(100, stabilityType === 'exploding' ? (Math.log(1 + grad) / Math.log(1 + maxGrad)) * 100 : (grad / maxGrad) * 100)}%`,
                        background: config.color
                      }}
                    />
                  </div>
                  <span className="bar-value">{grad.toFixed(3)}</span>
                </div>
              ));
            })()}
          </div>
        </div>

        <div className="stability-section">
          <h3>Training Loss</h3>
          <canvas ref={lossCanvasRef} width={380} height={200} className="loss-canvas" />

          <div className={`warning-box ${stabilityType === 'healthy' ? 'success' : 'danger'}`}>
            <h4>{config.name}</h4>
            <p>{config.description}</p>
          </div>

          <div className="stability-info">
            <h4>Solutions</h4>
            {stabilityType === 'vanishing' && (
              <>
                <p><code>ReLU</code> activation - prevents gradient shrinkage for x &gt; 0</p>
                <p><code>BatchNorm</code> - normalizes layer inputs</p>
                <p><code>Residual connections</code> - skip connections help gradient flow</p>
              </>
            )}
            {stabilityType === 'exploding' && (
              <>
                <p><code>Gradient clipping</code> - cap gradients at max value</p>
                <p><code>Weight regularization</code> - L2 regularization</p>
                <p><code>Smaller learning rate</code> - reduce update step size</p>
              </>
            )}
            {stabilityType === 'healthy' && (
              <>
                <p>Gradients maintain healthy magnitude</p>
                <p>Network learns effectively</p>
                <p>No special interventions needed</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NumericalStability;
