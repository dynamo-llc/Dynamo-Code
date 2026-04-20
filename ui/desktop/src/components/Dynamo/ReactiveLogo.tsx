import React, { useEffect, useRef, useMemo } from 'react';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { cn } from '../../utils';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
}

interface ReactiveLogoProps {
  className?: string;
  size?: number;
}

export const ReactiveLogo: React.FC<ReactiveLogoProps> = ({ className, size = 40 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { blackwellState } = useBlackwell();
  const particles = useRef<Particle[]>([]);
  const requestRef = useRef<number>();

  const themeColors = useMemo(() => ({
    idle: '#00ccff', // Electric Blue
    thinking: '#ff00ff', // Cyber Pink
    executing: '#ffff00', // Warning Yellow
  }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const createParticle = () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = blackwellState === 'idle' ? 0.5 : blackwellState === 'thinking' ? 2 : 4;
      return {
        x: size / 2,
        y: size / 2,
        vx: Math.cos(angle) * speed * Math.random(),
        vy: Math.sin(angle) * speed * Math.random(),
        size: Math.random() * 2 + 1,
        color: themeColors[blackwellState],
        life: 1.0,
      };
    };

    const animate = () => {
      ctx.clearRect(0, 0, size, size);
      
      // Draw Inner Glow
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, themeColors[blackwellState] + '88');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);

      // Particle update
      if (Math.random() < (blackwellState === 'idle' ? 0.1 : 0.5)) {
        particles.current.push(createParticle());
      }

      particles.current = particles.current.filter((p) => p.life > 0);

      particles.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= blackwellState === 'idle' ? 0.01 : 0.03;
        
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [blackwellState, size, themeColors]);

  return (
    <div className={cn("relative flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="absolute inset-0 z-10"
      />
      {/* Fallback Static Icon or Glow */}
       <div 
        className={cn(
          "w-3 h-3 rounded-full blur-[2px] transition-colors duration-1000",
          blackwellState === 'idle' && "bg-cyan-400 shadow-[0_0_10px_#22d3ee]",
          blackwellState === 'thinking' && "bg-fuchsia-500 shadow-[0_0_15px_#d946ef]",
          blackwellState === 'executing' && "bg-yellow-400 shadow-[0_0_20px_#facc15]"
        )}
       />
    </div>
  );
};
