import { useState, useEffect, useRef } from 'react';

interface LogSumExpProps {
  className?: string;
}

interface LogSumExpDemo {
  values: number[];
  max: number;
  naive: number;
  stable: number;
  error: number;
}

export default function LogSumExp({ className = '' }: LogSumExpProps) {
  const [logits, setLogits] = useState<number[]>([5.0, 2.0, 1.0, 0.5]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  const [demo, setDemo] = useState<LogSumExpDemo | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calculateLogSumExpNaive = (values: number[]): number => {
    return Math.log(values.reduce((sum, v) => sum + Math.exp(v), 0));
  };

  const calculateLogSumExpStable = (values: number[]): { result: number; max: number } => {
    const max = Math.max(...values);
    const sumExp = values.reduce((sum, v) => sum + Math.exp(v - max), 0);
    return { result: max + Math.log(sumExp), max };
  };

  useEffect(() => {
    const { result: stable, max } = calculateLogSumExpStable(logits);
    const naive = calculateLogSumExpNaive(logits);
    const error = Math.abs(naive - stable);

    setDemo({
      values: logits,
      max,
      naive,
      stable,
      error,
    });
  }, [logits]);

  useEffect(() => {
    if (!isAnimating || !demo) return;

    const steps = [
      { step: 1, label: 'Find max value' },
      { step: 2, label: 'Subtract max from each value' },
      { step: 3, label: 'Exponentiate shifted values' },
      { step: 4, label: 'Sum the exponentials' },
      { step: 5, label: 'Log the sum' },
      { step: 6, label: 'Add max back' },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep <= steps.length) {
        setAnimationStep(currentStep);
      } else {
        setIsAnimating(false);
        currentStep = 0;
      }
    }, 600);

    return () => clearInterval(interval);
  }, [isAnimating, demo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !demo) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const graphWidth = width - 2 * padding;
    const graphHeight = height - 2 * padding;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Log-Sum-Exp Numerical Stability Demo', width / 2, 28);

    ctx.font = '12px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Naive: ${demo.naive.toFixed(6)}  |  Stable: ${demo.stable.toFixed(6)}  |  Error: ${demo.error.toExponential(2)}`, width / 2, 48);

    const xSpacing = graphWidth / (logits.length + 2);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < logits.length; i++) {
      const x = padding + (i + 1.5) * xSpacing;
      ctx.fillText(`exp(${logits[i].toFixed(1)})`, x, height - padding + 20);
    }

    const maxExp = Math.max(...logits.map(v => Math.exp(v)));
    const expValues = logits.map(v => Math.exp(v));

    const naiveSum = expValues.reduce((a, b) => a + b, 0);

    expValues.forEach((exp, i) => {
      const x = padding + (i + 1.5) * xSpacing;
      const barHeight = Math.min((exp / maxExp) * (graphHeight * 0.6), graphHeight * 0.6);
      const y = height - padding - barHeight;

      let fillStyle = '#3b82f6';
      if (animationStep >= 2 && i < logits.length) {
        fillStyle = '#8b5cf6';
      }
      if (animationStep >= 3 && i < logits.length) {
        fillStyle = '#4ade80';
      }

      ctx.fillStyle = fillStyle;
      ctx.fillRect(x - xSpacing * 0.3, y, xSpacing * 0.6, barHeight);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(exp.toExponential(2), x, y - 8);
    });

    const sumX = padding + (logits.length + 1.5) * xSpacing;
    const sumBarHeight = Math.min((naiveSum / maxExp) * (graphHeight * 0.6), graphHeight * 0.6);
    const sumY = height - padding - sumBarHeight;

    ctx.fillStyle = animationStep >= 4 ? '#f472b6' : '#334155';
    ctx.fillRect(sumX - xSpacing * 0.3, sumY, xSpacing * 0.6, sumBarHeight);

    ctx.fillStyle = '#f472b6';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(naiveSum.toExponential(2), sumX, sumY - 8);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.fillText('Σ', sumX, height - padding + 20);

    if (animationStep >= 3) {
      const logY = height - padding - (Math.log(naiveSum) / 15) * graphHeight;
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(sumX, logY, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '11px monospace';
      ctx.fillText('log', sumX, logY + 4);
    }

    const overflowValues = logits.map(v => Math.exp(v));
    const hasOverflow = overflowValues.some(v => v > 1e308 || !isFinite(v));

    if (hasOverflow) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(padding, padding - 20, width - 2 * padding, 30);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('⚠️ NUMERICAL OVERFLOW: exp() produced Inf or NaN!', width / 2, padding + 1);
    }

    const formulaY = height - 20;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(padding, formulaY - 15, width - 2 * padding, 25);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(padding, formulaY - 15, width - 2 * padding, 25);

    ctx.fillStyle = '#4ade80';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('log(Σ exp(xᵢ))  vs  max(xᵢ) + log(Σ exp(xᵢ - max))', width / 2, formulaY + 4);

  }, [logits, animationStep, demo]);

  const handleAddLogit = () => {
    setLogits([...logits, Math.random() * 3]);
    setAnimationStep(0);
  };

  const handleRemoveLogit = () => {
    if (logits.length > 2) {
      setLogits(logits.slice(0, -1));
      setAnimationStep(0);
    }
  };

  const handleRandom = () => {
    const newLogits = logits.map(() => Math.random() * 8 + 0.5);
    setLogits(newLogits);
    setAnimationStep(0);
  };

  const handleLargeValues = () => {
    setLogits([1000, 998, 995, 990]);
    setAnimationStep(0);
  };

  const animate = () => {
    setAnimationStep(0);
    setIsAnimating(true);
  };

  return (
    <div className={`log-sum-exp ${className}`} style={{
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      borderRadius: '12px',
      padding: '24px',
      margin: '16px 0',
      color: '#f1f5f9',
      fontFamily: 'system-ui, monospace',
    }}>
      <h2 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#f59e0b',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <span>🔢</span> Log-Sum-Exp (LSE) Stability Trick
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        marginBottom: '20px',
      }}>
        <div style={{
          background: '#1e293b',
          borderRadius: '8px',
          padding: '16px',
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '12px', color: '#f1f5f9' }}>
            Input Logits (unnormalized log probabilities)
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            {logits.map((logit, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#0f172a',
                padding: '6px 10px',
                borderRadius: '4px',
              }}>
                <label style={{ fontSize: '12px', color: '#64748b' }}>x{i}:</label>
                <input
                  type="number"
                  value={logit.toFixed(2)}
                  onChange={(e) => {
                    const newLogits = [...logits];
                    newLogits[i] = parseFloat(e.target.value) || 0;
                    setLogits(newLogits);
                    setAnimationStep(0);
                  }}
                  step="0.1"
                  style={{
                    width: '70px',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: '1px solid #334155',
                    background: '#1e293b',
                    color: '#f1f5f9',
                    fontSize: '13px',
                  }}
                />
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={handleAddLogit}
              disabled={logits.length >= 8}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: 'none',
                cursor: logits.length >= 8 ? 'not-allowed' : 'pointer',
                fontSize: '12px',
                fontWeight: '500',
                background: logits.length >= 8 ? '#334155' : '#3b82f6',
                color: '#ffffff',
              }}
            >
              + Add
            </button>
            <button
              onClick={handleRemoveLogit}
              disabled={logits.length <= 2}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: 'none',
                cursor: logits.length <= 2 ? 'not-allowed' : 'pointer',
                fontSize: '12px',
                fontWeight: '500',
                background: logits.length <= 2 ? '#334155' : '#ef4444',
                color: '#ffffff',
              }}
            >
              - Remove
            </button>
            <button
              onClick={handleRandom}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '500',
                background: '#8b5cf6',
                color: '#ffffff',
              }}
            >
              🎲 Random
            </button>
            <button
              onClick={handleLargeValues}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '500',
                background: '#f59e0b',
                color: '#0f172a',
              }}
            >
              ⚠️ Large Values
            </button>
          </div>
        </div>

        <div style={{
          background: '#1e293b',
          borderRadius: '8px',
          padding: '16px',
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '12px', color: '#f1f5f9' }}>
            Calculation Comparison
          </h3>

          <div style={{
            marginBottom: '12px',
            padding: '10px',
            background: '#ef444420',
            borderRadius: '6px',
            border: '1px solid #ef4444',
          }}>
            <div style={{ fontSize: '12px', color: '#ef4444', marginBottom: '4px' }}>
              ❌ Naive (unstable)
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ef4444' }}>
              log(Σ exp(xᵢ)) = {demo?.naive.toFixed(6) || '...'}
            </div>
            {logits.some(v => v > 700) && (
              <div style={{ fontSize: '11px', color: '#fca5a5', marginTop: '6px' }}>
                ⚠️ exp({logits.filter(v => v > 700)[0]}) = overflow!
              </div>
            )}
          </div>

          <div style={{
            padding: '10px',
            background: '#4ade8020',
            borderRadius: '6px',
            border: '1px solid #4ade80',
          }}>
            <div style={{ fontSize: '12px', color: '#4ade80', marginBottom: '4px' }}>
              ✅ Stable (with max subtraction)
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#4ade80' }}>
              max + log(Σ exp(xᵢ - max)) = {demo?.stable.toFixed(6) || '...'}
            </div>
            <div style={{ fontSize: '11px', color: '#86efac', marginTop: '6px' }}>
              Using max = {demo?.max.toFixed(1)}
            </div>
          </div>

          {demo && (
            <div style={{
              marginTop: '12px',
              padding: '8px',
              background: '#1e293b',
              borderRadius: '4px',
              fontSize: '12px',
              color: '#94a3b8',
            }}>
              Numerical error: <span style={{ color: '#f59e0b' }}>{demo.error.toExponential(6)}</span>
            </div>
          )}
        </div>
      </div>

      <div style={{
        background: '#1e293b',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
      }}>
        <button
          onClick={animate}
          disabled={isAnimating}
          style={{
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: isAnimating ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            background: isAnimating ? '#334155' : '#4ade80',
            color: isAnimating ? '#64748b' : '#0f172a',
            transition: 'all 0.2s ease',
          }}
        >
          ▶️ {isAnimating ? 'Animating...' : 'Animate'}
        </button>
        <button
          onClick={() => { setAnimationStep(0); }}
          style={{
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            background: '#334155',
            color: '#94a3b8',
            transition: 'all 0.2s ease',
          }}
        >
          ↺ Reset
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={800}
        height={300}
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '8px',
          background: '#0f172a',
        }}
      />

      <div style={{
        marginTop: '24px',
        padding: '16px',
        background: '#1e293b',
        borderRadius: '8px',
        borderLeft: '4px solid #f59e0b',
      }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#f1f5f9' }}>
          💡 Why the Log-Sum-Exp Trick Works
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          <div>
            <h5 style={{ fontSize: '13px', fontWeight: '600', color: '#ef4444', marginBottom: '8px' }}>
              The Problem
            </h5>
            <ul style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.8', paddingLeft: '16px' }}>
              <li><code style={{ color: '#60a5fa' }}>exp(1000)</code> = Infinity (overflow)</li>
              <li>Direct log-sum-exp fails for large values</li>
              <li>Common in softmax and log-likelihood calculations</li>
            </ul>
          </div>
          <div>
            <h5 style={{ fontSize: '13px', fontWeight: '600', color: '#4ade80', marginBottom: '8px' }}>
              The Solution
            </h5>
            <ul style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.8', paddingLeft: '16px' }}>
              <li>Factor out max: <code style={{ color: '#60a5fa' }}>max + log(Σ exp(xᵢ - max))</code></li>
              <li><code style={{ color: '#60a5fa' }}>exp(xᵢ - max)</code> ≤ 1 (no overflow)</li>
              <li>Numerically stable for any input range</li>
            </ul>
          </div>
        </div>

        <div style={{
          marginTop: '16px',
          padding: '12px',
          background: '#0f172a',
          borderRadius: '6px',
          fontFamily: 'monospace',
          fontSize: '13px',
        }}>
          <div style={{ color: '#94a3b8', marginBottom: '8px' }}>
            <strong style={{ color: '#f8fafc' }}>Formula:</strong>
          </div>
          <div style={{ color: '#4ade80', marginBottom: '4px' }}>
            LSE(x) = max(x) + log(Σᵢ exp(xᵢ - max(x)))
          </div>
          <div style={{ color: '#64748b', fontSize: '12px' }}>
            Equivalent to: log(Σᵢ exp(xᵢ))  [but numerically stable]
          </div>
        </div>
      </div>
    </div>
  );
}
