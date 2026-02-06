import React, { useState, useEffect, useRef } from 'react';
import './TensorOperations.css';

interface OperationDemo {
  name: string;
  description: string;
  operation: string;
  operands: { name: string; data: number[][] }[];
  result: number[][];
  type: 'elementwise' | 'matmul' | 'dotproduct' | 'transpose' | 'reduction';
}

const TensorOperations: React.FC = () => {
  const [activeOperation, setActiveOperation] = useState(0);
  const [highlighted, setHighlighted] = useState<{
    a: { row: number; col: number }[];
    b: { row: number; col: number }[];
    c: { row: number; col: number }[];
    formula: string;
  }>({ a: [], b: [], c: [], formula: '' });

  const timeoutRef = useRef<{ [key: string]: ReturnType<typeof setTimeout> }>({});

  useEffect(() => {
    return () => {
      Object.values(timeoutRef.current).forEach(t => clearTimeout(t));
    };
  }, []);

  const demos: OperationDemo[] = [
    {
      name: 'Element-wise Addition',
      description: 'Add corresponding elements from two tensors',
      operation: 'A + B',
      type: 'elementwise',
      operands: [
        { name: 'A', data: [[1, 2], [3, 4]] },
        { name: 'B', data: [[5, 6], [7, 8]] }
      ],
      result: [[6, 8], [10, 12]]
    },
    {
      name: 'Element-wise Multiplication',
      description: 'Multiply corresponding elements (Hadamard product)',
      operation: 'A ⊙ B',
      type: 'elementwise',
      operands: [
        { name: 'A', data: [[1, 2], [3, 4]] },
        { name: 'B', data: [[5, 6], [7, 8]] }
      ],
      result: [[5, 12], [21, 32]]
    },
    {
      name: 'Matrix Multiplication',
      description: 'Standard matrix multiplication (row × column)',
      operation: 'A @ B',
      type: 'matmul',
      operands: [
        { name: 'A', data: [[1, 2, 3], [4, 5, 6]] },
        { name: 'B', data: [[7, 8], [9, 10], [11, 12]] }
      ],
      result: [[58, 64], [139, 154]]
    },
    {
      name: 'Dot Product',
      description: '1D tensor dot product (sum of element-wise products)',
      operation: 'A · B',
      type: 'dotproduct',
      operands: [
        { name: 'A', data: [[1, 2, 3]] },
        { name: 'B', data: [[4, 5, 6]] }
      ],
      result: [[32]]
    },
    {
      name: 'Transpose',
      description: 'Flip tensor along its diagonal',
      operation: 'Aᵀ',
      type: 'transpose',
      operands: [
        { name: 'A', data: [[1, 2, 3], [4, 5, 6]] }
      ],
      result: [[1, 4], [2, 5], [3, 6]]
    },
    {
      name: 'Reduction (Sum)',
      description: 'Sum all elements along an axis',
      operation: 'sum(A, axis=1)',
      type: 'reduction',
      operands: [
        { name: 'A', data: [[1, 2, 3], [4, 5, 6]] }
      ],
      result: [[6, 15]]
    }
  ];

  const currentDemo = demos[activeOperation];

  const runAnimation = () => {
    Object.values(timeoutRef.current).forEach(t => clearTimeout(t));
    setHighlighted({ a: [], b: [], c: [], formula: '' });

    if (currentDemo.type === 'dotproduct') {
      const aData = currentDemo.operands[0].data[0];
      const bData = currentDemo.operands[1].data[0];
      let idx = 0;

      const animateStep = () => {
        if (idx >= aData.length) {
          setHighlighted({ a: [], b: [], c: [{ row: 0, col: 0 }], formula: `Sum = ${aData.map((v, i) => `${v}×${bData[i]}`).join(' + ')} = ${currentDemo.result[0][0]}` });
          return;
        }

        setHighlighted({
          a: [{ row: 0, col: idx }],
          b: [{ row: 0, col: idx }],
          c: [],
          formula: `${aData[idx]} × ${bData[idx]}`
        });

        timeoutRef.current.next = setTimeout(() => {
          idx++;
          animateStep();
        }, 800);
      };

      timeoutRef.current.start = setTimeout(animateStep, 300);
    }
    else if (currentDemo.type === 'transpose') {
      const aData = currentDemo.operands[0].data;
      const rows = aData.length;
      const cols = aData[0].length;
      let srcRow = 0, srcCol = 0;

      const animateStep = () => {
        if (srcRow >= rows) {
          setHighlighted({ a: [], b: [], c: [], formula: '' });
          return;
        }

        setHighlighted({
          a: [{ row: srcRow, col: srcCol }],
          b: [{ row: srcCol, col: srcRow }],
          c: [],
          formula: `A[${srcRow},${srcCol}] → Aᵀ[${srcCol},${srcRow}]`
        });

        timeoutRef.current.next = setTimeout(() => {
          srcCol++;
          if (srcCol >= cols) {
            srcCol = 0;
            srcRow++;
          }
          if (srcRow < rows) {
            animateStep();
          }
        }, 800);
      };

      timeoutRef.current.start = setTimeout(animateStep, 300);
    }
    else if (currentDemo.type === 'reduction') {
      const aData = currentDemo.operands[0].data;
      const rows = aData.length;
      const cols = aData[0].length;
      let row = 0;

      const animateRow = () => {
        if (row >= rows) {
          setHighlighted({ a: [], b: [], c: [], formula: '' });
          return;
        }

        let colIdx = 0;
        const rowElements: { row: number; col: number }[] = [];

        const animateElement = () => {
          if (colIdx >= cols) {
            setHighlighted({
              a: rowElements,
              b: [],
              c: [{ row: 0, col: row }],
              formula: `Row ${row}: ${aData[row].join(' + ')} = ${aData[row].reduce((s, v) => s + v, 0)}`
            });
            timeoutRef.current.nextRow = setTimeout(() => {
              row++;
              if (row < rows) {
                animateRow();
              }
            }, 800);
            return;
          }

          rowElements.push({ row, col: colIdx });

          setHighlighted({
            a: rowElements,
            b: [],
            c: [],
            formula: `Summing: ${aData[row].slice(0, colIdx + 1).join(' + ')}...`
          });

          timeoutRef.current.next = setTimeout(() => {
            colIdx++;
            animateElement();
          }, 400);
        };

        animateElement();
      };

      timeoutRef.current.start = setTimeout(animateRow, 300);
    }
    else if (currentDemo.type === 'matmul') {
      const aData = currentDemo.operands[0].data;
      const bData = currentDemo.operands[1].data;
      const aRows = aData.length;
      const aCols = aData[0].length;
      const bCols = bData[0].length;
      let i = 0, j = 0, k = 0;

      const animateMatmul = () => {
        if (i >= aRows) {
          setHighlighted({ a: [], b: [], c: [], formula: '' });
          return;
        }

        const animateResult = () => {
          if (j >= bCols) {
            i++; j = 0; k = 0;
            if (i < aRows) {
              timeoutRef.current.next = setTimeout(animateMatmul, 800);
            }
            return;
          }

          if (k < aCols) {
            const aVal = aData[i][k];
            const bVal = bData[k][j];
            const partialSum = currentDemo.result[i][j];
            
            setHighlighted({
              a: [{ row: i, col: k }],
              b: [{ row: k, col: j }],
              c: [],
              formula: `C[${i},${j}] += ${aVal} × ${bVal} → ${partialSum}`
            });

            timeoutRef.current.k = setTimeout(() => {
              k++;
              animateResult();
            }, 600);
          } else {
            setHighlighted({
              a: [],
              b: [],
              c: [{ row: i, col: j }],
              formula: `C[${i},${j}] = ${currentDemo.result[i][j]}`
            });

            timeoutRef.current.result = setTimeout(() => {
              j++; k = 0;
              animateResult();
            }, 600);
          }
        };

        animateResult();
      };

      timeoutRef.current.start = setTimeout(animateMatmul, 300);
    }
    else {
      const resultRows = currentDemo.result.length;
      const resultCols = currentDemo.result[0].length;
      let row = 0, col = 0;

      const animateStep = () => {
        if (row >= resultRows) {
          setHighlighted({ a: [], b: [], c: [], formula: '' });
          return;
        }

        setHighlighted({
          a: [{ row, col }],
          b: [{ row, col }],
          c: [],
          formula: `${currentDemo.operands[0].data[row][col]} + ${currentDemo.operands[1].data[row][col]} = ${currentDemo.result[row][col]}`
        });

        timeoutRef.current.next = setTimeout(() => {
          setHighlighted({
            a: [{ row, col }],
            b: [{ row, col }],
            c: [{ row, col }],
            formula: `Result: ${currentDemo.result[row][col]}`
          });

          timeoutRef.current.result = setTimeout(() => {
            col++;
            if (col >= resultCols) {
              col = 0;
              row++;
            }
            if (row < resultRows) {
              animateStep();
            }
          }, 400);
        }, 600);
      };

      timeoutRef.current.start = setTimeout(animateStep, 300);
    }
  };

  useEffect(() => {
    Object.values(timeoutRef.current).forEach(t => clearTimeout(t));
    setHighlighted({ a: [], b: [], c: [], formula: '' });
  }, [activeOperation]);

  const isHighlighted = (operandIndex: number, row: number, col: number) => {
    if (operandIndex === 0) {
      return highlighted.a.some(h => h.row === row && h.col === col);
    }
    if (operandIndex === 1) {
      return highlighted.b.some(h => h.row === row && h.col === col);
    }
    return false;
  };

  const isResultHighlighted = (row: number, col: number) => {
    return highlighted.c.some(h => h.row === row && h.col === col);
  };

  const isDimmed = (operandIndex: number, row: number, col: number) => {
    if (operandIndex === 0 && highlighted.a.length > 0) {
      return !highlighted.a.some(h => h.row === row && h.col === col);
    }
    if (operandIndex === 1 && highlighted.b.length > 0) {
      return !highlighted.b.some(h => h.row === row && h.col === col);
    }
    return false;
  };

  const renderOperand = (data: number[][], name: string, operandIndex: number) => (
    <div className={`operand ${operandIndex === 0 ? 'left' : 'right'}`}>
      <div className="operand-label">{name}</div>
      <div className="operand-matrix">
        {data.map((r, i) => (
          <div key={i} className="matrix-row">
            {r.map((val, j) => (
              <div 
                key={j} 
                className={`matrix-cell ${isHighlighted(operandIndex, i, j) ? 'highlight' : ''} ${isDimmed(operandIndex, i, j) ? 'dimmed' : ''}`}
              >
                {val}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  const renderResult = () => {
    const data = currentDemo.result;
    return (
      <div className="result">
        <div className="result-label">=</div>
        <div className="result-matrix">
          {data.map((r, i) => (
            <div key={i} className="matrix-row">
              {r.map((val, j) => (
                <div 
                  key={j} 
                  className={`matrix-cell result ${isResultHighlighted(i, j) ? 'highlight' : ''}`}
                >
                  {val}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="tensor-operations">
      <h3>Tensor Operations</h3>
      <p className="description">Visualize common tensor mathematical operations</p>
      
      <div className="operation-tabs">
        {demos.map((demo, idx) => (
          <button
            key={idx}
            className={activeOperation === idx ? 'active' : ''}
            onClick={() => setActiveOperation(idx)}
          >
            {demo.name}
          </button>
        ))}
      </div>
      
      <div className="operation-header">
        <h4>{currentDemo.operation}</h4>
        <p>{currentDemo.description}</p>
      </div>
      
      {highlighted.formula && (
        <div className="formula-display">{highlighted.formula}</div>
      )}
      
      <div className="operation-visualization">
        <div className="operands-container">
          {currentDemo.operands.map((op, idx) => (
            <React.Fragment key={idx}>
              {renderOperand(op.data, op.name, idx)}
              {idx < currentDemo.operands.length - 1 && (
                <div className="operator">{currentDemo.type === 'matmul' ? '@' : 
                  currentDemo.operation.includes('+') ? '+' : 
                  currentDemo.operation.includes('·') ? '·' : 
                  currentDemo.operation.includes('⊙') ? '⊙' : '+'}</div>
              )}
            </React.Fragment>
          ))}
        </div>
        {renderResult()}
      </div>
      
      <button className="animate-btn" onClick={runAnimation}>
        ▶ Replay Animation
      </button>
      
      <div className="operation-info">
        <h4>Operation Details:</h4>
        <div className="info-grid">
          <div className="info-card">
            <h5>Complexity</h5>
            <p>
              {currentDemo.type === 'matmul' ? 'O(n³)' : 
               currentDemo.type === 'elementwise' ? 'O(n)' :
               currentDemo.type === 'transpose' ? 'O(n)' : 'O(n)'}
            </p>
          </div>
          <div className="info-card">
            <h5>Output Shape</h5>
            <p>
              {currentDemo.operands.length === 2 
                ? `(${currentDemo.result.length}, ${currentDemo.result[0].length})`
                : `(${currentDemo.result.length}, ${currentDemo.result[0]?.length || 1})`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TensorOperations;
