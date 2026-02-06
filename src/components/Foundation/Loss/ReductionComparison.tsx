import { useState, useEffect, useRef } from 'react';

interface ReductionComparisonProps {
  className?: string;
}

type ReductionType = 'mean' | 'sum';

interface SampleData {
  id: number;
  losses: number[];
}

export default function ReductionComparison({ className = '' }: ReductionComparisonProps) {
  const [sampleSize, setSampleSize] = useState(5);
  const [reductionType, setReductionType] = useState<ReductionType>('mean');
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  const [samples, setSamples] = useState<SampleData[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const newSamples: SampleData[] = [];
    for (let i = 0; i < sampleSize; i++) {
      const lossValues: number[] = [];
      for (let j = 0; j < 4; j++) {
        lossValues.push(Math.random() * 2 + 0.1);
      }
      newSamples.push({ id: i, losses: lossValues });
    }
    setSamples(newSamples);
  }, [sampleSize]);

  const calculateSum = (losses: number[]): number => {
    return losses.reduce((a, b) => a + b, 0);
  };

  const calculateMean = (losses: number[]): number => {
    return calculateSum(losses) / losses.length;
  };

  const getResult = (losses: number[]): number => {
    return reductionType === 'sum' ? calculateSum(losses) : calculateMean(losses);
  };

  useEffect(() => {
    if (!showAnimation || samples.length === 0) return;

    const interval = setInterval(() => {
      setAnimationStep(prev => {
        if (prev >= samples.length) {
          setShowAnimation(false);
          return prev;
        }
        return prev + 1;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [showAnimation, samples.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padding = 50;
    const cellWidth = (width - 2 * padding) / (Math.max(samples.length, 1));
    const cellHeight = (height - 2 * padding) / 5;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${reductionType === 'mean' ? 'Mean' : 'Sum'} Reduction Strategy`, width / 2, 30);
 '12px mon    ctx.font =ospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(reductionType === 'mean'
      ? 'Loss = (Σ individual_losses) / n'
      : 'Loss = Σ individual_losses', width / 2, 50);

    const maxLoss = Math.max(...samples.flatMap(s => s.losses), 0.1);
    const result = samples.length > 0 ? getResult(samples[0].losses) : 0;

    samples.forEach((sample, idx) => {
      const x = padding + idx * cellWidth + cellWidth * 0.1;
      const sampleY = padding;

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      roundRect(ctx, x, sampleY, cellWidth * 0.8, cellHeight * 3, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Sample ${idx + 1}`, x + cellWidth * 0.4, sampleY - 10);

      sample.losses.forEach((loss, lossIdx) => {
        const barHeight = (loss / maxLoss) * (cellHeight * 2.5);
        const barX = x + cellWidth * 0.15 + lossIdx * (cellWidth * 0.15);
        const barY = sampleY + cellHeight * 2.8 - barHeight;

        const isHighlighted = showAnimation && idx < animationStep;
        const baseColor = lossIdx === sample.losses.length - 1 ? '#4ade80' : '#60a5fa';

        ctx.fillStyle = isHighlighted ? baseColor : `${baseColor}88`;
        ctx.fillRect(barX, barY, cellWidth * 0.12, barHeight);

        if (lossIdx === sample.losses.length - 1) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '10px monospace';
          ctx.fillText(loss.toFixed(2), barX + cellWidth * 0.06, barY - 5);
        }
      });
    });

    if (samples.length > 0) {
      const resultX = padding + samples.length * cellWidth + 20;
      const resultY = padding + cellHeight * 1.5;

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 3;
      roundRect(ctx, resultX, resultY - 30, 120, 80, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Final Loss', resultX + 60, resultY - 5);

      ctx.font = 'bold 24px monospace';
      ctx.fillText(result.toFixed(4), resultX + 60, resultY + 30);

      ctx.font = '11px monospace';
      ctx.fillStyle = '#94a3b8';
      if (reductionType === 'mean') {
        const firstSample = samples[0].losses;
        ctx.fillText(`= (${firstSample.map(l => l.toFixed(1)).join('+')}) / ${firstSample.length}`, resultX + 60, resultY + 55);
      } else {
        const firstSample = samples[0].losses;
        ctx.fillText(`= ${firstSample.map(l => l.toFixed(1)).join('+')}`, resultX + 60, resultY + 55);
      }
    }

    const formulaY = height - 30;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(padding, formulaY - 20, width - 2 * padding, 35);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(padding, formulaY - 20, width - 2 * padding, 35);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px monospace';
    ctx.textAlign = 'center';
    if (reductionType === 'mean') {
      ctx.fillText('L = (1/n) × Σ Lᵢ  ←  Average of all sample losses (stable, batch-size independent)', width / 2, formulaY + 5);
    } else {
      ctx.fillText('L = Σ Lᵢ  ←  Sum of all sample losses (scales with batch size)', width / 2, formulaY + 5);
    }

  }, [samples, reductionType, showAnimation, animationStep]);

  function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  const handleRegenerate = () => {
    setAnimationStep(0);
    const newSamples: SampleData[] = [];
    for (let i = 0; i < sampleSize; i++) {
      const lossValues: number[] = [];
      for (let j = 0; j < 4; j++) {
        lossValues.push(Math.random() * 2 + 0.1);
      }
      newSamples.push({ id: i, losses: lossValues });
    }
    setSamples(newSamples);
  };

  return (
    <div className={`reduction-comparison ${className}`} style={{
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
        color: '#f472b6',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <span>📊</span> Reduction Strategy Comparison
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '20px',
      }}>
        <div style={{
          background: '#1e293b',
          borderRadius: '8px',
          padding: '16px',
        }}>
          <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
            Sample Size (batch_size)
          </label>
          <input
            type="range"
            min="3"
            max="10"
            value={sampleSize}
            onChange={(e) => setSampleSize(parseInt(e.target.value))}
            style={{ width: '100%', marginBottom: '8px' }}
          />
          <div style={{ fontSize: '14px', color: '#f1f5f9', fontWeight: '500' }}>
            {sampleSize} samples
          </div>
        </div>

        <div style={{
          background: '#1e293b',
          borderRadius: '8px',
          padding: '16px',
        }}>
          <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
            Reduction Type
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setReductionType('mean')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                background: reductionType === 'mean' ? '#4ade80' : '#334155',
                color: reductionType === 'mean' ? '#0f172a' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              Mean
            </button>
            <button
              onClick={() => setReductionType('sum')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                background: reductionType === 'sum' ? '#4ade80' : '#334155',
                color: reductionType === 'sum' ? '#0f172a' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              Sum
            </button>
          </div>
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
          onClick={handleRegenerate}
          style={{
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            background: '#3b82f6',
            color: '#ffffff',
            transition: 'all 0.2s ease',
          }}
        >
          🔄 Regenerate Data
        </button>
        <button
          onClick={() => { setAnimationStep(0); setShowAnimation(true); }}
          disabled={showAnimation}
          style={{
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: showAnimation ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            background: showAnimation ? '#334155' : '#4ade80',
            color: showAnimation ? '#64748b' : '#0f172a',
            transition: 'all 0.2s ease',
          }}
        >
          ▶️ Animate Reduction
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={800}
        height={380}
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '8px',
          background: '#0f172a',
        }}
      />

      <div style={{
        marginTop: '24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
      }}>
        <div style={{
          padding: '16px',
          background: '#1e293b',
          borderRadius: '8px',
          borderLeft: '4px solid #4ade80',
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#4ade80' }}>
            ✅ Mean (Average)
          </h4>
          <ul style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.8', paddingLeft: '16px' }}>
            <li><strong style={{ color: '#f1f5f9' }}>Stable</strong> across different batch sizes</li>
            <li>Loss value stays in similar range regardless of batch_size</li>
            <li>Recommended for most training scenarios</li>
            <li>Formula: <code style={{ color: '#60a5fa' }}>L = (1/n) × Σ Lᵢ</code></li>
          </ul>
        </div>

        <div style={{
          padding: '16px',
          background: '#1e293b',
          borderRadius: '8px',
          borderLeft: '4px solid #f472b6',
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#f472b6' }}>
            ⚠️ Sum
          </h4>
          <ul style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.8', paddingLeft: '16px' }}>
            <li><strong style={{ color: '#f1f5f9' }}>Scales</strong> with batch size</li>
            <li>Larger batches = larger loss values</li>
            <li>Learning rate may need adjustment when changing batch size</li>
            <li>Formula: <code style={{ color: '#60a5fa' }}>L = Σ Lᵢ</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
