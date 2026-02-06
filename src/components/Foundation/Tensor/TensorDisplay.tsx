import React, { useState } from 'react';
import './TensorDisplay.css';

interface TensorData {
  data: number[];
  shape: number[];
  strides?: number[];
}

const TensorDisplay: React.FC = () => {
  const [dimension, setDimension] = useState<1 | 2 | 3 | 4>(2);
  const [customShape, setCustomShape] = useState<string>('3,4');
  const [tensorData, setTensorData] = useState<TensorData | null>(null);

  const shapePresets: Record<number, string> = {
    1: '12',
    2: '3,4',
    3: '2,3,4',
    4: '2,2,3,3',
  };

  const generateTensor = () => {
    try {
      const shapeParts = customShape.split(',').map(s => parseInt(s.trim(), 10));
      if (shapeParts.some(s => isNaN(s) || s <= 0)) {
        alert('Invalid shape. Please use positive integers separated by commas.');
        return;
      }
      const totalElements = shapeParts.reduce((a, b) => a * b, 1);
      const data = Array.from({ length: totalElements }, () => Math.round(Math.random() * 10));
      setTensorData({ data, shape: shapeParts });
    } catch (e) {
      console.error('Error generating tensor:', e);
    }
  };

  const render1D = (data: number[], shape: number[]) => {
    return (
      <div className="tensor-1d">
        <div className="tensor-container">
          {data.map((val, idx) => (
            <div key={idx} className="tensor-element">
              <div className="element-value">{val}</div>
              <div className="element-index">[{idx}]</div>
            </div>
          ))}
        </div>
        <div className="shape-label">Shape: ({shape[0]},)</div>
      </div>
    );
  };

  const render2D = (data: number[], shape: number[], label?: string) => {
    const rows = shape[0];
    const cols = shape[1];
    return (
      <div className="tensor-2d">
        {label && <div className="matrix-label">{label}</div>}
        <div className="matrix-bracket left"></div>
        <div className="matrix-content">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="matrix-row">
              {Array.from({ length: cols }, (_, j) => (
                <div key={j} className="matrix-cell">
                  <span className="cell-value">{data[i * cols + j]}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="matrix-bracket right"></div>
      </div>
    );
  };

  const render3D = (data: number[], shape: number[]) => {
    const d0 = shape[0] || 2;
    const d1 = shape[1] || 3;
    const d2 = shape[2] || 4;
    const pageSize = d1 * d2;

    const batches = Array.from({ length: d0 }, (_, i) => i);

    return (
      <div className="tensor-3d">
        <div className="tensor-3d-title">dim0 = {d0}</div>
        <div className="tensor-3d-container">
          {batches.map(i => (
            <div key={i} className="tensor-3d-batch">
              <div className="batch-label">[i={i}]</div>
              {render2D(
                data.slice(i * pageSize, (i + 1) * pageSize),
                [d1, d2]
              )}
            </div>
          ))}
        </div>
        <div className="shape-label">Shape: ({d0}, {d1}, {d2})</div>
      </div>
    );
  };

  const render4D = (data: number[], shape: number[]) => {
    const d0 = shape[0] || 2;
    const d1 = shape[1] || 2;
    const d2 = shape[2] || 3;
    const d3 = shape[3] || 3;
    const batchSize = d1 * d2 * d3;
    const innerBatchSize = d2 * d3;

    const outerBatches = Array.from({ length: d0 }, (_, i) => i);
    const innerBatches = Array.from({ length: d1 }, (_, i) => i);

    return (
      <div className="tensor-4d">
        <div className="tensor-4d-title">dim0 = {d0}, dim1 = {d1}</div>
        <div className="tensor-4d-container">
          {outerBatches.map(i => (
            <div key={i} className="tensor-4d-outer-batch">
              <div className="outer-batch-label">batch [{i}]</div>
              <div className="tensor-4d-inner-container">
                {innerBatches.map(j => (
                  <div key={j} className="tensor-4d-inner-batch">
                    <div className="inner-batch-label">[j={j}]</div>
                    {render2D(
                      data.slice(i * batchSize + j * innerBatchSize, i * batchSize + (j + 1) * innerBatchSize),
                      [d2, d3]
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="shape-label">Shape: ({d0}, {d1}, {d2}, {d3})</div>
      </div>
    );
  };

  const renderTensor = () => {
    if (!tensorData) return null;
    const { data, shape } = tensorData;

    switch (shape.length) {
      case 1: return render1D(data, shape);
      case 2: return render2D(data, shape);
      case 3: return render3D(data, shape);
      case 4: return render4D(data, shape);
      default: return <div className="error-message">Unsupported dimension: {shape.length}D</div>;
    }
  };

  return (
    <div className="tensor-display">
      <div className="tensor-controls">
        <h3>Tensor Visualization</h3>
        <div className="dimension-buttons">
          <button
            className={dimension === 1 ? 'active' : ''}
            onClick={() => { setDimension(1); setCustomShape(shapePresets[1]); }}
          >
            1D
          </button>
          <button
            className={dimension === 2 ? 'active' : ''}
            onClick={() => { setDimension(2); setCustomShape(shapePresets[2]); }}
          >
            2D
          </button>
          <button
            className={dimension === 3 ? 'active' : ''}
            onClick={() => { setDimension(3); setCustomShape(shapePresets[3]); }}
          >
            3D
          </button>
          <button
            className={dimension === 4 ? 'active' : ''}
            onClick={() => { setDimension(4); setCustomShape(shapePresets[4]); }}
          >
            4D
          </button>
        </div>
        <div className="shape-input">
          <label>Shape:</label>
          <input
            type="text"
            value={customShape}
            onChange={(e) => setCustomShape(e.target.value)}
            placeholder="e.g., 3,4"
          />
          <button onClick={generateTensor}>Generate</button>
        </div>
      </div>

      <div className="tensor-visualization">
        {tensorData ? renderTensor() : (
          <div className="placeholder">
            <p>Click "Generate" to create a tensor</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TensorDisplay;
