import React, { useState } from 'react';
import './InPlaceOperation.css';

type OperationType = 'add' | 'mul' | 'copy';

interface MemorySlot {
  id: number;
  value: number;
  address: string;
}

const InPlaceOperation: React.FC = () => {
  const [operationType, setOperationType] = useState<OperationType>('add');
  const [step, setStep] = useState(0);
  const [aSlots, setASlots] = useState<MemorySlot[]>([
    { id: 1, value: 1.0, address: '0x1000' },
    { id: 2, value: 2.0, address: '0x1004' },
    { id: 3, value: 3.0, address: '0x1008' },
    { id: 4, value: 4.0, address: '0x100C' }
  ]);
  const [bSlots, setBSlots] = useState<MemorySlot[]>([
    { id: 5, value: 0.5, address: '0x2000' },
    { id: 6, value: 0.5, address: '0x2004' },
    { id: 7, value: 0.5, address: '0x2008' },
    { id: 8, value: 0.5, address: '0x200C' }
  ]);
  const [highlightedSlot, setHighlightedSlot] = useState<number | null>(null);
  const [isUnsafe, setIsUnsafe] = useState(false);
  const [showUnsafeWarning, setShowUnsafeWarning] = useState(false);

  const operations = {
    add: {
      name: 'In-place Add',
      code: 'a.add_(b)',
      description: 'Adds b to a, modifying a directly',
      unsafe: true,
      formula: 'a[i] = a[i] + b[i]'
    },
    mul: {
      name: 'In-place Multiply',
      code: 'a.mul_(b)',
      description: 'Multiplies a by b, modifying a directly',
      unsafe: true,
      formula: 'a[i] = a[i] × b[i]'
    },
    copy: {
      name: 'Clone/Copy',
      code: 'a.clone()',
      description: 'Creates a new tensor with same values',
      unsafe: false,
      formula: 'c[i] = a[i]'
    }
  };

  const currentOp = operations[operationType];

  const runAnimation = () => {
    setShowUnsafeWarning(false);
    setStep(0);

    const isInPlace = operationType !== 'copy';
    
    if (isInPlace && aSlots.length > 0 && bSlots.length > 0 && aSlots[0].address === bSlots[0].address) {
      setShowUnsafeWarning(true);
      setIsUnsafe(true);
    }

    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        setHighlightedSlot(i);
        setStep(i + 1);

        if (isInPlace) {
          setASlots(prev => prev.map((slot, idx) => {
            if (idx === i) {
              if (operationType === 'add') {
                return { ...slot, value: slot.value + bSlots[idx].value };
              } else {
                return { ...slot, value: slot.value * bSlots[idx].value };
              }
            }
            return slot;
          }));
        }
      }, i * 600);
    }

    setTimeout(() => {
      setHighlightedSlot(null);
    }, 4 * 600);
  };

  const handleReset = () => {
    setStep(0);
    setHighlightedSlot(null);
    setIsUnsafe(false);
    setShowUnsafeWarning(false);
    setASlots([
      { id: 1, value: 1.0, address: '0x1000' },
      { id: 2, value: 2.0, address: '0x1004' },
      { id: 3, value: 3.0, address: '0x1008' },
      { id: 4, value: 4.0, address: '0x100C' }
    ]);
  };

  const handleShareMemory = () => {
    setBSlots(prev => prev.map(slot => ({ ...slot, address: '0x1000' })));
  };

  return (
    <div className="inplace-operation">
      <div className="inplace-header">
        <h2>In-Place Operations</h2>
        <p>Understanding memory sharing and in-place modifications in tensors</p>
      </div>

      <div className="inplace-controls">
        {(['add', 'mul', 'copy'] as OperationType[]).map(op => (
          <button
            key={op}
            className={`inplace-btn ${operationType === op ? 'active' : ''}`}
            onClick={() => setOperationType(op)}
          >
            {operations[op].name}
          </button>
        ))}
        <button className="inplace-btn play" onClick={runAnimation}>
          ▶ Run
        </button>
        <button className="inplace-btn danger" onClick={handleShareMemory}>
          ⚠ Share Memory
        </button>
        <button className="inplace-btn" onClick={handleReset}>
          ↺ Reset
        </button>
      </div>

      {showUnsafeWarning && (
        <div className="warning-box">
          <h4>⚠ Memory Conflict Detected!</h4>
          <p>
            Tensor <code>a</code> and <code>b</code> share the same memory address.
            This in-place operation will produce incorrect results because the values
            are being read and written to the same location simultaneously.
          </p>
        </div>
      )}

      <div className="inplace-content">
        <div className="inplace-section">
          <h3>Memory State</h3>
          <div className="memory-visualization">
            <div className="variable-row">
              <span className="variable-label">a =</span>
              <div className="variable-slots">
                {aSlots.map((slot, idx) => (
                  <div key={slot.id}>
                    <div
                      className={`memory-slot ${highlightedSlot === idx ? 'highlight' : ''} ${isUnsafe && step > idx ? 'updated' : ''}`}
                    >
                      {slot.value.toFixed(1)}
                    </div>
                    <div className="memory-address">{slot.address}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="variable-row">
              <span className="variable-label">b =</span>
              <div className="variable-slots">
                {bSlots.map((slot, idx) => (
                  <div key={slot.id}>
                    <div
                      className={`memory-slot ${highlightedSlot === idx ? 'highlight' : ''} ${isUnsafe && step > idx ? 'shared' : ''}`}
                    >
                      {slot.value.toFixed(1)}
                    </div>
                    <div className="memory-address">{slot.address}</div>
                  </div>
                ))}
              </div>
            </div>

            {operationType !== 'copy' && (
              <div className="operation-display">
                <div className="before">
                  Before: a = [{aSlots.map(s => s.value.toFixed(1)).join(', ')}]
                </div>
                <div className="operation">
                  {currentOp.code}
                </div>
                <div className="after">
                  After: a = [{aSlots.map(s => s.value.toFixed(1)).join(', ')}]
                </div>
              </div>
            )}
          </div>

          <div style={{ marginTop: '15px' }}>
            <h4>Operation Details</h4>
            <table className="comparison-table">
              <tbody>
                <tr>
                  <th>Method</th>
                  <td><code>{currentOp.code}</code></td>
                </tr>
                <tr>
                  <th>Formula</th>
                  <td><code>{currentOp.formula}</code></td>
                </tr>
                <tr>
                  <th>Memory</th>
                  <td className={currentOp.unsafe ? 'bad' : 'good'}>
                    {currentOp.unsafe ? 'Modifies in-place' : 'Creates new tensor'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="inplace-section">
          <h3>Safety Information</h3>

          <div className="inplace-info">
            <h4>In-Place Operations</h4>
            <p>
              PyTorch methods ending with <code>_</code> modify the tensor in-place.
            </p>
            <p>
              <code>x.add_(y)</code> modifies <code>x</code> directly without allocation.
            </p>
          </div>

          {currentOp.unsafe ? (
            <div className="warning-box">
              <h4>Danger of In-Place</h4>
              <p>In-place operations can cause issues when:</p>
              <p><code>1.</code> Input and output share memory</p>
              <p><code>2.</code> Used in autograd computation graph</p>
              <p><code>3.</code> Multiple references to same tensor</p>
            </div>
          ) : (
            <div className="safe-box">
              <h4>Safe Alternative</h4>
              <p><code>clone()</code> creates a new tensor with copied data.</p>
              <p><code>detach()</code> removes tensor from computation graph.</p>
              <p>Use <code>x.clone().add_(y)</code> for safety.</p>
            </div>
          )}

          <div className="inplace-info">
            <h4>Best Practices</h4>
            <p><code>a = a + b</code> - Creates new tensor (safe)</p>
            <p><code>a.add_(b)</code> - Modifies a in-place (fast, risky)</p>
            <p><code>a = a.clone(); a.add_(b)</code> - Safe and explicit</p>
          </div>

          <table className="comparison-table">
            <thead>
              <tr>
                <th>Operation</th>
                <th>Memory</th>
                <th>Safety</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>x = x + y</code></td>
                <td>New allocation</td>
                <td className="good">Safe</td>
              </tr>
              <tr>
                <td><code>x.add_(y)</code></td>
                <td>In-place</td>
                <td className="bad">Risky</td>
              </tr>
              <tr>
                <td><code>x.clone().add_(y)</code></td>
                <td>New allocation</td>
                <td className="good">Safe</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InPlaceOperation;
