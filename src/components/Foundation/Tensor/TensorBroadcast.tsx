import React, { useState } from 'react';
import './TensorBroadcast.css';

interface BroadcastDemo {
  name: string;
  tensorA: number[][];
  tensorB: number[][];
  result: number[][];
  explanation: string;
}

const TensorBroadcast: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<number>(0);

  const demos: BroadcastDemo[] = [
    {
      name: 'Matrix + Vector',
      tensorA: [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9]
      ],
      tensorB: [[1, 0, 1]],
      result: [
        [2, 2, 4],
        [5, 5, 7],
        [8, 8, 10]
      ],
      explanation: 'A (3,3) + B (1,3): Vector is broadcast across rows'
    },
    {
      name: 'Matrix + Scalar',
      tensorA: [
        [1, 2],
        [3, 4]
      ],
      tensorB: [[5]],
      result: [
        [6, 7],
        [8, 9]
      ],
      explanation: 'A (2,2) + B (1,1): Scalar is broadcast to entire matrix'
    },
    {
      name: 'Row + Column',
      tensorA: [[1, 2, 3]],
      tensorB: [[1], [2], [3]],
      result: [
        [2, 3, 4],
        [3, 4, 5],
        [4, 5, 6]
      ],
      explanation: 'A (1,3) + B (3,1): Both broadcast to (3,3)'
    }
  ];

  const currentDemo = demos[activeDemo];

  const renderMatrix = (data: number[][], label: string, highlight: boolean = false) => (
    <div className={`matrix-container ${highlight ? 'highlight' : ''}`}>
      <div className="matrix-label">{label}</div>
      <div className="matrix">
        {data.map((row, i) => (
          <div key={i} className="matrix-row">
            {row.map((val, j) => (
              <div key={j} className="matrix-cell">
                <span className="cell-value">{val}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="shape-badge">({data.length}, {data[0].length})</div>
    </div>
  );

  const renderDemo = () => (
    <div className="broadcast-demo">
      {renderMatrix(currentDemo.tensorA, 'A')}
      <div className="operator">+</div>
      {renderMatrix(currentDemo.tensorB, 'B', true)}
      <div className="operator">=</div>
      {renderMatrix(currentDemo.result, 'Result')}
    </div>
  );

  return (
    <div className="tensor-broadcast">
      <h3>Broadcasting Visualization</h3>
      <p className="description">Watch how tensors of different shapes are broadcast together</p>
      
      <div className="demo-tabs">
        {demos.map((demo, idx) => (
          <button
            key={idx}
            className={activeDemo === idx ? 'active' : ''}
            onClick={() => setActiveDemo(idx)}
          >
            {demo.name}
          </button>
        ))}
      </div>
      
      <div className="broadcast-content">
        {renderDemo()}
      </div>
      
      <div className="explanation-box">
        <h4>How it works:</h4>
        <p>{currentDemo.explanation}</p>
      </div>
      
      <div className="broadcast-rules">
        <h4>Broadcasting Rules:</h4>
        <ul>
          <li>Compare shapes from right to left</li>
          <li>Dimensions must be equal OR one of them must be 1</li>
          <li>If dimensions differ, expand the dimension of 1</li>
          <li>Resulting shape has max of each dimension</li>
        </ul>
      </div>
    </div>
  );
};

export default TensorBroadcast;
