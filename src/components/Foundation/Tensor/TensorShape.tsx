import React, { useState, useEffect } from 'react';
import './TensorShape.css';

interface ShapeStep {
  shape: number[];
  label: string;
}

const TensorShape: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const reshapeSequence: ShapeStep[] = [
    { shape: [24], label: 'Original: 1D tensor with 24 elements' },
    { shape: [24, 1], label: 'Reshape to (24, 1) - Add dimension' },
    { shape: [8, 3], label: 'Reshape to (8, 3) - Split into 8 rows of 3' },
    { shape: [4, 6], label: 'Reshape to (4, 6) - 4 rows, 6 columns' },
    { shape: [3, 8], label: 'Reshape to (3, 8) - 3 rows, 8 columns' },
    { shape: [4, 3, 2], label: 'Reshape to (4, 3, 2) - 3D tensor' },
    { shape: [2, 4, 3], label: 'Reshape to (2, 4, 3) - Different 3D layout' },
    { shape: [2, 2, 2, 3], label: 'Reshape to (2, 2, 2, 3) - 4D tensor' },
    { shape: [24], label: 'Back to (24,) - Flatten' },
  ];

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStep((prev) => (prev + 1) % reshapeSequence.length);
      }, 2000);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  const renderTensor = (shape: number[], totalElements: number) => {
    const data = Array.from({ length: totalElements }, (_, i) => i);
    
    if (shape.length === 1) {
      return (
        <div className="tensor-row">
          {data.map((val) => (
            <div key={val} className="tensor-cell animate-in">{val}</div>
          ))}
        </div>
      );
    }
    
    if (shape.length === 2) {
      const [rows, cols] = shape;
      return (
        <div className="tensor-2d">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="tensor-row">
              {Array.from({ length: cols }, (_, j) => (
                <div key={j} className="tensor-cell animate-in">
                  {data[i * cols + j]}
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    }
    
    if (shape.length === 3) {
      const [d1, d2, d3] = shape;
      const pageSize = d2 * d3;
      return (
        <div className="tensor-3d">
          {Array.from({ length: d1 }, (_, i) => (
            <div key={i} className="tensor-layer">
              <div className="layer-label">[{i}]</div>
              {Array.from({ length: d2 }, (_, j) => (
                <div key={j} className="tensor-row">
                  {Array.from({ length: d3 }, (_, k) => (
                    <div key={k} className="tensor-cell animate-in">
                      {data[i * pageSize + j * d3 + k]}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    }
    
    if (shape.length === 4) {
      const [d1, d2, d3, d4] = shape;
      const batchSize = d2 * d3 * d4;
      const channelSize = d3 * d4;
      return (
        <div className="tensor-4d">
          {Array.from({ length: d1 }, (_, i) => (
            <div key={i} className="batch-block">
              <div className="batch-label">Batch [{i}]</div>
              {Array.from({ length: d2 }, (_, j) => (
                <div key={j} className="channel-block">
                  <div className="channel-label">[{j}]</div>
                  <div className="tensor-2d compact">
                    {Array.from({ length: d3 }, (_, k) => (
                      <div key={k} className="tensor-row compact">
                        {Array.from({ length: d4 }, (_, l) => (
                          <div key={l} className="tensor-cell compact animate-in">
                            {data[i * batchSize + j * channelSize + k * d4 + l]}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    }
    
    return null;
  };

  const currentShape = reshapeSequence[currentStep];
  const totalElements = 24;

  return (
    <div className="tensor-shape">
      <h3>Shape Transformation Animation</h3>
      <p className="description">Watch how tensors reshape while preserving total elements</p>
      
      <div className="controls">
        <button onClick={() => setIsPlaying(!isPlaying)}>
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <button onClick={() => setCurrentStep(0)}>⏮ Reset</button>
        <button 
          onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
          disabled={currentStep === 0}
        >
          ⬅ Previous
        </button>
        <button 
          onClick={() => setCurrentStep((prev) => Math.min(reshapeSequence.length - 1, prev + 1))}
          disabled={currentStep === reshapeSequence.length - 1}
        >
          Next ➡
        </button>
      </div>
      
      <div className="current-step">
        Step {currentStep + 1} of {reshapeSequence.length}
      </div>
      
      <div className="shape-label">{currentShape.label}</div>
      
      <div className="visualization">
        {renderTensor(currentShape.shape, totalElements)}
      </div>
      
      <div className="shape-info">
        <div className="info-item">
          <span className="info-label">Current Shape:</span>
          <span className="info-value">({currentShape.shape.join(', ')})</span>
        </div>
        <div className="info-item">
          <span className="info-label">Total Elements:</span>
          <span className="info-value">{totalElements}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Dimensions:</span>
          <span className="info-value">{currentShape.shape.length}D</span>
        </div>
      </div>
    </div>
  );
};

export default TensorShape;
