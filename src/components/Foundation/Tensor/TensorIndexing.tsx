import React, { useState } from 'react';
import './TensorIndexing.css';

interface IndexingExample {
  name: string;
  tensor: number[][];
  indices: string;
  result: number[][];
  description: string;
}

const TensorIndexing: React.FC = () => {
  const [activeExample, setActiveExample] = useState(0);
  const [hoveredCell, setHoveredCell] = useState<{row: number, col: number} | null>(null);

  const examples: IndexingExample[] = [
    {
      name: 'Basic Indexing',
      tensor: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [8, 9, 10, 11],
        [12, 13, 14, 15]
      ],
      indices: '[1:3, 1:3]',
      result: [
        [5, 6],
        [9, 10]
      ],
      description: 'Select rows 1-2 and columns 1-2 (Python slice notation)'
    },
    {
      name: 'Row Selection',
      tensor: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [8, 9, 10, 11],
        [12, 13, 14, 15]
      ],
      indices: '[1, 2]',
      result: [
        [4, 5, 6, 7],
        [8, 9, 10, 11]
      ],
      description: 'Select rows at index 1 and 2'
    },
    {
      name: 'Column Selection',
      tensor: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [8, 9, 10, 11],
        [12, 13, 14, 15]
      ],
      indices: '[:, 0:3]',
      result: [
        [0, 1, 2],
        [4, 5, 6],
        [8, 9, 10],
        [12, 13, 14]
      ],
      description: 'Select all rows and first 3 columns'
    },
    {
      name: 'Negative Indexing',
      tensor: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [8, 9, 10, 11],
        [12, 13, 14, 15]
      ],
      indices: '[-1, :]',
      result: [[12, 13, 14, 15]],
      description: 'Select last row (negative index)'
    },
    {
      name: 'Step Selection',
      tensor: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [8, 9, 10, 11],
        [12, 13, 14, 15]
      ],
      indices: '[::2, ::2]',
      result: [
        [0, 2],
        [8, 10]
      ],
      description: 'Select every other row and column'
    },
    {
      name: 'Fancy Indexing',
      tensor: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [8, 9, 10, 11],
        [12, 13, 14, 15]
      ],
      indices: '[[0, 2], [1, 3]]',
      result: [
        [1, 3],
        [9, 11]
      ],
      description: 'Select specific rows and columns'
    }
  ];

  const currentExample = examples[activeExample];
  const tensor = currentExample.tensor;
  const result = currentExample.result;

  const isInResult = (rowIdx: number, colIdx: number): boolean => {
    const resultStartRow = Math.floor((tensor.length - result.length) / 2);
    const resultStartCol = Math.floor((tensor[0].length - result[0].length) / 2);
    return rowIdx >= resultStartRow && 
           rowIdx < resultStartRow + result.length &&
           colIdx >= resultStartCol &&
           colIdx < resultStartCol + result[0].length;
  };

  return (
    <div className="tensor-indexing">
      <h3>Tensor Indexing Visualization</h3>
      <p className="description">Explore different ways to select tensor elements</p>
      
      <div className="example-tabs">
        {examples.map((ex, idx) => (
          <button
            key={idx}
            className={activeExample === idx ? 'active' : ''}
            onClick={() => setActiveExample(idx)}
          >
            {ex.name}
          </button>
        ))}
      </div>
      
      <div className="indexing-content">
        <div className="original-tensor">
          <h4>Original Tensor {currentExample.indices}</h4>
          <div className="tensor-grid">
            {tensor.map((row, i) => (
              <div key={i} className="grid-row">
                <div className="row-label">[{i}]</div>
                {row.map((val, j) => (
                  <div
                    key={j}
                    className={`grid-cell ${isInResult(i, j) ? 'selected' : ''}`}
                    onMouseEnter={() => setHoveredCell({ row: i, col: j })}
                    onMouseLeave={() => setHoveredCell(null)}
                  >
                    <span className="cell-value">{val}</span>
                    <span className="cell-index">[{i},{j}]</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        
        <div className="arrow-indicator">→</div>
        
        <div className="result-tensor">
          <h4>Result</h4>
          <div className="tensor-grid compact">
            {result.map((row, i) => (
              <div key={i} className="grid-row">
                {row.map((val, j) => (
                  <div key={j} className="grid-cell result">
                    {val}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="index-info">
        {hoveredCell && (
          <div className="hover-info">
            Position: [{hoveredCell.row}, {hoveredCell.col}] = {tensor[hoveredCell.row][hoveredCell.col]}
          </div>
        )}
      </div>
      
      <div className="description-box">
        <h4>Description:</h4>
        <p>{currentExample.description}</p>
      </div>
      
      <div className="indexing-rules">
        <h4>Indexing Tips:</h4>
        <ul>
          <li><code>[0]</code> - First element</li>
          <li><code>[-1]</code> - Last element</li>
          <li><code>[start:end]</code> - Slice from start to end-1</li>
          <li><code>[:]</code> - All elements</li>
          <li><code>[::step]</code> - Every nth element</li>
          <li><code>[row, col]</code> - 2D indexing</li>
        </ul>
      </div>
    </div>
  );
};

export default TensorIndexing;
