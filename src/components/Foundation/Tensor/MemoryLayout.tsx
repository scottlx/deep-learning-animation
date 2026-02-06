import React, { useState } from 'react';
import './MemoryLayout.css';

const MemoryLayout: React.FC = () => {
  const [shape, setShape] = useState('3,4');
  const [isRowMajor, setIsRowMajor] = useState(true);
  const [highlightIndex, setHighlightIndex] = useState<number | null>(null);

  const generateLayout = () => {
    try {
      const dims = shape.split(',').map(s => parseInt(s.trim(), 10));
      if (dims.some(d => isNaN(d) || d <= 0)) return null;
      return dims;
    } catch {
      return null;
    }
  };

  const dims = generateLayout();
  const totalElements = dims ? dims.reduce((a, b) => a * b, 1) : 0;

  const getIndex = (...indices: number[]): number => {
    if (!dims) return 0;
    if (isRowMajor) {
      let idx = 0;
      let multiplier = 1;
      for (let i = dims.length - 1; i >= 0; i--) {
        idx += indices[i] * multiplier;
        multiplier *= dims[i];
      }
      return idx;
    } else {
      let idx = 0;
      let multiplier = 1;
      for (let i = 0; i < dims.length; i++) {
        idx += indices[i] * multiplier;
        multiplier *= dims[i];
      }
      return idx;
    }
  };

  const getCoordinates = (linearIndex: number): number[] => {
    if (!dims) return [];
    const coords: number[] = [];
    let remaining = linearIndex;
    if (isRowMajor) {
      for (let i = dims.length - 1; i >= 0; i--) {
        coords.unshift(remaining % dims[i]);
        remaining = Math.floor(remaining / dims[i]);
      }
    } else {
      for (let i = 0; i < dims.length; i++) {
        coords.push(remaining % dims[i]);
        remaining = Math.floor(remaining / dims[i]);
      }
    }
    return coords;
  };

  const renderFlattened = () => {
    if (!dims) return null;
    return (
      <div className="flattened-view">
        <div className="memory-bar">
          {Array.from({ length: Math.min(totalElements, 32) }, (_, i) => (
            <div
              key={i}
              className={`memory-cell ${highlightIndex === i ? 'highlight' : ''}`}
              onMouseEnter={() => setHighlightIndex(i)}
              onMouseLeave={() => setHighlightIndex(null)}
            >
              <div className="cell-index">{i}</div>
              <div className="cell-value">
                {getCoordinates(i).map((c, idx) => (
                  <span key={idx}>[{c}]</span>
                ))}
              </div>
            </div>
          ))}
          {totalElements > 32 && <div className="more-indicator">...</div>}
        </div>
      </div>
    );
  };

  const renderMatrix = () => {
    if (!dims || dims.length !== 2) return null;
    const [rows, cols] = dims;
    return (
      <div className="matrix-view">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="matrix-row">
            {Array.from({ length: cols }, (_, j) => {
              const linearIdx = getIndex(i, j);
              return (
                <div
                  key={j}
                  className={`matrix-cell ${highlightIndex === linearIdx ? 'highlight' : ''}`}
                  onMouseEnter={() => setHighlightIndex(linearIdx)}
                  onMouseLeave={() => setHighlightIndex(null)}
                >
                  <div className="cell-label">{linearIdx}</div>
                  <div className="cell-content">[{i},{j}]</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  const renderStrides = () => {
    if (!dims) return null;
    const strides: number[] = [];
    let stride = 1;
    if (isRowMajor) {
      for (let i = dims.length - 1; i >= 0; i--) {
        strides.unshift(stride);
        stride *= dims[i];
      }
    } else {
      for (let i = 0; i < dims.length; i++) {
        strides.push(stride);
        stride *= dims[i];
      }
    }

    return (
      <div className="strides-info">
        <h4>Strides {isRowMajor ? '(Row-Major / C-style)' : '(Column-Major / Fortran-style)'}</h4>
        <div className="strides-list">
          {dims.map((dim, i) => (
            <div key={i} className="stride-item">
              <span className="dim-label">Dimension {i} (size {dim}):</span>
              <span className="stride-value">stride = {strides[i]}</span>
            </div>
          ))}
        </div>
        <div className="formula">
          <p>Linear Index = Σ (coordinate[i] × stride[i])</p>
          {highlightIndex !== null && (
            <p className="example">
              Example: {getCoordinates(highlightIndex).map((c, i) => (
                <span key={i}>{c}×{strides[i]}{i < dims.length - 1 ? ' + ' : ''}</span>
              ))} = {highlightIndex}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="memory-layout">
      <h3>Memory Layout Visualization</h3>
      <p className="description">Understand how multi-dimensional tensors are stored in linear memory</p>
      
      <div className="controls">
        <div className="shape-control">
          <label>Tensor Shape:</label>
          <input
            type="text"
            value={shape}
            onChange={(e) => setShape(e.target.value)}
            placeholder="e.g., 3,4 or 2,3,4"
          />
        </div>
        <div className="order-toggle">
          <button
            className={isRowMajor ? 'active' : ''}
            onClick={() => setIsRowMajor(true)}
          >
            Row-Major (C)
          </button>
          <button
            className={!isRowMajor ? 'active' : ''}
            onClick={() => setIsRowMajor(false)}
          >
            Column-Major (Fortran)
          </button>
        </div>
      </div>
      
      {dims && (
        <>
          <div className="shape-display">
            <span>Shape: ({dims.join(', ')})</span>
            <span>Total Elements: {totalElements}</span>
            <span>Memory Size: {totalElements} × 8 bytes = {totalElements * 8} bytes</span>
          </div>
          
          <div className="layout-content">
            {dims.length === 2 ? renderMatrix() : renderFlattened()}
          </div>
          
          {renderStrides()}
        </>
      )}
      
      <div className="layout-explanation">
        <h4>Key Concepts:</h4>
        <div className="concept-cards">
          <div className="concept-card">
            <h5>Contiguous Memory</h5>
            <p>Tensor elements are stored in a single continuous block of memory</p>
          </div>
          <div className="concept-card">
            <h5>Strides</h5>
            <p>Number of elements to skip to access the next element in each dimension</p>
          </div>
          <div className="concept-card">
            <h5>Row-Major</h5>
            <p>Rows are stored contiguously. Default in C/C++, NumPy, TensorFlow</p>
          </div>
          <div className="concept-card">
            <h5>Column-Major</h5>
            <p>Columns are stored contiguously. Default in Fortran, Julia</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemoryLayout;
