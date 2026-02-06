import React, { useState, useEffect, useRef } from 'react';
import './ActivationCurves.css';

type ActivationType = 'relu' | 'sigmoid' | 'tanh';

const ActivationCurves: React.FC = () => {
  const [activeType, setActiveType] = useState<ActivationType>('relu');
  const [isPlaying, setIsPlaying] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const activationFunctions = {
    relu: {
      name: 'ReLU',
      formula: 'f(x) = max(0, x)',
      derivative: "f'(x) = 1 if x > 0 else 0",
      description: 'Rectified Linear Unit - most popular activation function',
      color: '#4a9eff',
      range: { x: [-5, 5], y: [-1, 6] }
    },
    sigmoid: {
      name: 'Sigmoid',
      formula: 'f(x) = 1 / (1 + e^(-x))',
      derivative: "f'(x) = f(x) · (1 - f(x))",
      description: 'Squashes values between 0 and 1 - used for binary classification',
      color: '#28a745',
      range: { x: [-6, 6], y: [-0.5, 1.5] }
    },
    tanh: {
      name: 'Tanh',
      formula: 'f(x) = (e^x - e^(-x)) / (e^x + e^(-x))',
      derivative: "f'(x) = 1 - f(x)²",
      description: 'Hyperbolic tangent - zero-centered, squashes between -1 and 1',
      color: '#ff6b6b',
      range: { x: [-6, 6], y: [-1.5, 1.5] }
    }
  };

  const drawCurve = (ctx: CanvasRenderingContext2D, type: ActivationType, progress: number) => {
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;
    const func = activationFunctions[type];
    const { x: xRange, y: yRange } = func.range;

    ctx.clearRect(0, 0, width, height);

    const padding = 40;
    const plotWidth = width - padding * 2;
    const plotHeight = height - padding * 2;

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let i = 0; i <= width; i += 20) {
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
    }
    for (let i = 0; i <= height; i += 20) {
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
    }
    ctx.stroke();

    ctx.strokeStyle = '#555';
    ctx.beginPath();
    ctx.moveTo(padding, height / 2);
    ctx.lineTo(width - padding, height / 2);
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.stroke();

    const funcMap = {
      relu: (x: number) => Math.max(0, x),
      sigmoid: (x: number) => 1 / (1 + Math.exp(-x)),
      tanh: (x: number) => Math.tanh(x)
    };

    const toPixelX = (x: number) => padding + ((x - xRange[0]) / (xRange[1] - xRange[0])) * plotWidth;
    const toPixelY = (y: number) => height - padding - ((y - yRange[0]) / (yRange[1] - yRange[0])) * plotHeight;

    ctx.strokeStyle = func.color;
    ctx.lineWidth = 3;
    ctx.beginPath();

    const points: { x: number; y: number }[] = [];
    const step = (xRange[1] - xRange[0]) / 100;

    for (let x = xRange[0]; x <= xRange[1]; x += step) {
      const y = funcMap[type](x);
      points.push({ x, y });
    }

    ctx.moveTo(toPixelX(points[0].x), toPixelY(points[0].y));
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(toPixelX(points[i].x), toPixelY(points[i].y));
    }
    ctx.stroke();

    if (progress > 0) {
      const pointIndex = Math.floor((points.length - 1) * progress);
      const point = points[Math.min(pointIndex, points.length - 1)];
      const px = toPixelX(point.x);
      const py = toPixelY(point.y);

      ctx.fillStyle = func.color;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.font = '12px monospace';
      ctx.fillText(`x: ${point.x.toFixed(2)}`, px + 15, py - 10);
      ctx.fillText(`f(x): ${point.y.toFixed(2)}`, px + 15, py + 8);

      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, height / 2);
      ctx.lineTo(padding, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawCurve(ctx, activeType, animationProgress);
      }
    }
  }, [activeType, animationProgress]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying) {
      interval = setInterval(() => {
        setAnimationProgress(prev => {
          if (prev >= 1) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.02;
        });
      }, 30);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handlePlay = () => {
    if (animationProgress >= 1) {
      setAnimationProgress(0);
    }
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setAnimationProgress(0);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAnimationProgress(parseFloat(e.target.value));
  };

  return (
    <div className="activation-curves">
      <div className="activation-header">
        <h2>Activation Functions</h2>
        <p>Interactive visualization of neural network activation functions</p>
      </div>

      <div className="activation-controls">
        {(['relu', 'sigmoid', 'tanh'] as const).map((t) => (
          <button
            key={t}
            className={`activation-btn ${activeType === t ? 'active' : ''}`}
            onClick={() => {
              setActiveType(t);
              setAnimationProgress(0);
              setIsPlaying(false);
            }}
          >
            {activationFunctions[t].name}
          </button>
        ))}
        <button className="activation-btn play" onClick={handlePlay} disabled={isPlaying}>
          {isPlaying ? 'Playing...' : '▶ Play'}
        </button>
        <button className="activation-btn reset" onClick={handleReset}>
          ↺ Reset
        </button>
      </div>

      <div className="activation-content">
        <div className="curve-section">
          <h3>Function Curve</h3>
          <canvas
            ref={canvasRef}
            width={380}
            height={250}
            className="curve-canvas"
          />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={animationProgress}
            onChange={handleSliderChange}
            style={{ width: '100%', marginTop: '15px' }}
          />
        </div>

        <div className="curve-section">
          <h3>{activationFunctions[activeType].name} Information</h3>
          <div className="formula-display">
            <div className="formula">{activationFunctions[activeType].formula}</div>
            <div className="derivative">
              Derivative: <span>{activationFunctions[activeType].derivative}</span>
            </div>
          </div>
          <div className="curve-info">
            <h4>Description</h4>
            <p>{activationFunctions[activeType].description}</p>
            <h4 style={{ marginTop: '12px' }}>Properties</h4>
            <p>
              <code>Range</code>: {activeType === 'relu' ? '[0, +∞)' : '[-1, 1]'}
            </p>
            <p>
              <code>Monotonic</code>: Yes (all are monotonically increasing)
            </p>
            {activeType === 'sigmoid' && (
              <p>
                <code>Note</code>: Prone to vanishing gradients for large |x|
              </p>
            )}
            {activeType === 'relu' && (
              <p>
                <code>Note</code>: Can suffer from "dying ReLU" (output always 0)
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivationCurves;
