import { useState, useEffect, useRef } from 'react';

interface CrossEntropyLossProps {
  className?: string;
}

type DemoScenario = 'binary' | 'multi-class';

interface ScenarioConfig {
  name: string;
  logits: number[];
  label: number;
  description: string;
}

const demoScenarios: Record<DemoScenario, ScenarioConfig> = {
  binary: {
    name: 'Binary Classification',
    logits: [2.0, -1.5],
    label: 0,
    description: 'Two classes: class 0 and class 1. Logits are raw model outputs before softmax.',
  },
  'multi-class': {
    name: 'Multi-class Classification',
    logits: [2.0, 1.0, 0.5],
    label: 0,
    description: 'Three classes. Cross-entropy measures how well predicted probabilities match the true label.',
  },
};

function softmax(logits: number[]): number[] {
  const maxLogit = Math.max(...logits);
  const exp = logits.map(l => Math.exp(l - maxLogit));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map(e => e / sum);
}

function crossEntropyLoss(probs: number[], label: number): number {
  return -Math.log(probs[label] + 1e-10);
}

export default function CrossEntropyLoss({ className = '' }: CrossEntropyLossProps) {
  const [scenario, setScenario] = useState<DemoScenario>('binary');
  const [logits, setLogits] = useState<number[]>(demoScenarios.binary.logits);
  const [label, setLabel] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationProgress, setAnimationProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  const config = demoScenarios[scenario];
  const probs = softmax(logits);
  const loss = crossEntropyLoss(probs, label);

  useEffect(() => {
    if (isAnimating) {
      const startTime = Date.now();
      const duration = 2000;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        setAnimationProgress(progress);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setIsAnimating(false);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    } else {
      setAnimationProgress(1);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [logits, label]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padding = 60;
    const graphWidth = width - 2 * padding;
    const graphHeight = height - 2 * padding;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding + (graphHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    for (let i = 0; i <= 6; i++) {
      const x = padding + (graphWidth / 6) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(padding, height - padding - graphHeight * 0.8);

    for (let x = 0; x <= 1; x += 0.02) {
      const displayX = padding + x * graphWidth;
      const displayY = height - padding - Math.min(x * 0.8, 1) * graphHeight * 0.8 - Math.exp(x * 3) * 0.02 * graphHeight;
      if (x === 0) {
        ctx.moveTo(displayX, displayY);
      } else {
        ctx.lineTo(displayX, displayY);
      }
    }
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i <= 6; i++) {
      const x = padding + (graphWidth / 6) * i;
      ctx.fillText((i / 6).toFixed(1), x, height - padding + 20);
    }
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const y = height - padding - (graphHeight / 4) * i;
      ctx.fillText((i * 0.5).toFixed(1), padding - 10, y + 4);
    }

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Predicted Probability (p)', width / 2, height - 15);
    ctx.save();
    ctx.translate(20, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Loss', 0, 0);
    ctx.restore();

    if (animationProgress > 0) {
      ctx.fillStyle = `rgba(74, 222, 128, ${animationProgress * 0.3})`;
      ctx.fillRect(padding, padding, graphWidth, graphHeight);

      const probX = probs[label] * graphWidth + padding;
      const lossY = Math.min(loss, 5) / 5 * graphHeight;
      const displayY = height - padding - lossY;

      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(probX, displayY, 8 * animationProgress, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(probX, displayY);
      ctx.lineTo(probX, height - padding);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Loss: ${loss.toFixed(4)}`, width / 2, padding - 20);
    }

  }, [probs, loss, animationProgress, logits, label]);

  const handleLogitChange = (index: number, value: string) => {
    const newLogits = [...logits];
    newLogits[index] = parseFloat(value) || 0;
    setLogits(newLogits);
    setIsAnimating(true);
  };

  const handleScenarioChange = (newScenario: DemoScenario) => {
    setScenario(newScenario);
    setLogits(demoScenarios[newScenario].logits);
    setLabel(0);
    setIsAnimating(true);
  };

  const updateRandom = () => {
    const newLogits = logits.map(() => Math.random() * 4 - 2);
    setLogits(newLogits);
    setIsAnimating(true);
  };

  return (
    <div className={`loss-module ${className}`} style={{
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
        color: '#4ade80',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <span>📊</span> Cross-Entropy Loss Visualization
      </h2>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {(['binary', 'multi-class'] as DemoScenario[]).map(s => (
          <button
            key={s}
            onClick={() => handleScenarioChange(s)}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              background: scenario === s ? '#4ade80' : '#334155',
              color: scenario === s ? '#0f172a' : '#94a3b8',
              transition: 'all 0.2s ease',
            }}
          >
            {s === 'binary' ? 'Binary Classification' : 'Multi-class Classification'}
          </button>
        ))}
      </div>

      <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '16px', lineHeight: '1.6' }}>
        {config.description}
      </p>

      <div style={{
        background: '#1e293b',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
      }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '12px', color: '#f1f5f9' }}>
          Logits (Raw Model Outputs)
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
          {logits.map((logit, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '13px', color: '#94a3b8' }}>
                Class {i}:
              </label>
              <input
                type="number"
                value={logit.toFixed(2)}
                onChange={(e) => handleLogitChange(i, e.target.value)}
                step="0.1"
                style={{
                  width: '80px',
                  padding: '6px 10px',
                  borderRadius: '4px',
                  border: '1px solid #334155',
                  background: '#0f172a',
                  color: '#f1f5f9',
                  fontSize: '14px',
                }}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ fontSize: '13px', color: '#94a3b8' }}>True Label:</label>
          {logits.map((_, i) => (
            <button
              key={i}
              onClick={() => { setLabel(i); setIsAnimating(true); }}
              style={{
                padding: '6px 14px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                background: label === i ? '#4ade80' : '#334155',
                color: label === i ? '#0f172a' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              Class {i}
            </button>
          ))}
        </div>
      </div>

      <div style={{
        background: '#1e293b',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
      }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '12px', color: '#f1f5f9' }}>
          Probabilities (Softmax)
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {probs.map((p, i) => (
            <div key={i} style={{
              background: '#0f172a',
              padding: '10px 16px',
              borderRadius: '6px',
              minWidth: '100px',
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>
                Class {i}
              </div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: p === Math.max(...probs ? probs : [0,1]) ? '#4ade80' : '#f1f5f9' }}>
                {(p * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        background: '#0f172a',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
        border: '2px solid #4ade80',
      }}>
        <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
          Cross-Entropy Loss
        </div>
        <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4ade80' }}>
          {loss.toFixed(6)}
        </div>
        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
          Formula: L = -log(p_true_class)
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={700}
        height={400}
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '8px',
          background: '#0f172a',
        }}
      />

      <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
        <button
          onClick={updateRandom}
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
          🎲 Random Logits
        </button>
        <button
          onClick={() => setIsAnimating(true)}
          style={{
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            background: '#4ade80',
            color: '#0f172a',
            transition: 'all 0.2s ease',
          }}
        >
          ▶️ Animate
        </button>
      </div>

      <div style={{
        marginTop: '24px',
        padding: '16px',
        background: '#1e293b',
        borderRadius: '8px',
        borderLeft: '4px solid #4ade80',
      }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#f1f5f9' }}>
          💡 Key Insights
        </h4>
        <ul style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.8', paddingLeft: '20px' }}>
          <li><strong style={{ color: '#f1f5f9' }}>Low loss</strong> = High probability for correct class (good prediction)</li>
          <li><strong style={{ color: '#f1f5f9' }}>High loss</strong> = Low probability for correct class (bad prediction)</li>
          <li>As predicted probability → 0, loss → ∞ (penalty grows exponentially)</li>
          <li>Cross-entropy is the standard loss function for classification tasks</li>
        </ul>
      </div>
    </div>
  );
}
