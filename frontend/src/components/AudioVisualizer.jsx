import { useEffect, useRef } from 'react';
import { usePlayer } from '../context/PlayerContext';

export default function AudioVisualizer({ height = 48, barCount = 28 }) {
  const canvasRef = useRef(null);
  const { isPlaying, analyserRef } = usePlayer();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let phase = 0;

    const render = () => {
      const { width, height: h } = canvas;
      ctx.clearRect(0, 0, width, h);

      let data = null;
      if (analyserRef?.current && isPlaying) {
        const buffer = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(buffer);
        const sum = buffer.reduce((a, b) => a + b, 0);
        if (sum > 0) data = buffer;
      }

      const barWidth = width / barCount;
      phase += 0.08;

      for (let i = 0; i < barCount; i++) {
        let ratio = 0.12;
        if (isPlaying) {
          if (data) {
            ratio = Math.max(0.12, data[i % data.length] / 255);
          } else {
            // Smooth harmonic fallback when external MP3 blocks CORS frequency data
            ratio = 0.25 + 0.55 * Math.abs(Math.sin(phase + i * 0.45) * Math.cos(phase * 0.5 + i * 0.2));
          }
        }

        const barHeight = ratio * (h - 4);
        const x = i * barWidth + 2;
        const y = h - barHeight;

        const grad = ctx.createLinearGradient(0, y, 0, h);
        grad.addColorStop(0, '#a3e635');
        grad.addColorStop(1, '#8b5cf6');
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.roundRect(x, y, Math.max(2, barWidth - 4), barHeight, 4);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, analyserRef, barCount]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={height}
      className="w-full h-full"
      aria-label="Audio frequency visualizer"
    />
  );
}
