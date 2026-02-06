import { useState, useEffect, useRef, useCallback } from 'react';

interface MSELossProps {
  className?: string;
}

interface DataPoint {
  x: number;
  y: number;
  prediction: number;
  residual: number;
}

const generateDataPoints = (numPoints: number): DataPoint[] => {
  const points: DataPoint[] = [];
  for (let i = 0; i < numPoints; i++) {
    const x = (i / numPoints) * 10;
    const trueY = 2 * x + 1 + (Math.random() - 0.5) * 3;
    points.push({
      x,
      y: trueY,
      prediction: 0,
      residual: 0,
    });
  }
  return points;
};

const calculateMSE = (points: DataPoint[]): number => {
  if (points.length === 0) return 0;
  const sumSquaredError = points.reduce((sum, p) => sum + p.residual * p.residual, 0);
  return sumSquaredError / points.length;
};

export default function MSELoss({ className = '' }: MSELossProps) {
  const [dataPoints, setDataPoints] = useState<DataPoint[]>(() => generateDataPoints(10));
  const [predictionLine, setPredictionLine] = useState({ slope: 0, intercept: 0 });
  const [isAnimating, setIsAnimating] = useState(false);
  const [showResiduals, setShowResiduals] = useState(true);
  const [numPoints, setNumPoints] = useState(10);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  const updatePredictions = useCallback((slope: number, intercept: number, animate: boolean = false) => {
    const duration = animate ? 1500 : 0;
    const startTime = Date.now();
    const startSlope = predictionLine.slope;
    const startIntercept = predictionLine.intercept;

    const animateStep = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      const currentSlope = startSlope + (slope - startSlope) * easeProgress;
      const currentIntercept = startIntercept + (intercept - startIntercept) * easeProgress;

      setPredictionLine({ slope: currentSlope, intercept: currentIntercept });

      const updatedPoints = dataPoints.map(p => {
        const prediction = currentSlope * p.x + currentIntercept;
        return { ...p, prediction, residual: p.y - prediction };
      });
      setDataPoints(updatedPoints);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animateStep);
      } else {
        setIsAnimating(false);
      }
    };

    if (animate) {
      setIsAnimating(true);
      animationRef.current = requestAnimationFrame(animateStep);
    } else {
      const finalPoints = dataPoints.map(p => {
        const prediction = slope * p.x + intercept;
        return { ...p, prediction, residual: p.y - prediction };
      });
      setDataPoints(finalPoints);
      setPredictionLine({ slope, intercept });
    }
  }, [dataPoints, predictionLine]);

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
    for (let i = 0; i <= 5; i++) {
      const y = padding + (graphHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 5; i++) {
      const x = padding + (graphWidth / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i <= 5; i++) {
      const x = padding + (graphWidth / 5) * i;
      ctx.fillText(i.toString(), x, height - padding + 20);
    }
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const y = height - padding - (graphHeight / 5) * i;
      ctx.fillText((i * 4).toString(), padding - 10, y + 4);
    }

    const xScale = graphWidth / 10;
    const yScale = graphHeight / 20;

    dataPoints.forEach(point => {
      const px = padding + point.x * xScale;
      const py = height - padding - point.y * yScale;

      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#60a5fa';
      ctx.fill();
    });

    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const startX = 0;
    const startY = predictionLine.slope * startX + predictionLine.intercept;
    const endX = 10;
    const endY = predictionLine.slope * endX + predictionLine.intercept;

    ctx.moveTo(padding + startX * xScale, height - padding - startY * yScale);
    ctx.lineTo(padding + endX * xScale, height - padding - endY * yScale);
    ctx.stroke();

    if (showResiduals) {
      dataPoints.forEach(point => {
        const px = padding + point.x * xScale;
        const py = height - padding - point.y * yScale;
        const predY = predictionLine.slope * point.x + predictionLine.intercept;
        const predPy = height - padding - predY * yScale;

        const residual = Math.abs(point.y - predY);
        const alpha = Math.max(0.2, 1 - residual / 15);

        ctx.strokeStyle = `rgba(248, 113, 113, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, predPy);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    }

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Input (x)', width / 2, height - 15);
    ctx.save();
    ctx.translate(20, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Output (y)', 0, 0);
    ctx.restore();

    const mse = calculateMSE(dataPoints);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(width - 180, padding - 40, 160, 80);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2;
    ctx.strokeRect(width - 180, padding - 40, 160, 80);

    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`MSE: ${mse.toFixed(4)}`, width - 100, padding - 5);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`y = ${predictionLine.slope.toFixed(2)}x + ${predictionLine.intercept.toFixed(2)}`, width - 100, padding + 20);

  }, [dataPoints, predictionLine, showResiduals]);

  const handleRegenerate = () => {
    setDataPoints(generateDataPoints(numPoints));
    setPredictionLine({ slope: 0, intercept: 0 });
    setIsAnimating(true);
    setTimeout(() => updatePredictions(2, 1, true), 100);
  };

  const handleFitLine = () => {
    let slopeSum = 0, interceptSum = 0;
    let n = dataPoints.length;

    const xMean = dataPoints.reduce((sum, p) => sum + p.x, 0) / n;
    const yMean = dataPoints.reduce((sum, p) => sum + p.y, 0) / n;

    let numerator = 0, denominator = 0;
    dataPoints.forEach(p => {
      numerator += (p.x - xMean) * (p.y - yMean);
      denominator += (p.x - xMean) ** 2;
    });

    slopeSum = denominator !== 0 ? numerator / denominator : 0;
    interceptSum = yMean - slopeSum * xMean;

    updatePredictions(slopeSum, interceptSum, true);
  };

  const handleSlopeChange = (value: string) => {
    const slope = parseFloat(value) || 0;
    updatePredictions(slope, predictionLine.intercept, true);
  };

  const handleInterceptChange = (value: string) => {
    const intercept = parseFloat(value) || 0;
    updatePredictions(predictionLine.slope, intercept, true);
  };

  const randomizeLine = () => {
    const slope = Math.random() * 3 - 0.5;
    const intercept = Math.random() * 8 + 1;
    updatePredictions(slope, intercept, true);
  };

  return (
    <div className={`mse-loss-module ${className}`} style={{
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      borderRadius: '12px',
      padding: '24px',
      margin: '16px 0',
      color: '#f1f5f9',
      fontFamily: 'system-ui, monospace',
      minHeight: 'calc(100vh - 220px)',
    }}>
      <h2 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: '#60a5fa',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <span>📈</span> Mean Squared Error (MSE) Animation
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
            Number of Data Points
          </label>
          <input
            type="range"
            min="5"
            max="30"
            value={numPoints}
            onChange={(e) => setNumPoints(parseInt(e.target.value))}
            style={{ width: '100%', marginBottom: '8px' }}
          />
          <div style={{ fontSize: '14px', color: '#f1f5f9', fontWeight: '500' }}>
            {numPoints} points
          </div>
        </div>

        <div style={{
          background: '#1e293b',
          borderRadius: '8px',
          padding: '16px',
        }}>
          <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
            Line Slope (m)
          </label>
          <input
            type="range"
            min="-1"
            max="4"
            step="0.1"
            value={predictionLine.slope}
            onChange={(e) => handleSlopeChange(e.target.value)}
            style={{ width: '100%', marginBottom: '8px' }}
            disabled={isAnimating}
          />
          <div style={{ fontSize: '14px', color: '#f1f5f9', fontWeight: '500' }}>
            {predictionLine.slope.toFixed(2)}
          </div>
        </div>

        <div style={{
          background: '#1e293b',
          borderRadius: '8px',
          padding: '16px',
        }}>
          <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
            Line Intercept (b)
          </label>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={predictionLine.intercept}
            onChange={(e) => handleInterceptChange(e.target.value)}
            style={{ width: '100%', marginBottom: '8px' }}
            disabled={isAnimating}
          />
          <div style={{ fontSize: '14px', color: '#f1f5f9', fontWeight: '500' }}>
            {predictionLine.intercept.toFixed(2)}
          </div>
        </div>
      </div>

      <div style={{
        background: '#1e293b',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '16px',
        display: 'flex',
        gap: '16px',
        alignItems: 'center',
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
          onClick={handleFitLine}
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
          📊 Best Fit Line
        </button>
        <button
          onClick={randomizeLine}
          style={{
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            background: '#8b5cf6',
            color: '#ffffff',
            transition: 'all 0.2s ease',
          }}
        >
          🎲 Random Line
        </button>
        <button
          onClick={() => setShowResiduals(!showResiduals)}
          style={{
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            background: showResiduals ? '#f59e0b' : '#334155',
            color: showResiduals ? '#0f172a' : '#94a3b8',
            transition: 'all 0.2s ease',
          }}
        >
          {showResiduals ? '🙈 Hide Residuals' : '👆 Show Residuals'}
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={700}
        height={450}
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
        borderLeft: '4px solid #60a5fa',
      }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#f1f5f9' }}>
          💡 Key Insights - MSE Loss
        </h4>
        <ul style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.8', paddingLeft: '20px' }}>
          <li><strong style={{ color: '#f1f5f9' }}>MSE</strong> = Mean of Squared Residuals</li>
          <li>Red vertical lines show <strong style={{ color: '#f1f5f9' }}>residuals</strong> (errors) between data points and prediction line</li>
          <li>MSE <strong style={{ color: '#f1f5f9' }}>penalizes large errors heavily</strong> (squared term)</li>
          <li>Best fit line minimizes the sum of squared errors</li>
          <li>MSE is the standard loss function for <strong style={{ color: '#f1f5f9' }}>regression</strong> tasks</li>
        </ul>
      </div>

      <div style={{
        marginTop: '16px',
        padding: '12px 16px',
        background: '#0f172a',
        borderRadius: '6px',
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#94a3b8',
      }}>
        <strong style={{ color: '#60a5fa' }}>Formula:</strong> MSE = (1/n) × Σ(yᵢ - ŷᵢ)²
      </div>
    </div>
  );
}
